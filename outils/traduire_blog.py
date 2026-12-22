#!/usr/bin/env python3
# Dépôt : Leonessa2/gazette — fichier : outils/traduire_blog.py (29/11/2026, réglages du 21/12/2026)
#
# Lot 6 : les nouveaux articles du blog VeVe publiés en français, sans action
# humaine (décisions de Preda du 29/11 : gratuit, sans compte, sans clé, sans
# carte bancaire, sans IA payante, sans relecture).
#
# - Source : onglet 📝C-BLOG du Sheet du Scrapeur (CONTRAT.md, section 4),
#   lu seulement. Clé = colonne url (jamais changée).
# - Traduction : Google, par la formule =GOOGLETRANSLATE du Sheet privé (gratuit,
#   sans clé de plus : celle du Scrapeur), dans un onglet de travail retiré à la
#   fin ; Argos Translate (logiciel libre, hors ligne) en secours, anglais → français,
#   sur la machine de GitHub. Mots du métier protégés (drop, floor, Common…).
# - Nouveaux articles seulement : parus à partir de TRADUCTION_DEPUIS
#   (AAAA-MM-JJ) ; au plus TRADUCTION_MAX par passage.
# - Anti-doublon : adresse d'origine déjà traduite ou citée dans un article du
#   site ; texte anglais presque identique à un article déjà traduit (copie
#   Medium/ECOMI) ; texte français trop proche d'un article du site.
# - Contrôle de qualité : traduction trop courte ou restée en anglais = article
#   écarté (rien n'est publié), jamais d'arrêt de la construction. Moteur en
#   panne sur un article : lui seul est reporté au passage suivant.
# - Réserve : onglet « Traductions » du Sheet privé de VeVe France (mêmes
#   colonnes que « Articles »), écrit seulement si TRADUCTION_ECRIRE = oui.
#   Les onglets Articles et Rubriques ne sont jamais modifiés.
# - Sortie pour la construction : sites/vevefrance/editorial/traductions.json
#   (réserve + articles du passage), lu par src/lib/donnees.mjs.
#
# Usage : python outils/traduire_blog.py
#   variables : GOOGLE_SERVICE_ACCOUNT_JSON, SHEET_ID (VeVe France),
#   SHEET_SCRAPEUR_ID, TRADUCTION_DEPUIS, TRADUCTION_MAX, TRADUCTION_ECRIRE,
#   TRADUCTION_MOTEUR (argos = sans Google), TRADUCTION_REFAIRE (AAAA-MM-JJ),
#   TRADUCTION_REFAIRE_ARTICLES (champ « refaire » d'un lancement à la main : ces articles seulement)
#   essai hors ligne : --source fichier.json --articles articles.json
import argparse
import datetime as dt
import html
import json
import math
import os
import re
import sys
import unicodedata
from collections import Counter

SORTIE = os.path.join('sites', 'vevefrance', 'editorial', 'traductions.json')
ONGLET_SOURCE = '📝C-BLOG'
ONGLET_RESERVE = 'Traductions'
MARQUE = ' - VeVe France'
ROBOTS = 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large'
# Rubriques de veve.me → rubriques du site
RUBRIQUE = {'comics': 'comics', 'collectibles': 'collectible', 'artworks': 'artwork', 'ecomi': 'omi'}
# Mots du métier : gardés tels quels (sinon « drop » devient « chute »)
GARDER = ['Chasers', 'Chaser', 'Secret Rare', 'Ultra Rare', 'Uncommon', 'Common', 'Rare', 'Artist Proof', 'drops', 'drop', 'floor',
          'showroom', 'showrooms', 'collectibles', 'collectible', 'comics', 'comic', 'OMI', 'VeVe', 'ECOMI',
          'mint', 'mints', 'burn', 'burns', 'StackR', 'CollectChain', 'Blind Bag', 'Blind Bags', 'Mystery Box', 'Ashcans', 'Ashcan',
          'New York Comic Con', 'Comic Con',
          # Titres d'œuvres et franchises : jamais traduits (« New Avengers » ≠ « Nouveaux Vengeurs »)
          'Avengers: Doomsday', 'New Avengers', 'Avengers', 'X-Men', 'Spider-Man', 'Captain America', 'Iron Man',
          'Fantastic Four', 'Guardians of the Galaxy', 'Star Wars', 'Star Trek', 'Moon Knight', 'Black Panther',
          'Wolverine', 'Deadpool', 'Ghost Rider', 'Doctor Strange', 'Teenage Mutant Ninja Turtles', 'Power Rangers',
          'Ghostbusters', 'Jurassic Park', 'Back to the Future', 'Lord of the Rings', 'Godzilla', 'Batman', 'Superman',
          'Wonder Woman', 'Justice League', 'Looney Tunes', 'Hello Kitty', 'Mickey Mouse', 'Disney', 'Pixar', 'Marvel',
          'Marvel Studios', 'Marvel Comics', 'DC Comics', 'Image Comics', 'Dynamite Entertainment', 'Ablaze',
          # titres d'œuvres abrégés (« …connecting the 2019 film to Doomsday »)
          'Doomsday', 'Endgame', 'Infinity War', 'Secret Wars', 'Civil War', 'Age of Ultron', 'Thunderbolts',
          'Multiverse of Madness', 'No Way Home', 'Far From Home', 'Wakanda Forever', 'Ragnarok', 'Love and Thunder']
REMPLACER = {'comic books': 'comics', 'comic book': 'comic', 'figures': 'figurines', 'figure': 'figurine', 'gems': 'gemmes'}
# Expressions fixes : anglais → français imposé (la traduction automatique les rate)
FIXES = {'comic covers': 'couvertures de comics', 'comic cover': 'couverture de comic',
         'wallet': 'portefeuille', 'marketplace': 'marché', 'Market': 'Market', 'Store': 'boutique',
         'drop day': 'jour du drop', 'trailer': 'bande-annonce', 'craft': 'fabriquer', 'crafting': 'fabrication'}
MOIS_JOURS = re.compile(r'\b(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|On|In|At|The)\b')
# Suite de mots à majuscule (avec « of », « the », « & »… au milieu), ou mot + numéro
MOT_NOM = r"[A-Z](?:['’][A-Z])?[\w\-]*"  # O'Neil, D'Artagnan : apostrophe interne gardée
NOMS = re.compile(rf"\b{MOT_NOM}(?:(?:\s+(?:of|the|vs\.?|x))*(?::\s+|\s+)(?:{MOT_NOM}\.?|#\d+|\d+))+(?:\s+#\d+)?|\b{MOT_NOM}\s+#\d+")
DATE_EN = re.compile(r"\b(?:(?:On|In|At|By|From|Until)\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b|\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b")
APOSTROPHE = re.compile(r"\b[A-Z]['’][A-Z][a-z]+\b")


def note(msg):
    print(msg, flush=True)


# ------------------------------------------------------------------ textes
def sans_accents(s):
    # « œ » et « æ » ne sont pas des lettres accentuées : sans ceci, « œuvres » devenait « uvres »
    for a, b in (('œ', 'oe'), ('Œ', 'Oe'), ('æ', 'ae'), ('Æ', 'Ae')):
        s = s.replace(a, b)
    s = re.sub(r'[\u2010-\u2015]', '-', s)  # « 1957–2026 » devenait « 19572026 » dans l'adresse
    return unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode()


