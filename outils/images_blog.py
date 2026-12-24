# Dépôt : Leonessa2/gazette — fichier : outils/images_blog.py (30/11/2026)
#
# Images principales des articles du blog VeVe traduits (SEO-EXIGENCES C,
# décision de Preda du 28/11) : servies par vevefrance.fr et non plus par
# cms-media.veve.me, avec leurs dimensions, plusieurs tailles et du WebP.
#
# Lancé par construire.yml après la traduction, avant « npm run build » :
# - lit sites/vevefrance/editorial/traductions.json (écrit par traduire_blog.py) ;
# - pour chaque article dont l'image est hébergée ailleurs (https://…), la
#   télécharge une fois, puis écrit dans public/medias/blog/ :
#     <adresse>.jpg (taille d'origine, 1 600 px au plus),
#     <adresse>-1200.jpg et <adresse>-768.jpg (si l'original est plus large),
#     et à côté de chaque JPEG son « .jpg.webp » (même convention que
#     /wp-content/uploads, voir src/lib/webp.mjs) ;
# - réécrit l'article dans traductions.json : image = /medias/blog/<adresse>.jpg,
#   image_largeur, image_hauteur, image_srcset (768w, 1200w, original) ;
#   l'adresse d'origine reste dans « image_origine ».
# Les fichiers sont fabriqués dans .images-blog/ (gardé par le cache d'Actions,
# jamais publié), puis seuls ceux des articles sont copiés dans
# public/medias/blog/ : une image déjà faite n'est plus téléchargée
# (registre .images-blog/registre.json).
#
# Jamais bloquant : image illisible, trop lourde ou serveur absent = l'article
# garde l'adresse d'origine (comme avant ce lot), la construction continue.
# Le Sheet n'est jamais modifié.
import io, json, os, re, shutil, sys, urllib.request, hashlib

SOURCE = os.path.join('sites', 'vevefrance', 'editorial', 'traductions.json')
PERDUES = os.path.join('sites', 'vevefrance', 'images-remplacees.json')
REMPLACEES = os.path.join('sites', 'vevefrance', 'editorial', 'images-remplacees.json')
DOSSIER = '.images-blog'
PUBLIC = os.path.join('public', 'medias', 'blog')
REGISTRE = os.path.join(DOSSIER, 'registre.json')
WEB = '/medias/blog/'
MAX_OCTETS = 15_000_000
LARGEUR_MAX = 1600
TAILLES = (1200, 768)
QUALITE_JPEG = 82
QUALITE_WEBP = 80


def note(msg):
    print(msg, flush=True)


def telecharger(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (vevefrance.fr, images du blog)'})
    with urllib.request.urlopen(req, timeout=40) as r:
        data = r.read(MAX_OCTETS + 1)
    if len(data) > MAX_OCTETS:
        raise ValueError('image de plus de 15 Mo')
    return data


def ecrire(im, chemin_jpg):
    """JPEG progressif + son WebP à côté ; le WebP seulement s'il est plus léger."""
    im.save(chemin_jpg, 'JPEG', quality=QUALITE_JPEG, optimize=True, progressive=True)
    w = chemin_jpg + '.webp'
    im.save(w, 'WEBP', quality=QUALITE_WEBP, method=6)
    if os.path.getsize(w) >= os.path.getsize(chemin_jpg):
        os.remove(w)


def fabriquer(data, nom):
    from PIL import Image, ImageOps
    im = Image.open(io.BytesIO(data))
    im.load()
    im = ImageOps.exif_transpose(im)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        fond = Image.new('RGB', im.size, (11, 11, 15))  # fond du site sous la transparence
        fond.paste(im, mask=im.split()[-1])
        im = fond
    elif im.mode != 'RGB':
        im = im.convert('RGB')
    if im.width > LARGEUR_MAX:
        im = im.resize((LARGEUR_MAX, round(im.height * LARGEUR_MAX / im.width)), Image.LANCZOS)
    W, H = im.size
    tailles = [(W, f'{nom}.jpg')]
    ecrire(im, os.path.join(DOSSIER, f'{nom}.jpg'))
    for t in TAILLES:
        if W > t:
            ecrire(im.resize((t, round(H * t / W)), Image.LANCZOS), os.path.join(DOSSIER, f'{nom}-{t}.jpg'))
            tailles.append((t, f'{nom}-{t}.jpg'))
    return {'largeur': W, 'hauteur': H, 'tailles': sorted(tailles)}


def complet(info):
    """Tous les JPEG du registre sont bien sur le disque (le cache peut manquer)."""
    return all(os.path.exists(os.path.join(DOSSIER, f)) for _, f in info.get('tailles', []))


def main():
    if not os.path.exists(SOURCE):
        note('Aucun article traduit (traductions.json absent) : rien à faire.')
        return
    j = json.load(open(SOURCE, encoding='utf-8'))
    traduits = j['records'] if isinstance(j, dict) else j
    # Images principales perdues de l'ancien site (24/12/2026) : même fabrique.
    try:
        perdues = [{'adresse': a, 'image': u} for a, u in json.load(open(PERDUES, encoding='utf-8')).items() if a.startswith('/blog/') and u]
    except Exception:
        perdues = []
    records = [*traduits, *perdues]
    os.makedirs(DOSSIER, exist_ok=True)
    os.makedirs(PUBLIC, exist_ok=True)
    try:
        registre = json.load(open(REGISTRE, encoding='utf-8'))
    except Exception:
        registre = {}
    faits = repris = gardes = 0
    for r in records:
        img = str(r.get('image', '')).strip()
        m = re.fullmatch(r'/blog/([a-z0-9-]+)/', str(r.get('adresse', '')))
        if not m or not img.startswith('https://') or img.startswith('https://vevefrance.fr/'):
            continue
        nom = m.group(1)[:120]
        empreinte = hashlib.sha1(img.encode()).hexdigest()[:12]
        info = registre.get(nom)
        try:
            if info and info.get('source') == empreinte and complet(info):
                repris += 1
            else:
                info = fabriquer(telecharger(img), nom)
                info['source'] = empreinte
                registre[nom] = info
                faits += 1
        except Exception as e:
            gardes += 1
            note(f'::warning title=Image du blog::{nom} : {type(e).__name__} : {e}. Adresse d\'origine gardée.')
            continue
        for _, f in info['tailles']:
            for x in (f, f + '.webp'):
                if os.path.exists(os.path.join(DOSSIER, x)):
                    shutil.copy2(os.path.join(DOSSIER, x), os.path.join(PUBLIC, x))
        r['image_origine'] = img
        r['image'] = WEB + f'{nom}.jpg'
        r['image_largeur'] = str(info['largeur'])
        r['image_hauteur'] = str(info['hauteur'])
        r['image_srcset'] = ', '.join(f'{WEB}{f} {w}w' for w, f in info['tailles'])
    json.dump(registre, open(REGISTRE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(j, open(SOURCE, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump({r['adresse']: {k: r[k] for k in ('image', 'image_largeur', 'image_hauteur', 'image_srcset')} for r in perdues if r.get('image_srcset')},
              open(REMPLACEES, 'w', encoding='utf-8'), ensure_ascii=False)
    note(f'Images du blog : {faits} préparée(s), {repris} reprise(s) du cache, {gardes} gardée(s) à l\'adresse d\'origine.')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # jamais d'arrêt de la construction pour les images
        note(f'::warning title=Images du blog::{type(e).__name__} : {e}. Les articles gardent leurs images d\'origine.')
        sys.exit(0)
