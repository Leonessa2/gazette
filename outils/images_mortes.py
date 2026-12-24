# Dépôt : Leonessa2/gazette — fichier : outils/images_mortes.py (24/12/2026)
#
# Les images de VeVe sont affichées depuis son serveur, jamais stockées. VeVe en
# retire ou en remplace parfois une : le site montrait alors une image cassée
# (24/12 : un comic, à six endroits). Lancé par construire.yml juste après le
# téléchargement des données, avant « npm run build » :
# - demande chaque image de drops.csv et classements.csv (sans la télécharger) ;
# - écrit la liste de celles que VeVe refuse (403, 404, 410) dans
#   .donnees/images-mortes.json, lue par src/lib/accueil.mjs : elles sont
#   remplacées par une autre rareté, ou retirées du décor.
# Jamais bloquant. Un serveur muet ou lent n'est pas une image morte. Si plus
# d'un quart des images est refusé, c'est le serveur de VeVe qui nous bloque :
# la liste reste vide, le site ne se vide pas.
import csv, json, os, re, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

DOSSIER = '.donnees'
SORTIE = os.path.join(DOSSIER, 'images-mortes.json')


def legere(u):
    """Même vignette que imageLegere() de src/lib/accueil.mjs."""
    return re.sub(r'(comic_cover\.[^/]+)\.full\.(jpe?g|webp)$', r'\1.thumbnail.\2', u)


def etat(u):
    for essai in range(3):
        try:
            r = urllib.request.Request(u, method='HEAD', headers={'User-Agent': 'Mozilla/5.0 (vevefrance.fr, images)'})
            with urllib.request.urlopen(r, timeout=20) as x:
                return u, x.status
        except urllib.error.HTTPError as e:
            if e.code in (403, 404, 410) and essai:
                return u, e.code
        except Exception:
            pass
        time.sleep(1 + essai)
    return u, 0


def main():
    images = {}
    for f in ('drops.csv', 'classements.csv'):
        p = os.path.join(DOSSIER, f)
        if not os.path.exists(p):
            continue
        with open(p, encoding='utf-8-sig', newline='') as o:
            for l in csv.DictReader(o):
                u = (l.get('image') or '').strip()
                if u.startswith('https://'):
                    images.setdefault(legere(u), l.get('nom') or '')
    with ThreadPoolExecutor(12) as ex:
        etats = dict(ex.map(etat, images))
    mortes = sorted(u for u, c in etats.items() if c in (403, 404, 410))
    if mortes and len(mortes) * 4 > len(images):
        print(f'::warning title=Images VeVe::{len(mortes)} images refusées sur {len(images)} : le serveur de VeVe nous bloque sans doute, rien n\'est retiré.')
        mortes = []
    for u in mortes:
        print(f'::warning title=Image retirée par VeVe::{images[u]} ({etats[u]}) : {u}')
    json.dump(mortes, open(SORTIE, 'w', encoding='utf-8'))
    print(f'Images de VeVe : {len(images)} demandées, {len(mortes)} morte(s), {sum(1 for c in etats.values() if not c)} sans réponse.')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # jamais d'arrêt de la construction pour les images
        print(f'::warning title=Images VeVe::{type(e).__name__} : {e}. Contrôle sauté.')
        sys.exit(0)