def slugifier(titre, pris):
    s = re.sub(r'[^a-z0-9]+', '-', sans_accents(titre).lower()).strip('-')
    if len(s) > 70:
        s = s[:70].rsplit('-', 1)[0]
    s = s or 'article-veve'
    x, i = s, 2
    while f'/blog/{x}/' in pris:
        x = f'{s}-{i}'
        i += 1
    return f'/blog/{x}/'


def mots(s, n=4):
    s = sans_accents(re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))).lower()
    return [m for m in re.findall(r'[a-z]+', s) if len(m) >= n]


# Mots français trop courants pour dire de quoi parle un article (accents retirés)
MOTS_VIDES = set('''alors apres aucun aussi autre autres avant avec avoir avons ayant bien cela celle celles celui
ceux cette chacun chacune chaque chez comme comment dans depuis dernier derniere deux devant donc dont elle elles
encore entre etaient etait etant etes etre fait faire faut font furent grace jusqu juste laquelle lequel lesquels leur
leurs lors lorsque mais meme memes mieux moins nombreux notamment notre nous nouveau nouveaux nouvelle nouvelles parce
parmi pendant peut peuvent plus plusieurs plutot pour pourquoi premier premiere premieres premiers puis quand quel
quelle quelles quelque quelques quels quoi sans sera serait seront selon seul seule seulement sont sous souvent
surtout tandis tant tous tout toute toutes tres trois trop vers voici votre vous veve ainsi afin ceci cependant contre
deja desormais jamais toujours aient avait avaient auront aura'''.split())
# Au-delà : même sujet. Mesuré le 21/12/2026 sur les 279 articles des 400 derniers jours :
# 31 articles de veve.me déjà adaptés sur le site font 0,48 à 0,70 avec leur adaptation ;
# le plus proche article d'un AUTRE sujet ne dépasse pas 0,39 (46 articles essayés, Argos).
# Avec Google (essai n° 90), deux œuvres différentes du même artiste montent à 0,44 : 0,46.
SEUIL_SUJET = 0.46


class Ressemblance:
    """Sujet commun entre deux textes français : cosinus des mots, chaque mot
    pesant d'autant plus qu'il est rare sur le site (TF-IDF, mots vides retirés).
    L'ancienne mesure comptait surtout « pour », « dans », « plus » et le nom de
    la licence : deux articles différents sur Spider-Man montaient à 0,77, plus
    haut que de vrais doublons (0,64)."""
    def __init__(self, textes):
        self.sacs = [(nom, Counter(m for m in mots(t) if m not in MOTS_VIDES)) for nom, t in textes]
        self.df = Counter(m for _, c in self.sacs for m in c)
        self.vecteurs = [(nom, self.vecteur(c)) for nom, c in self.sacs]

    def vecteur(self, c):
        n = len(self.sacs)
        v = {m: (1 + math.log(k)) * math.log((n + 1) / (self.df[m] + 1)) for m, k in c.items()}
        norme = math.sqrt(sum(x * x for x in v.values()))
        return {m: x / norme for m, x in v.items()} if norme else {}

    def plus_proche(self, texte):
        """(ressemblance de 0 à 1, adresse de l'article le plus proche)."""
        v = self.vecteur(Counter(m for m in mots(texte) if m not in MOTS_VIDES))
        return max(((sum(x * w[m] for m, x in v.items() if m in w), nom) for nom, w in self.vecteurs), default=(0.0, ''))

    def ajouter(self, nom, texte):
        c = Counter(m for m in mots(texte) if m not in MOTS_VIDES)
        self.sacs.append((nom, c))
        self.df.update(c.keys())
        self.vecteurs = [(n, self.vecteur(x)) for n, x in self.sacs]


def bardeaux(s, k=5):
    m = mots(s, 1)
    return {' '.join(m[i:i + k]) for i in range(max(0, len(m) - k + 1))}


def jaccard(a, b):
    return len(a & b) / len(a | b) if a and b else 0.0


def couper(s, n):
    s = re.sub(r'\s+', ' ', s).strip()
    if len(s) <= n:
        return s
    return s[:n - 1].rsplit(' ', 1)[0].rstrip(' ,;:') + '…'


def date_source(v):
    v = str(v or '').strip()
    m = re.match(r'^(\d{2})/(\d{2})/(\d{4})', v)
    if m:
        return f'{m[3]}-{m[2]}-{m[1]}'
    m = re.match(r'^(\d{4}-\d{2}-\d{2})', v)
    return m[1] if m else ''


# -------------------------------------------------------------- traduction
class Google:
    """Traduction Google gratuite, sans clé ni carte : la formule
    =GOOGLETRANSLATE du Sheet privé de VeVe France, dans un onglet de travail
    créé pour le passage puis retiré. Une cellule vide ou en erreur = ce
    morceau passe par Argos (jamais d'arrêt)."""
    def __init__(self, sh):
        self.sh, self.ws, self.sep = sh, None, ','

    def lot(self, textes):
        import time
        n = len(textes)
        if not n:
            return []
        if self.ws is None:
            nom = f'trad-travail-{os.environ.get("GITHUB_RUN_ID", "essai")}'
            self.ws = onglet(self.sh, nom) or self.sh.add_worksheet(nom, rows=n + 20, cols=2)
        ws = self.ws
        if ws.row_count < n:
            ws.add_rows(n - ws.row_count + 20)
        ws.batch_clear(['A:B'])
        ws.update([[t[:45000]] for t in textes], 'A1', value_input_option='RAW')
        v = [''] * n
        for sep in [self.sep] + [x for x in ',;' if x != self.sep]:  # séparateur selon la langue du Sheet
            ws.update([[f'=GOOGLETRANSLATE(A{i + 1}{sep}"en"{sep}"fr")'] for i in range(n)], 'B1', value_input_option='USER_ENTERED')
            for _ in range(45):
                time.sleep(2)
                lu = ws.get(f'B1:B{n}')
                v = [(r[0] if r else '') for r in lu] + [''] * (n - len(lu))
                if v[0].startswith(('#ERROR', '#NAME', '#ERREUR', '#NOM')):
                    break
                if all(x and not x.startswith(('Loading', 'Chargement')) for x in v):
                    self.sep = sep
                    return [('' if x.startswith('#') else x) for x in v]
            else:
                break
        return [('' if x.startswith(('#', 'Loading', 'Chargement')) else x) for x in v]

    def fermer(self):
        if self.ws is not None:
            try:
                self.sh.del_worksheet(self.ws)
            except Exception:
                pass
            self.ws = None


