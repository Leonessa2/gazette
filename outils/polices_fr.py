"""
Dépôt : Leonessa2/gazette — fichier : outils/polices_fr.py (01/12/2026)

Vitesse sur téléphone (SEO-EXIGENCES B, lot vitesse-2). Fabrique
src/styles/polices.css et src/polices/<police>-<graisse>-latin.woff2.

Pour chaque police de @fontsource chargée par le site (Inter 400/500/600,
Montserrat 600/700/800/900, JetBrains Mono 500), polices.css reprend À
L'IDENTIQUE les @font-face de @fontsource (mêmes plages de caractères, mêmes
fichiers pour cyrillique, grec, latin étendu, vietnamien), sauf le fichier
« latin » (celui de toutes les pages en français), remplacé par une copie
allégée : mêmes caractères, mêmes fonctions typographiques, sans les accents
« combinants » U+0300-036F (le texte du site n'en contient pas : accents déjà
composés) ni les glyphes qui ne servaient qu'à eux. Environ 20 % de moins.
Un caractère absent de la copie s'affiche dans la police de secours, comme
aujourd'hui pour tout caractère absent du fichier d'origine.
À relancer seulement si les versions de @fontsource changent :
  pip install fonttools brotli ; python3 outils/polices_fr.py
"""
import os, re, subprocess
from fontTools.ttLib import TTFont

RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
POLICES = [('inter', 400), ('inter', 500), ('inter', 600),
           ('montserrat', 600), ('montserrat', 700), ('montserrat', 800), ('montserrat', 900),
           ('jetbrains-mono', 500)]
css = ["/* Dépôt : Leonessa2/gazette — fichier : src/styles/polices.css (FABRIQUÉ par outils/polices_fr.py, ne pas modifier à la main)",
       " * @font-face de @fontsource repris tels quels ; seul le fichier « latin » est une copie",
       " * allégée (sans accents combinants), dans src/polices/. Lot vitesse-2. */"]
for paquet, w in POLICES:
    dossier = os.path.join(RAC, 'node_modules', '@fontsource', paquet)
    source = open(os.path.join(dossier, f'{w}.css'), encoding='utf-8').read()
    for nom, bloc in re.findall(r'/\* ([a-z0-9-]+) \*/\s*(@font-face \{.*?\})', source, re.S):
        if nom == f'{paquet}-latin-{w}-normal':
            src = os.path.join(dossier, 'files', f'{nom}.woff2')
            cps = sorted(c for c in TTFont(src).getBestCmap() if not 0x300 <= c <= 0x36F)
            dst = os.path.join(RAC, 'src', 'polices', f'{paquet}-{w}-latin.woff2')
            subprocess.run(['pyftsubset', src, '--unicodes=' + ','.join(f'{c:X}' for c in cps),
                            '--flavor=woff2', '--layout-features=*', f'--output-file={dst}'], check=True)
            bloc = re.sub(r'src:[^;]*;', f"src: url('../polices/{paquet}-{w}-latin.woff2') format('woff2');", bloc)
            print(nom, os.path.getsize(src), '->', os.path.getsize(dst), 'octets')
        else:
            bloc = bloc.replace('url(./files/', f'url(../../node_modules/@fontsource/{paquet}/files/')
        css.append(f'/* {nom} */\n{bloc}')
open(os.path.join(RAC, 'src', 'styles', 'polices.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
