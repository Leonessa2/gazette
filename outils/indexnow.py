# Dépôt : Leonessa2/gazette — fichier : outils/indexnow.py (30/11/2026)
#
# IndexNow (SEO-EXIGENCES D bis 9) : prévient Bing, Yandex et les autres
# moteurs du protocole des adresses de vevefrance.fr nouvelles, modifiées ou
# retirées, juste après un envoi réussi sur le VRAI SITE.
#
# ÉTEINT tant que la variable du dépôt INDEXNOW_CLE est vide. La clé est
# publique par nature (elle est servie à https://vevefrance.fr/<clé>.txt),
# mais c'est Preda qui la crée (Bing Webmaster Tools > IndexNow) et la pose
# dans Settings > Secrets and variables > Actions > Variables.
#
# Trois temps, lancés par construire.yml (vrai site seulement) :
#   python outils/indexnow.py cle      après la construction : écrit dist/<clé>.txt
#   python outils/indexnow.py liste    avant l'envoi : compare les plans du site
#                                      construits (dist/) à ceux en ligne et garde
#                                      les adresses changées dans .indexnow.txt
#   python outils/indexnow.py envoyer  après l'envoi : vérifie que la clé est
#                                      servie, puis envoie la liste à IndexNow
# Jamais bloquant : toute erreur est un simple avertissement.
import json, os, re, sys, urllib.request
from xml.etree import ElementTree as ET

SITE = 'https://vevefrance.fr'
HOTE = 'vevefrance.fr'
LISTE = '.indexnow.txt'
MAX = 10_000  # limite d'un envoi IndexNow
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


def note(m):
    print(m, flush=True)


def cle():
    k = os.environ.get('INDEXNOW_CLE', '').strip()
    if not k:
        return None
    if not re.fullmatch(r'[A-Za-z0-9-]{8,128}', k):
        note('::warning title=IndexNow::INDEXNOW_CLE invalide (8 à 128 lettres, chiffres ou tirets) : IndexNow éteint.')
        return None
    return k


def lire(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (vevefrance.fr, IndexNow)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def plans(source):
    """{adresse: lastmod} de tous les plans du site (index + sous-plans + Google News)."""
    def xml(nom):
        if source == 'dist':
            with open(os.path.join('dist', nom), 'rb') as f:
                return f.read()
        return lire(f'{SITE}/{nom}')
    out = {}
    index = ET.fromstring(xml('sitemap_index.xml'))
    noms = [re.sub(r'^https?://[^/]+/', '', l.text.strip()) for l in index.findall('s:sitemap/s:loc', NS)]
    for nom in noms + ['news-sitemap.xml']:
        try:
            racine = ET.fromstring(xml(nom))
        except Exception as e:
            note(f'{source} : {nom} illisible ({type(e).__name__}), ignoré.')
            continue
        for u in racine.findall('s:url', NS):
            loc = u.find('s:loc', NS).text.strip()
            lm = u.find('s:lastmod', NS)
            out.setdefault(loc, lm.text.strip() if lm is not None and lm.text else '')
    return out


def faire_cle(k):
    with open(os.path.join('dist', f'{k}.txt'), 'w', encoding='utf-8') as f:
        f.write(k)
    note(f'Clé IndexNow écrite : /{k}.txt')


def faire_liste():
    neuf = plans('dist')
    try:
        avant = plans('ligne')
    except Exception as e:
        note(f'::warning title=IndexNow::plans en ligne illisibles ({type(e).__name__}) : aucune adresse envoyée cette fois.')
        open(LISTE, 'w').close()
        return
    changees = [u for u, lm in neuf.items() if u not in avant or avant[u] != lm]
    retirees = [u for u in avant if u not in neuf]
    liste = (changees + retirees)[:MAX]
    with open(LISTE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(liste))
    note(f'IndexNow : {len(changees)} adresse(s) nouvelle(s) ou modifiée(s), {len(retirees)} retirée(s) ; {len(liste)} à envoyer.')


def envoyer(k):
    if not os.path.exists(LISTE):
        note('IndexNow : pas de liste, rien à envoyer.')
        return
    liste = [l.strip() for l in open(LISTE, encoding='utf-8') if l.strip().startswith(SITE + '/')]
    if not liste:
        note('IndexNow : aucune adresse changée, rien à envoyer.')
        return
    try:
        servie = lire(f'{SITE}/{k}.txt').decode('utf-8', 'replace').strip()
    except Exception as e:
        servie = f'({type(e).__name__})'
    if servie != k:
        note(f'::warning title=IndexNow::la clé n\'est pas servie à {SITE}/<clé>.txt : rien envoyé.')
        return
    corps = json.dumps({'host': HOTE, 'key': k, 'keyLocation': f'{SITE}/{k}.txt', 'urlList': liste}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=corps, method='POST',
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            note(f'IndexNow : {len(liste)} adresse(s) envoyée(s), réponse {r.status}.')
    except urllib.error.HTTPError as e:
        note(f'::warning title=IndexNow::réponse {e.code} ({e.reason}) pour {len(liste)} adresse(s).')


def main():
    k = cle()
    if k is None:
        note('IndexNow éteint (pas de clé valable dans INDEXNOW_CLE).')
        return
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    if mode == 'cle':
        faire_cle(k)
    elif mode == 'liste':
        faire_liste()
    elif mode == 'envoyer':
        envoyer(k)
    else:
        note('Usage : indexnow.py cle | liste | envoyer')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        note(f'::warning title=IndexNow::{type(e).__name__} : {e}. Rien de grave : le site est en ligne, seuls les moteurs ne sont pas prévenus.')
    sys.exit(0)