class Traducteur:
    def __init__(self, google=None):
        self.google = google
        self._tr = None
        self.moteurs = Counter()
        self.connus = set()  # noms propres de l'article en cours (voir noms())
        self.propres = set()  # mots à majuscule de l'article (noms propres)
        self.livres_comics = False
        self.seuls = set()
        self.jetons = {}
        for i, m in enumerate(sorted(GARDER, key=len, reverse=True)):
            self.jetons[m] = f'Zq{chr(97 + i // 26)}{chr(97 + i % 26)}x'

    @property
    def tr(self):
        if self._tr is None:  # Argos chargé seulement s'il sert (secours de Google)
            import argostranslate.package as pk
            import argostranslate.translate as tr
            if not any(p.from_code == 'en' and p.to_code == 'fr' for p in pk.get_installed_packages()):
                pk.update_package_index()
                dispo = [p for p in pk.get_available_packages() if p.from_code == 'en' and p.to_code == 'fr']
                if not dispo:
                    raise RuntimeError('modèle anglais → français introuvable')
                pk.install_from_path(dispo[0].download())
            self._tr = tr
        return self._tr

    def phrases(self, s):
        """Traduit phrase par phrase : une phrase trop longue (titre recollé)
        perdait sa fin. Si la traduction d'une phrase est bien plus courte que
        l'original, elle est recoupée aux virgules et retraduite."""
        out = []
        for ph in re.split(r'(?<=[.!?])\s+(?=[A-Z"“(])', s):
            t = self.tr.translate(ph, 'en', 'fr')
            if len(ph) > 120 and len(t) < 0.7 * len(ph):
                morceaux = re.split(r'(?<=[,;])\s+', ph)
                if len(morceaux) > 1:
                    t = ' '.join(self.tr.translate(m, 'en', 'fr') for m in morceaux)
            out.append(t)
        return ' '.join(out)

    def noms(self, paras):
        """Noms propres de l'article : suites de mots à majuscule trouvées dans
        les vrais paragraphes (écrits en minuscules, contrairement aux titres
        anglais où chaque mot prend une majuscule)."""
        # Salons : gardés entiers (sinon « New York » seul est repéré et « Comic Con » se détache)
        self.connus = {n for n in ('New York Comic Con', 'San Diego Comic Con') if any(n in p for p in paras)}
        # Dans un article sur les comics, « book » veut dire comic (pas dans un article de films ou de romans)
        tout = ' '.join(paras).lower()
        self.livres_comics = len(re.findall(r'\bcomics?\b', tout)) >= 3 and not re.search(r'\b(?:bookshops?|bookstores?|novels?|librar(?:y|ies)|cookbooks?)\b', tout)
        # Mots propres : écrits avec une majuscule ailleurs qu'en début de phrase,
        # ou collés à un autre mot à majuscule (« Marco Checchetto »)
        self.propres = set()
        for p in paras:
            for m in re.finditer(r"\b[A-Z][a-z]+\b", p):
                avant = p[:m.start()].rstrip()
                apres = p[m.end():m.end() + 2]
                if (avant and not re.search(r'[.!?:"“(]$', avant)) or re.match(r'\s[A-Z]', apres) or re.search(r'[A-Z][\w\-]*$', avant):
                    self.propres.add(m.group(0))
        # Noms écrits avec une majuscule au milieu d'une vraie phrase (« Bandy, Buta, Pearlic or Shade ») :
        # seuls sur leur ligne, ils restent tels quels (« Bandy » devenait « Échanger »)
        self.seuls = {m.group(1) for p in paras if len(p) > 80 and not titre_anglais(p)
                      for m in re.finditer(r"(?<=[a-z,] )([A-Z][a-z]{2,})\b(?! [A-Z])", p) if not MOIS_JOURS.fullmatch(m.group(1))}
        for long_ in paras:
            # Phrase par phrase : sinon « The Addiction. They » devenait un nom propre
            # (« They l'a terminé »). « Dr. », « Jr. », « St. » ne coupent pas.
            for p in (re.split(r'(?<=[A-Za-z]{3}\.)\s+(?=[A-Z])', long_) if len(long_) > 120 else []):
                for m in NOMS.finditer(p):
                    mots_ = m.group(0).split()
                    debut = m.start() == 0 or re.search(r'[.!?:]\s*$', p[:m.start()])
                    v = m.group(0)
                    # Dates anglaises retirées (« On November 20 », « December 18, 2026 ») ;
                    # « April O'Neil » reste un nom (April n'y est pas un mois)
                    v = DATE_EN.sub(' ', v).strip()
                    v = re.sub(r'(?<=[A-Za-z]{3})\.$', '', v)  # point final de la phrase
                    v = re.sub(r'^(?:[Tt]he|[Aa]n?)\s+', '', v)  # « The Foot Clan » → nom « Foot Clan » (sinon « the » reste en anglais)
                    if debut and len(v.split()) >= 3:  # en début de phrase, le 1er mot est souvent un verbe (« Collect »)
                        v = re.sub(r'^the\s+', '', ' '.join(v.split()[1:]))  # « From the Statue of God » → « Statue of God »
                    if len(re.findall(r'\b[A-Z]', v)) >= 2 and not (debut and len(v.split()) == 2 and not APOSTROPHE.search(v)) \
                            and not re.fullmatch(r'(?:On|In|At|The)\s+\w+', v):
                        self.connus.add(v)

    def __call__(self, texte, titre=False):
        return self.lot([(texte, titre)])[0]

    def lot(self, morceaux):
        """Traduit une liste de (texte, titre) : Google d'abord (tout l'article
        d'un coup), Argos pour chaque morceau que Google n'a pas rendu entier."""
        preps = [self.prep(t, ti) for t, ti in morceaux]
        a_trad = [i for i, (s, ctx) in enumerate(preps) if ctx is not None]
        sortie = {}
        if self.google is not None and a_trad:
            try:
                envoi = {i: self.prep(*morceaux[i], google=True)[0] for i in a_trad}
                res = self.google.lot([envoi[i] for i in a_trad])
            except Exception as e:
                note(f'  Google indisponible ({type(e).__name__}) : Argos pour ce passage')
                self.google, res = None, []
            for i, r in zip(a_trad, res):
                s = envoi[i]
                jetons = set(re.findall(r'Zq[a-z0-9]+x', s))
                ok = r.strip() and all(re.search(j, r, re.I) for j in jetons) and 0.6 * len(s) <= len(r) <= 2.2 * len(s) + 20
                if ok:
                    sortie[i] = r
                    self.moteurs['google'] += 1
        out = []
        for i, (s, ctx) in enumerate(preps):
            if ctx is None:
                out.append(s)
                continue
            if i not in sortie:
                sortie[i] = self.phrases(s)
                self.moteurs['argos'] += 1
            out.append(self.fin(sortie[i], ctx))
        return out

    def prep(self, texte, titre=False, google=False):
        """Texte protégé (jetons) prêt à traduire. google=True : version pour
        Google, qui comprend mieux l'anglais tel quel (majuscules des titres,
        possessifs « Captain America's Son », mots courants comme « trailer »)."""
        s = texte
        if not titre and s.strip() in self.seuls:
            return s.strip(), None
        if not titre and s.strip().lower() in LIGNES:
            return LIGNES[s.strip().lower()], None
        # Tirage d'une boîte surprise : Google rendait « can't be pulled » par « impossible à obtenir »
        s = re.sub(r"\b(can(?:'|’)t|cannot) be pulled(?: at all)?", r'\1 be found in the blind box', s)
        s = re.sub(r"\byou (can(?:'|’)t|cannot) pull(?: at all)?", r'you \1 find in the blind box', s)
        for m, r in REMPLACER.items():
            s = re.sub(rf'\b{m}\b', r, s)
        if self.livres_comics:  # « the books they make » : des comics, pas des livres
            s = re.sub(r'(?<!-)(?<!\bart )(?<!\bto )\bbook(s?)\b', r'comic\1', s)  # en minuscules seulement : « The Book of Boba Fett » est un titre
        # Noms propres et titres d'œuvres gardés tels quels (« Comic Holders
        # Series 1 », « Spotlight #1 », « Marvel Studios ») : sinon « Spotlight »
        # devient « Pleins feux ». Repérés sans relecture : au moins deux mots à
        # majuscule qui se suivent, ou un mot suivi d'un numéro (#1, 2026).
        # « drop » verbe (« to drop the Axis asteroid ») n'est pas un drop VeVe
        s = re.sub(r'\b(to|and|then|will|would) drops? (?=(?:the|a|an|his|her|its|their)\b)', r'\1 throw down ', s)
        s = re.sub(r'\bdrops (?=(?:his|her|its|their)\b)', 'lowers ', s)  # « drops its head »
        s = re.sub(r'\bdrops on VeVe (?=on [A-Z]|this |[A-Z][a-z]+day)', 'arrives on VeVe ', s)  # « S1 drops on VeVe on Sunday » ; « the latest drops on VeVe » reste un nom
        s = re.sub(r'\b([Ii]t|[Tt]hey) drops?\b(?= (?:on|at|this|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b)', r'\1 will arrive', s)
        noms = {}
        def garder(m):
            k = f'Zqn{len(noms):02d}x'
            noms[k] = m.group(0)
            return k
        if not titre and len(s) <= 60 and len(s.split()) <= 9 and re.search(r'#\d', s) and not re.search(r'[.!?·]', s):
            return texte.strip(), None  # ligne de liste « Star Wars: The Book of Boba Fett #6 » : titre d'œuvre gardé
        def garder_txt(v):
            k = f'Zqn{len(noms):02d}x'
            noms[k] = v
            return k
        # Heures américaines : « 12 PM PT » → « 12 h (heure du Pacifique) »
        s = HEURE_US.sub(lambda m: garder_txt(heure_fr(m)), s)
        # Objet à fabriquer avec d'autres : Google voyait un « vaisseau » (craft)
        s = re.sub(r'\bSpecial Edition craft\b', lambda m: garder_txt('Special Edition à fabriquer'), s, flags=re.I)
        for n in sorted(self.connus, key=len, reverse=True):
            s = s.replace(n, garder_txt(n))
        s = re.sub(r"\b[A-Z][\w\-]*\s+#\d+", lambda m: garder(m), s)
        s = APOSTROPHE.sub(lambda m: garder(m), s)  # O'Neil seul
        fixes = {}
        for i, (en, fr) in enumerate([] if google else sorted(FIXES.items(), key=lambda x: -len(x[0]))):
            k = f'Zqf{i:02d}x'
            s2 = re.sub(rf'\b{re.escape(en)}\b', k, s, flags=0 if en[0].isupper() else re.I)
            if s2 != s:
                fixes[k] = fr
                s = s2
        for m, j in self.jetons.items():
            s = re.sub(rf'\b{re.escape(m)}\b', j, s, flags=re.I)
        if not google:
            s = re.sub(r"(Zq[a-z0-9]+x)(\.?)['’]s\b", r"\1\2", s)
            s = re.sub(r"\b([A-Z][\w\-]*\.?)['’]s\b", r"\1", s)  # autres noms propres
        s = re.sub(r'\s&\s', ' and ', s)  # « Collect & Craft » : Google rendait « récupérer ? et fabriquer »
        if not google and (titre or titre_anglais(texte)):  # titres anglais en majuscules à chaque mot : en minuscules (hors noms gardés)
            # « Marco Checchetto » reste en majuscules (nom propre de l'article) ;
            # les autres mots (« Trailer », « Reveals », « Covers ») sont baissés
            s = re.sub(r'\b([A-Z])([a-z]{2,})\b', lambda m: m.group(0) if m.group(0) in self.propres else m.group(1).lower() + m.group(2), s)
            s = re.sub(r'(?<=[a-z]-)([A-Z])([a-z])\b', lambda m: m.group(1).lower() + m.group(2), s)  # « team-Up » → « team-up »
        return s, {'noms': noms, 'fixes': fixes, 'titre': titre, 'texte': texte}

    def fin(self, out, ctx):
        noms, fixes, titre, texte = ctx['noms'], ctx['fixes'], ctx['titre'], ctx['texte']
        out = dates_fr(out)  # avant le retour des jetons : « décembre 21 12 h » serait mal lu
        out = self.articles_fr(out, noms)  # avant le retour des noms : « Into the Spider-Verse » n'est pas touché
        for m, j in self.jetons.items():
            out = re.sub(j, m, out, flags=re.I)
        for k, v in noms.items():
            out = re.sub(k, v, out, flags=re.I)
        for k, v in fixes.items():
            out = re.sub(k, v, out, flags=re.I)
        out = re.sub(r"(?<=[\w.])[=\-]S\b|(?<=Jr\.)S\b", '', out)  # restes de possessif (sécurité)
        out = re.sub(r'(?<![.\w])\.\.(?!\.)|(?<=\w)\.\.(?!\.)', '.', out)  # « Doctor Doom.. » → « Doctor Doom. »
        # « bande-annonce » est féminin (le mot gardé par jeton arrivait au masculin)
        out = re.sub(r'\b([Ll])e bande-annonce', r'\1a bande-annonce', out)
        out = re.sub(r'\b([Dd])u bande-annonce', r'\1e la bande-annonce', out)
        out = re.sub(r'\b([Aa])u bande-annonce', lambda m: ('À' if m.group(1) == 'A' else 'à') + ' la bande-annonce', out)
        out = re.sub(r'\b([Uu])n bande-annonce', r'\1ne bande-annonce', out)
        out = re.sub(r'\b([Cc])e bande-annonce', r'\1ette bande-annonce', out)
        out = re.sub(r'\bbande-annonce final\b', 'bande-annonce finale', out)
        # élision devant un nom gardé : « du Avengers » → « d'Avengers », « le Iron Man » → « l'Iron Man »
        out = re.sub(r'\b([Dd])(?:e|u) (?=[AEIOUÉ][a-z])', r"\1'", out)
        out = re.sub(r'\b([Ll])(?:e|a) (?=[AEIOUÉ][a-z])', r"\1'", out)
        out = re.sub(r'\b([Ss]orties numériques) ((?:[A-Z][\w-]+ )+)comics?\b', lambda m: f'{m.group(1)} de comics {m.group(2).strip()}', out)
        out = COMIC_APRES.sub(r'\1 de comics', out)  # « créateurs comic » → « créateurs de comics »
        out = re.sub(r'\bde comic\b(?! Con)', 'de comics', out)
        out = re.sub(r'\bjeux comics?\b', 'comics', out)  # Google : « les jeux comics numériques qui arriveront »
        # « comics » gardé tel quel arrive sans article : « qui a changé comics », « que comics pouvait »
        out = re.sub(r'\bchez comics\b', 'dans les comics', out)
        out = re.sub(r"\b([Qq]ue|[Dd]ans|[Pp]our|[Ss]ur|[Aa]vec|[Pp]ar|(?:a|ont|avait|avaient|avoir|ayant) [a-zàâçéèêëîïôûù]+(?:é|i|u|is|it)) comics\b(?! (?:Con|Holders)\b)", r'\1 les comics', out)
        out = re.sub(r'\bnumériques? comics\b', 'comics numériques', out)
        out = LIVRE_COMIC.sub(lambda m: 'comics' if m.group(1) else 'comic', out)
        out = re.sub(r'\b([Tt]ous les|[Ll]es|[Dd]es|[Cc]es|[Ss]es|[Vv]os|[Nn]os|[Ll]eurs|[Mm]es) comic\b', r'\1 comics', out)
        out = re.sub(r'\bsur (\d{1,2} h(?: \d\d)? \(heure)', r'à \1', out)
        out = craft_fr(out, texte)
        out = out.strip()
        if (titre or titre_anglais(texte)) and out:
            out = out[0].upper() + out[1:]
        return out


    def articles_fr(self, t, noms):
        """Google garde souvent « the » devant un nom protégé : « le sourire de the
        Statue of God ». Mis en français, contracté avec le mot d'avant (« du »,
        « au », « des »…), genre et nombre pris sur le nom lui-même."""
        ici = {j.lower(): m for m, j in self.jetons.items()}
        ici.update({k.lower(): v for k, v in noms.items()})

        def remplacer(m):
            avant, nom = (m.group(1) or ''), ici.get(m.group(3).lower(), '')
            if not nom:
                return m.group(0)
            tete = re.split(r'\s+of\s+', nom)[0].split()[-1]
            pluriel = bool(re.search(r'[a-z]{2}s$', tete)) and not re.search(r'(?:ss|us|is|series)$', tete, re.I) or tete.lower().endswith(('men', 'four'))
            fem = tete.lower() in FEMININS
            voyelle = bool(re.match(r'[AEIOUÉ]', nom))
            de, a = {'de', 'du', 'des', "d'"}, {'à', 'au', 'aux'}
            bas = avant.strip().lower()
            if pluriel:
                art, art_de, art_a = 'les ', 'des ', 'aux '
            elif voyelle:
                art, art_de, art_a = "l'", "de l'", "à l'"
            elif fem:
                art, art_de, art_a = 'la ', 'de la ', 'à la '
            else:
                art, art_de, art_a = 'le ', 'du ', 'au '
            fr = art_de if bas in de else art_a if bas in a else art
            if bas and bas not in de | a | {'le', 'la', 'les', "l'"}:
                fr = avant + fr
            debut = avant[:1] if avant else m.group(2)[:1]
            return (fr[0].upper() + fr[1:] if debut.isupper() else fr) + m.group(3)
        # « de la the X » d'abord, puis un seul mot avant ; « The » majuscule isolé : début de phrase seulement
        t = re.sub(r"\b([Dd]e|[Àà]) (?:la|le|les) (?=the Zq)", r'\1 ', t)
        # « in the », « of the »… : « the » fait partie d'un titre resté en anglais (« The Man in the High Castle »)
        return re.sub(r"(?<!\bin )(?<!\bof )(?<!\band )(?<!\bon )(?<!\bat )(?<!\bto )(?<!\bfor )(?<!\bfrom )(?<!\bwith )(?<!\bby )(?:\b((?:[Dd]e|[Dd]u|[Dd]es|[Àà]|[Aa]ux?|[Ll]es?|[Ll]a) |[Dd]'))?\b(the) (Zq[a-z0-9]+x)", remplacer, t)


