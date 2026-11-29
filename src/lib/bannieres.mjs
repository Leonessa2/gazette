// Dépôt : Leonessa2/gazette — fichier : src/lib/bannieres.mjs (28/11/2026)
// Bannières VeVe du moment : lues dans .donnees/bannieres.csv quand le
// Scrapeur publie la release `bannieres` (CONTRAT.md v2, section 5),
// téléchargée par construire.yml. Absent = liste vide.
import { readFileSync, existsSync } from 'node:fs';
export function bannieres() {
  const f = '.donnees/bannieres.csv';
  if (!existsSync(f)) return [];
  const [tete, ...lignes] = readFileSync(f, 'utf-8').trim().split(/\r?\n/);
  const cols = tete.split(',');
  return lignes.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])))
    .filter((b) => /^https:\/\//.test(b.image_ordinateur || ''))
    .map((b) => ({ img: b.image_ordinateur, lien: /^https:\/\//.test(b.lien || '') ? b.lien : 'https://www.veve.me/', alt: 'Bannière VeVe' }));
}
