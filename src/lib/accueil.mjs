// Dépôt : Leonessa2/gazette — fichier : src/lib/accueil.mjs (29/11/2026)
// Données VeVe de l'accueil, publiées par le Scrapeur selon CONTRAT.md v5
// (releases drops, cours-omi, classements de Leonessa2/jetonveve),
// téléchargées dans .donnees/ par construire.yml. Fichier absent, vide ou
// illisible = bloc masqué ; la construction n'échoue jamais pour ça.
import { readFileSync, existsSync } from 'node:fs';
import { lireCsv } from './csv.mjs';

const lire = (f) => { try { return existsSync(f) ? readFileSync(f, 'utf-8') : ''; } catch { return ''; } };
const https = (u) => (/^https:\/\//.test(u || '') ? u : '');
const nombre = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };

// Couvertures de comics : la miniature de VeVe (400 px, ~40 Ko au lieu de ~500 Ko)
export function imageLegere(u) {
  return https(u).replace(/(comic_cover\.[^/]+)\.full\.(jpe?g|webp)$/, '$1.thumbnail.$2');
}

const RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'ULTRA_RARE', 'SECRET_RARE', 'ARTIST_PROOF'];
export const nomRarete = (r) => String(r || '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

// Un drop = une sortie (même nom, même jour, même heure), toutes raretés réunies
export function drops() {
  const lignes = lireCsv(lire('.donnees/drops.csv'));
  const groupes = new Map();
  for (const l of lignes) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date_sortie || '') || !l.nom) continue;
    const heure = /^\d{2}:\d{2}$/.test(l.heure_utc || '') ? l.heure_utc : '';
    // Collectibles : une carte par série et par heure de sortie ; comics : une par numéro
    const serie = l.type === 'collectible' && l.series_uuid;
    const cle = serie ? `S|${l.series_uuid}|${l.date_sortie}|${heure}` : `${l.nom}|${l.date_sortie}|${heure}`;
    if (!groupes.has(cle)) groupes.set(cle, { nom: serie ? (l.marque || l.nom) : l.nom, marque: l.licence || '', type: l.type, date: l.date_sortie, heure,
      instant: heure ? `${l.date_sortie}T${heure}:00Z` : '', image: '', imageRarete: 99, tirage: 0, raretes: [], pieces: [], aVenir: false });
    const g = groupes.get(cle);
    if (!g.pieces.includes(l.nom)) g.pieces.push(l.nom);
    const rang = RARETES.indexOf(l.rarete); const r = rang < 0 ? 50 : rang;
    if (https(l.image) && r < g.imageRarete) { g.image = imageLegere(l.image); g.imageRarete = r; }
    const t = nombre(l.tirage); if (t) g.tirage += t;
    if (l.rarete && !g.raretes.includes(l.rarete)) g.raretes.push(l.rarete);
    if (l.statut === 'a_venir') g.aVenir = true;
  }
  return [...groupes.values()].filter((g) => g.image)
    .map(({ imageRarete, ...g }) => ({ ...g, raretes: g.raretes.sort((a, b) => RARETES.indexOf(a) - RARETES.indexOf(b)).map(nomRarete) }))
    .sort((a, b) => (a.date + (a.heure || '99') < b.date + (b.heure || '99') ? -1 : 1));
}

export function omi() {
  let j = null; try { j = JSON.parse(lire('.donnees/omi.json') || 'null'); } catch { j = null; }
  const prix = nombre(j && j.prix_usd); if (!prix) return null;
  const serie = lireCsv(lire('.donnees/omi.csv')).map((l) => nombre(l.prix_usd)).filter((x) => x !== null).slice(-60);
  return { prix, variation: nombre(j.variation_7j_pct), mesure: String(j.mesure || ''), serie };
}

export function classements() {
  const lignes = lireCsv(lire('.donnees/classements.csv')).filter((l) => l.nom && https(l.image) && nombre(l.floor) !== null)
    .map((l) => ({ type: l.type, rang: nombre(l.rang) || 99, nom: l.nom, marque: l.marque, rarete: nomRarete(l.rarete), image: imageLegere(l.image),
      floor: nombre(l.floor), variation: nombre(l.variation_7j_pct), ventes: nombre(l.ventes_7j) }));
  let jour = ''; try { jour = JSON.parse(lire('.donnees/classements.json') || '{}').jour || ''; } catch { jour = ''; }
  const par = (t) => lignes.filter((l) => l.type === t).sort((a, b) => a.rang - b.rang).slice(0, 5);
  return { comics: par('comic'), collectibles: par('collectible'), jour };
}

// Affichage en français
const fr = (n, o) => new Intl.NumberFormat('fr-FR', o).format(n);
export const prixOmi = (p) => `${fr(p, { maximumSignificantDigits: 3 })} $`;
export const dollars = (n) => `${fr(n, { maximumFractionDigits: n < 100 ? 2 : 0 })} $`;
export const variation = (v) => (v === null ? '' : `${v >= 0 ? '▲' : '▼'} ${fr(Math.abs(v), { maximumFractionDigits: 1 })} %`);
export const sens = (v) => (v === null ? '' : v >= 0 ? 'up' : 'down');
// Petite courbe (SVG) des clôtures de l'OMI
export function courbe(serie, l = 120, h = 20) {
  if (!serie || serie.length < 2) return '';
  const min = Math.min(...serie), max = Math.max(...serie), e = max - min || 1;
  return serie.map((v, i) => `${i ? 'L' : 'M'}${(i * l / (serie.length - 1)).toFixed(1)} ${(h - 2 - (v - min) / e * (h - 4)).toFixed(1)}`).join(' ');
}