# Noms anglais au féminin en français (genre de l'article devant un nom gardé)
FEMININS = {'statue', 'force', 'league', 'society', 'academy', 'team', 'legion', 'army', 'series', 'collection', 'guard',
            'republic', 'federation', 'alliance', 'hand', 'machine', 'tower', 'family', 'galaxy', 'resistance', 'brotherhood'}
# Google met « comic » après le nom, comme un adjectif : « artiste comic »
COMIC_APRES = re.compile(r"\b((?:artiste|cr[ée]at(?:eur|rice)|lect(?:eur|rice)|fan|collectionneu(?:r|se)|auteur|autrice|dessinat(?:eur|rice)|"
                         r"sc[ée]nariste|[ée]diteur|histoire|r[ée]cit|couverture|s[ée]rie|univers|parodie|organisation|personnage|num[ée]ro|"
                         r"adaptation|boutique|magasin|passionn[ée]e?|industrie|porte-cartes|maison)s?) comics?\b", re.I)
LIVRE_COMIC = re.compile(r'\blivre(s?) (?:de )?comics?\b')
FUSEAUX = {'PT': 'Pacifique', 'PST': 'Pacifique', 'PDT': 'Pacifique', 'ET': 'Est', 'EST': 'Est', 'EDT': 'Est'}
HEURE_US = re.compile(r'\b(?:(?:[Aa]t|[Oo]n)\s+)?(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]\.?\s*(?:\((PST|PDT|PT|EST|EDT|ET)\)|(PST|PDT|PT|EST|EDT|ET)\b)')


