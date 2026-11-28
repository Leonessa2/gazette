"""
Dépôt : Leonessa2/gazette — fichier : outils/essai_local.py (28/11/2026)

Pour construire sur une machine de travail SANS le Sheet : transforme le
fichier d'import (articles.tsv, rubriques.tsv, gardés HORS du dépôt) en
sites/vevefrance/editorial/*.json, au même format que la lecture du Sheet
(moteur/editorial/lire_sheet.py). Ce dossier est ignoré par git.

Usage : python3 outils/essai_local.py <dossier contenant articles.tsv et rubriques.tsv>
"""
import csv, json, os, sys
csv.field_size_limit(10**8)
src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'sites', 'vevefrance', 'editorial')
os.makedirs(out, exist_ok=True)
for nom, cle in (('articles', 'adresse'), ('rubriques', ['type', 'slug'])):
    rec = list(csv.DictReader(open(os.path.join(src, f'{nom}.tsv'), encoding='utf-8'), delimiter='\t'))
    json.dump({'page': nom, 'tab': nom.capitalize(), 'site': 'vevefrance', 'key': cle, 'count': len(rec), 'records': rec},
              open(os.path.join(out, f'{nom}.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(nom, len(rec))