# Étiquettes courtes des tableaux de drops
LIGNES = {'craft only': 'À fabriquer uniquement', 'how to get it': "Comment l'obtenir", 'blind box': 'Boîte surprise'}
VAISSEAU = re.compile(r'\b(?:space|air|star)?(?:craft|ship)s?\b(?<!\bcraft)(?<!\bcrafts)|\b(?:alien|flying|landing) craft\b', re.I)


def craft_fr(out, texte):
    """Contresens de Google : « trailer » → « remorque », et « Special Edition craft »
    (objet à fabriquer avec d'autres) → « vaisseau ». Corrigés seulement si le mot
    anglais est dans la phrase et qu'elle ne parle ni de camion ni de vaisseau."""
    if re.search(r'\btrailers?\b', texte, re.I) and not re.search(r'\b(?:trucks?|tow(?:ed|ing)?|optimus)\b', texte, re.I):
        out = re.sub(r'\b([Rr])emorque(s?)\b', lambda m: ('B' if m.group(1) == 'R' else 'b') + ('andes-annonces' if m.group(2) else 'ande-annonce'), out)
    if re.search(r'\bcrafts?\b', texte, re.I) and not VAISSEAU.search(texte):
        out = re.sub(r'\b([Ll]e )?(tout )?premier (?=Special Edition à fabriquer)',
                     lambda m: (m.group(1) or '').replace('e ', 'a ') + ('toute ' if m.group(2) else '') + 'première ', out)
        out = re.sub(r"\b(?:les |le |l')?(vaisseau)(x?)\b", lambda m: ('les objets' if m.group(2) else "l'objet") + ' à fabriquer' if m.group(0)[0] == 'l' else 'objet' + ('s' if m.group(2) else '') + ' à fabriquer', out)
        out = re.sub(r"\b[Ll]'[Aa]rtisanat\b", 'la fabrication', out)
    return out


def heure_fr(m):
    a = 'à ' if m.group(0)[:1].lower() in ('a', 'o') else ''  # « at 12 PM PT » : Google rendait « sur 12 h »
    h = int(m.group(1)) % 12 + (12 if m.group(3).lower() == 'p' else 0)
    mn = f' {m.group(2)}' if m.group(2) and m.group(2) != '00' else ''
    f = FUSEAUX[m.group(4) or m.group(5)]
    return f'{a}{h} h{mn} (heure ' + ('du Pacifique' if f == 'Pacifique' else "de l'Est américain") + ')'


def titre_anglais(p):
    """Ligne courte écrite en majuscule à chaque mot (intertitre anglais)."""
    m = re.findall(r"[A-Za-z][\w'’\-]*", p)
    if not (2 <= len(m) <= 14) or len(p) > 110 or re.search(r'[.!?]$', p):
        return False
    grands = [w for w in m if len(w) > 3]
    return bool(grands) and sum(w[0].isupper() for w in grands) / len(grands) >= 0.7


MOIS_FR = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre'


def dates_fr(t):
    """Ordre français des dates : « novembre 18, 2026 » → « 18 novembre 2026 »."""
    t = re.sub(rf'\b({MOIS_FR})\s+(\d{{1,2}})(?:er)?,?\s+(\d{{4}})\b', r'\2 \1 \3', t, flags=re.I)
    t = re.sub(rf'\b({MOIS_FR})\s+(\d{{1,2}})\b(?!\s*\d)', r'\2 \1', t, flags=re.I)
    t = re.sub(r'\b0?1 (' + MOIS_FR + r')\b', r'1er \1', t, flags=re.I)
    return re.sub(r'(\d{1,2} (?:' + MOIS_FR + r')),\s+(\d{4})', r'\1 \2', t, flags=re.I)


def intertitre(p):
    """Intertitre : 2 à 10 mots, sans ponctuation finale, sans chiffre au début."""
    n = len(p.split())
    return 2 <= n <= 10 and len(p) <= 80 and not re.search(r'[.!?:;,…»"]$', p) and not re.match(r'[\d#·•\-]', p)


def en_html(paras_fr):
    """Texte brut traduit → HTML : intertitres en H2 seulement s'ils annoncent
    un vrai paragraphe ; une suite de lignes courtes devient une liste."""
    esc = lambda x: html.escape(x, quote=False)
    courte = lambda x: len(x) <= 90 and not re.search(r'[.!?…]$', x)
    out, i = [], 0
    while i < len(paras_fr):
        j = i
        while j < len(paras_fr) and courte(paras_fr[j]):
            j += 1
        if j - i >= 3:  # liste (titres de comics, dates…)
            out.append('<ul>' + ''.join(f'<li>{esc(x)}</li>' for x in paras_fr[i:j]) + '</ul>')
            i = j
            continue
        p = paras_fr[i]
        suivant = paras_fr[i + 1] if i + 1 < len(paras_fr) else ''
        out.append(f'<h2>{esc(p)}</h2>' if intertitre(p) and len(suivant) > 120 else f'<p>{esc(p)}</p>')
        i += 1
    return '\n'.join(out)


def recoller(paras):
    """Un titre en italique sort du texte en ligne à part (« … for / Avengers:
    Doomsday / , giving … ») : on recolle les trois morceaux. Seulement quand la
    ligne d'après commence par une ponctuation ou une minuscule."""
    out, i = [], 0
    suite = lambda x: bool(re.match(r'^[,.;:!?)\]»]|^[a-z]', x or ''))
    while i < len(paras):
        p = paras[i]
        nxt = paras[i + 1] if i + 1 < len(paras) else ''
        if out and not re.search(r'[.!?:]$', out[-1]) and len(p) <= 60 and suite(nxt):
            colle = '' if re.match(r'^[,.;:!?)\]»]', nxt) else ' '
            out[-1] = f'{out[-1]} {p}{colle}{nxt}'
            i += 2
            continue
        if out and suite(p) and not re.search(r'[.!?:]$', out[-1]):
            out[-1] = out[-1] + ('' if re.match(r'^[,.;:!?)\]»]', p) else ' ') + p
        else:
            out.append(p)
        i += 1
    return out


def ligne_de_titre(p, connus=()):
    """Ligne qui n'est qu'un titre d'œuvre : numéro (« Thor #804 », « Vol. 1 »)
    ou noms propres seuls. Une phrase (ponctuation finale, verbe) n'en est pas une."""
    p = p.strip()
    if not p or len(p) > 110 or re.search(r'[.!?…]$', p):
        return False
    if re.search(r'(?:#|\bVol\.?\s*)\d+(?:\s*\([^)]*\))?$', p):
        # Tout en majuscules sauf petits mots de liaison : « Browse Thor and find #1 » n'est pas un titre
        return all(w[0].isupper() or w[0].isdigit() or w in LIAISONS for w in re.findall(r"[A-Za-z0-9][\w'’\-]*", p))
    reste = p
    for n in sorted(connus, key=len, reverse=True):
        reste = reste.replace(n, ' ')
    return reste != p and not re.search(r'[A-Za-z]{2,}', reste)


LIAISONS = {'of', 'the', 'and', 'vs', 'v', 'x', 'a', 'an', 'in', 'on', 'to', 'for', 'from', 'at', 'by', 'with', 's', 'de'}


def traduire_article(src, trad):
    paras = recoller([p.strip() for p in re.split(r'\n+', src['content']) if p.strip()])
    if paras and paras[0].strip().lower().rstrip('.') == src['title'].strip().lower().rstrip('.'):
        paras = paras[1:]  # le titre répété en tête (déjà le H1)
    trad.noms(paras)
    # Une ligne qui n'est qu'un titre d'œuvre reste telle quelle : traduite, « Die!Namite
    # Lives! Vol. 1 » devenait « Meurs ! Namite vit ! Vol. 1 »
    a_traduire = [i for i, p in enumerate(paras) if not ligne_de_titre(p, trad.connus)]
    tout = trad.lot([(paras[i], False) for i in a_traduire] + [(src['title'], True)])
    fr, titre = list(paras), tout[-1].rstrip('.')
    for i, t in zip(a_traduire, tout):
        fr[i] = t
    # Qualité : pas trop courte, pas restée en anglais
    l_en, l_fr = sum(map(len, paras)), sum(map(len, fr))
    # Les lignes faites d'un titre gardé (« Supernatural Special: Dean Winchester #3 ») sont normales
    textes = [(a, b) for a, b in zip(paras, fr) if not ligne_de_titre(a, trad.connus)]
    identiques = sum(1 for a, b in textes if a.strip().lower() == b.strip().lower() and len(a) > 30)
    if l_en < 300 or l_fr < 0.75 * l_en or l_fr > 2.0 * l_en:
        return None, f'longueur suspecte ({l_en} → {l_fr} caractères)'
    if identiques > max(1, len(textes) // 5):
        return None, f'{identiques} paragraphes restés en anglais'
    if not titre or titre.lower() == src['title'].strip().lower():
        return None, 'titre non traduit'
    return {'titre': titre, 'paras': fr}, ''


# ----------------------------------------------------------------- Sheets
def identifiant(v):
    """Identifiant d'un Sheet : accepte le lien complet ou l'identifiant seul
    (ce qui suit /d/), sans espaces ni retours à la ligne."""
    v = re.sub(r'\s+', '', str(v or ''))
    m = re.search(r'/d/([A-Za-z0-9_-]+)', v)
    return m[1] if m else v.strip('/')


def ouvrir(sheet_id, nom='Sheet'):
    import gspread
    from google.oauth2.service_account import Credentials
    info = json.loads(os.environ['GOOGLE_SERVICE_ACCOUNT_JSON'])
    cred = Credentials.from_service_account_info(info, scopes=['https://www.googleapis.com/auth/spreadsheets'])
    sid = identifiant(sheet_id)
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,}', sid):
        raise RuntimeError(f'{nom} : identifiant mal formé ({len(sid)} caractères après nettoyage ; valeur non affichée)')
    try:
        return gspread.authorize(cred).open_by_key(sid)
    except Exception as e:  # jamais la valeur du secret dans le message
        code = getattr(getattr(e, 'response', None), 'status_code', None)
        aide = {403: 'accès refusé : partager ce Sheet en lecture avec le compte de la clé',
                404: 'Sheet introuvable : vérifier l\'identifiant'}.get(code, '')
        raise RuntimeError(f'{nom} : ouverture impossible ({type(e).__name__}, code HTTP {code or "inconnu"}'
                           f'{" : " + aide if aide else ""})') from None


def onglet(sh, titre):
    for ws in sh.worksheets():
        if ws.title.strip().lower() == titre.strip().lower():
            return ws
    return None


def lignes(ws):
    v = ws.get_all_values()
    if not v:
        return [], []
    tete = [h.strip() for h in v[0]]
    return tete, [dict(zip(tete, r + [''] * (len(tete) - len(r)))) for r in v[1:]]


# -------------------------------------------------------------- programme
def champs(res, s, quand):
    """Champs d'un article traduit (sans l'adresse ni la date de publication)."""
    avert = re.compile(r"éditorial rédigé par VeVe|n'est ni affilié|ni approuvé|editorial written by VeVe", re.I)
    vrais = [p for p in res['paras'] if not intertitre(p) and not avert.search(p)]
    corps = ' '.join(vrais) or ' '.join(p for p in res['paras'] if not intertitre(p)) or ' '.join(res['paras'])
    if corps.lower().startswith(res['titre'].lower()):  # description qui répétait le titre
        corps = corps[len(res['titre']):].lstrip(' :.-—') or corps
    ru = RUBRIQUE.get(str(s.get('category', '')).strip().lower(), 'veve')
    t = res['titre']
    titre_seo = t + MARQUE if len(t + MARQUE) <= 60 else t if len(t) <= 65 else t[:65].rsplit(' ', 1)[0].rstrip(' ,;:-')
    img = s.get('image_url', '') if str(s.get('image_url', '')).startswith('https://') else ''
    return corps, {
        'type': 'article', 'publie': 'VRAI', 'titre': t, 'titre_seo': titre_seo,
        'description': couper(corps, 155), 'robots': ROBOTS, 'date_modification': quand,
        'categorie_principale': ru, 'categories': '|'.join(dict.fromkeys([ru, 'veve'])), 'etiquettes': '',
        'image': img, 'image_alt': t if img else '', 'auteur': 'VeVeFrance', 'extrait': couper(corps, 200),
        'contenu_html': en_html(res['paras']), 'source': 'traduction_auto', 'lien_original': s['url'],
    }


def traduire_nouveaux(a, site, tete, reserve, ws_res, depuis, maxi, ecrire, maintenant, google=None, refaire=''):
    if a.source:
        source = json.load(open(a.source, encoding='utf-8'))
    else:
        if not os.environ.get('SHEET_SCRAPEUR_ID'):
            raise RuntimeError('SHEET_SCRAPEUR_ID absent (identifiant du Sheet du Scrapeur)')
        ws = onglet(ouvrir(os.environ['SHEET_SCRAPEUR_ID'], 'Sheet du Scrapeur'), ONGLET_SOURCE)
        if ws is None:
            raise RuntimeError(f'onglet {ONGLET_SOURCE} introuvable dans le Sheet du Scrapeur')
        _, source = lignes(ws)
    note(f'Source : {len(source)} articles VeVe ; site : {len(site)} lignes ; déjà traduits : {len(reserve)}.')

    # 2. Ce qui est déjà couvert
    norm = lambda u: re.sub(r'[?#].*$', '', str(u or '').strip()).rstrip('/').lower()
    deja = {norm(r.get('lien_original')) for r in site + reserve if r.get('lien_original')}
    textes_site = ' '.join(str(r.get('contenu_html', '')) for r in site).lower()
    adresses = {r.get('adresse', '') for r in site + reserve}
    par_url = {norm(s.get('url')): s for s in source}
    bardeaux_trad = [(u, bardeaux(par_url[u]['content'])) for u in deja if u in par_url]
    recents = Ressemblance([(r.get('adresse', ''), r.get('contenu_html', '')) for r in site + reserve
                            if str(r.get('date_publication', ''))[:10] >= (maintenant - dt.timedelta(days=400)).date().isoformat()])

    # 3. Candidats : nouveaux, jamais traduits, ni cités sur le site
    cands = []
    for s in source:
        u, d = norm(s.get('url')), date_source(s.get('date'))
        if not u or not d or d < depuis or str(s.get('category', '')).lower() == 'medium':
            continue
        if u in deja or u.split('//', 1)[-1] in textes_site:
            continue
        if not str(s.get('content', '')).strip() or not str(s.get('title', '')).strip():
            continue
        cands.append((d, s))
    cands.sort(key=lambda x: x[0])
    note(f'Nouveaux articles à traduire (depuis le {depuis}) : {len(cands)} ; ce passage : {min(len(cands), maxi)} au plus.')

    nouveaux, trad = [], None
    reportes = 0  # articles dont la traduction a planté : retentés au passage suivant
    if cands:
        trad = Traducteur(google)
        for d, s in cands:
            if len(nouveaux) >= maxi:
                break
            b = bardeaux(s['content'])
            commun, jumeau = max(((jaccard(b, x), u) for u, x in bardeaux_trad), default=(0.0, ''))
            if commun > 0.6:
                note(f'  écarté (même texte anglais à {commun:.0%}, {len(s["content"])} caractères, que {jumeau}, déjà traduit) : {s["url"]}')
                continue
            # Un moteur en panne sur UN article n'arrête plus les autres (panne du
            # 18 au 21/12/2026 : Argos cassé, 10 articles bloqués).
            try:
                res, pourquoi = traduire_article(s, trad)
            except Exception as e:
                reportes += 1
                note(f'  reporté au prochain passage ({type(e).__name__} : {str(e)[:200]}) : {s["url"]}')
                continue
            if not res:
                note(f'  écarté ({pourquoi}) : {s["url"]}')
                continue
            texte_fr = ' '.join(res['paras'])
            proche, voisin = recents.plus_proche(texte_fr)
            if proche > SEUIL_SUJET:
                note(f'  écarté (sujet déjà traité, ressemblance {proche:.2f} avec {voisin}) : {s["url"]}')
                continue
            adresse = slugifier(res['titre'], adresses)
            adresses.add(adresse)
            quand = maintenant.isoformat()
            corps, ch = champs(res, s, quand)
            ligne = {k: '' for k in tete}
            ligne.update(ch)
            ligne.update({'adresse': adresse, 'canonique': 'https://vevefrance.fr' + adresse, 'date_publication': quand})
            nouveaux.append(ligne)
            bardeaux_trad.append((s['url'], b))
            recents.ajouter(adresse, texte_fr)
            note(f'  traduit : {s["url"]} → {adresse} ({len(corps)} caractères ; plus proche : {proche:.2f} {voisin})')

    # 4. Retraduction des articles déjà publiés (TRADUCTION_REFAIRE = AAAA-MM-JJ :
    #    ceux modifiés avant cette date ; champ « refaire » : ceux-là seulement). Même adresse, même date de publication :
    #    seul le texte change. Une retraduction ratée garde l'ancienne version.
    refaits = []
    if refaire:
        trad = trad or Traducteur(google)
        if isinstance(refaire, set):
            for x in sorted(refaire - {str(r.get('adresse', '')).strip('/').split('/')[-1] for r in reserve}):
                note(f'  retraduction demandée, mais article inconnu : {x}')
        for i, r in enumerate(reserve):
            if len(refaits) >= max(maxi, 10):
                break
            if r.get('source') != 'traduction_auto':
                continue
            # refaire = une date (tous les articles modifiés avant) ou une liste d'adresses (ceux-là seulement)
            if isinstance(refaire, set):
                if str(r.get('adresse', '')).strip('/').split('/')[-1] not in refaire:
                    continue
            elif str(r.get('date_modification', ''))[:10] >= refaire:
                continue
            s = par_url.get(norm(r.get('lien_original')))
            if not s:
                note(f'  retraduction impossible (article absent de la source) : {r.get("adresse")}')
                continue
            res, pourquoi = traduire_article(s, trad)
            if not res:
                note(f'  retraduction écartée ({pourquoi}), ancienne version gardée : {r.get("adresse")}')
                continue
            _, ch = champs(res, s, maintenant.isoformat())
            r.update(ch)
            refaits.append(i)
            note(f'  retraduit : {r.get("adresse")}')
        if refaits and ecrire and ws_res is not None:
            tete_res = [h.strip() for h in ws_res.row_values(1)]
            for i in refaits:
                ws_res.update([[reserve[i].get(k, '') for k in tete_res]], f'A{i + 2}', value_input_option='RAW')
            note(f'{len(refaits)} article(s) retraduit(s) dans l\'onglet « {ONGLET_RESERVE} ».')
    if trad is not None:
        note(f'Moteurs : {dict(trad.moteurs)} (morceaux traduits par Google / par Argos).')

    if nouveaux and ecrire:
        if ws_res is None:
            ws_res = ouvrir(os.environ['SHEET_ID'], 'Sheet de VeVe France').add_worksheet(ONGLET_RESERVE, rows=200, cols=len(tete))
            ws_res.update([tete], 'A1')
            note(f'Onglet « {ONGLET_RESERVE} » créé (mêmes colonnes que « Articles »).')
        ws_res.append_rows([[l.get(k, '') for k in tete] for l in nouveaux], value_input_option='RAW')
        note(f'{len(nouveaux)} article(s) ajouté(s) à l\'onglet « {ONGLET_RESERVE} ».')
    elif nouveaux:
        note('TRADUCTION_ECRIRE ≠ oui : rien d\'écrit dans le Sheet (essai), articles gardés pour cette construction seulement.')
    return nouveaux, ws_res, reportes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--source', help='essai hors ligne : fichier JSON des lignes de 📝C-BLOG')
    ap.add_argument('--articles', help='essai hors ligne : articles.json du site')
    a = ap.parse_args()

    depuis = os.environ.get('TRADUCTION_DEPUIS', '2026-11-29').strip() or '2026-11-29'
    maxi = int(os.environ.get('TRADUCTION_MAX', '5') or 5)
    ecrire = os.environ.get('TRADUCTION_ECRIRE', '').strip().lower() == 'oui'
    maintenant = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)

    # 1. La réserve d'abord : même si la traduction échoue, les articles déjà
    #    traduits restent dans la construction (fichier écrit à la fin).
    refaire = os.environ.get('TRADUCTION_REFAIRE', '').strip()
    if refaire and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', refaire):
        note('TRADUCTION_REFAIRE ignorée (attendu : AAAA-MM-JJ)')
        refaire = ''
    # Champ « refaire » d'un lancement à la main : seulement ces articles, une fois
    cibles = {x.strip().strip('/').split('/')[-1] for x in os.environ.get('TRADUCTION_REFAIRE_ARTICLES', '').split(',') if x.strip()}
    refaire = cibles or refaire
    reserve, ws_res, nouveaux, erreur, google, reportes = [], None, [], None, None, 0
    if a.source:
        site = json.load(open(a.articles, encoding='utf-8'))
        site = site['records'] if isinstance(site, dict) else site
        tete = list(site[0].keys())
    else:
        sh = ouvrir(os.environ['SHEET_ID'], 'Sheet de VeVe France')
        tete, site = lignes(onglet(sh, 'Articles'))
        ws_res = onglet(sh, ONGLET_RESERVE)
        if os.environ.get('TRADUCTION_MOTEUR', 'google').strip().lower() != 'argos':
            google = Google(sh)
        if ws_res is not None:
            reserve = lignes(ws_res)[1]
    try:
        nouveaux, ws_res, reportes = traduire_nouveaux(a, site, tete, reserve, ws_res, depuis, maxi, ecrire, maintenant, google, refaire)
    except Exception as e:  # jamais d'arrêt de la construction pour la traduction
        erreur = e
        note(f'::warning title=Traduction du blog::{type(e).__name__} : {e}. Rien de nouveau publié ce passage ; les articles déjà traduits restent.')
    finally:
        if google is not None:
            google.fermer()

    # 2. Fichier pour la construction (réserve + articles du passage)
    tous = reserve + nouveaux
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    json.dump({'tab': ONGLET_RESERVE, 'count': len(tous), 'records': tous}, open(SORTIE, 'w', encoding='utf-8'), ensure_ascii=False)
    note(f'{SORTIE} : {len(tous)} article(s) traduit(s) au total.')
    if erreur is not None or reportes:
        # Repris dans l'alerte Olympe (nombres seulement, jamais de texte d'erreur)
        bilan = (f'{len(nouveaux)} article(s) publié(s), {reportes} reporté(s) au prochain passage.' if erreur is None
                 else "Rien de nouveau n'est publié.")
        if reportes:
            note(f'::warning title=Traduction du blog::{bilan}')
        if os.environ.get('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
                f.write(f'bilan={bilan}\n')
        sys.exit(3)  # signalé (alerte Olympe), la construction continue


if __name__ == '__main__':
    main()
