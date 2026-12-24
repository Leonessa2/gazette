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

// Images que VeVe a retirées de son serveur (outils/images_mortes.py, avant la
// construction). Fichier absent = aucune.
export const IMAGE_ABSENTE = '/image-absente.svg';
const mortes = (() => { try { return new Set(JSON.parse(lire('.donnees/images-mortes.json') || '[]')); } catch { return new Set(); } })();
const vivante = (u) => { const i = imageLegere(u); return i && !mortes.has(i) ? i : ''; };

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
    if (vivante(l.image) && r < g.imageRarete) { g.image = vivante(l.image); g.imageRarete = r; }
    else if (!g.image && https(l.image)) g.image = IMAGE_ABSENTE; // le drop reste au calendrier, sans image cassée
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
    .map((l) => ({ type: l.type, rang: nombre(l.rang) || 99, nom: l.nom, marque: l.marque, rarete: nomRarete(l.rarete), image: vivante(l.image) || IMAGE_ABSENTE,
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

// ── Collectibles sur les pages (identité du site, demande de Preda du 29/11) ──
// Images VeVe affichées depuis le CDN de VeVe, jamais stockées (règle Images).
// Elles ont un fond (aucune source détourée, réponse du Scrapeur) : elles
// s'affichent en cartes (classe « fond »). Source : release drops (CONTRAT.md v5).
// Une pièce = une ligne de drops.csv (un objet et sa rareté).
export function pieces() {
  const vues = new Set();
  return lireCsv(lire('.donnees/drops.csv'))
    .filter((l) => l.nom && https(l.image) && /^\d{4}-\d{2}-\d{2}$/.test(l.date_sortie || '') && !vues.has(l.uuid) && vues.add(l.uuid))
    .map((l) => ({ uuid: l.uuid, type: l.type === 'comic' ? 'comic' : 'collectible', nom: l.nom, marque: l.marque || '', licence: l.licence || '',
      date: l.date_sortie, heure: /^\d{2}:\d{2}$/.test(l.heure_utc || '') ? l.heure_utc : '', image: vivante(l.image) || IMAGE_ABSENTE,
      tirage: nombre(l.tirage), rarete: nomRarete(l.rarete), rang: RARETES.indexOf(l.rarete), prix: nombre(l.prix_boutique), aVenir: l.statut === 'a_venir' }))
    .filter((p) => p.image !== IMAGE_ABSENTE || p.aVenir) // un objet sorti sans image n'a rien à montrer
    .sort((a, b) => (a.date === b.date ? b.rang - a.rang : a.date < b.date ? 1 : -1));
}
// Figurines : des collectibles variés (une série après l'autre), les plus
// récents d'abord ; « decalage » change les pièces d'un emplacement à l'autre.
export function figurines(n = 3, decalage = 0) {
  const parSerie = new Map();
  for (const p of pieces()) if (p.type === 'collectible' && p.image !== IMAGE_ABSENTE) { const k = p.marque || p.nom; if (!parSerie.has(k)) parSerie.set(k, []); parSerie.get(k).push(p); }
  const l = [], g = [...parSerie.values()];
  for (let i = 0; g.some((x) => x[i]); i++) for (const x of g) if (x[i]) l.push(x[i]);
  if (!l.length) return [];
  return Array.from({ length: Math.min(n, l.length) }, (_, i) => l[(i + decalage) % l.length]);
}
// Un comic sort en plusieurs raretés avec la même couverture : une carte par
// numéro (raretés réunies, tirages additionnés) ; collectibles inchangés.
export function regrouperComics(liste) {
  const vus = new Map(), r = [];
  for (const p of liste) {
    if (p.type !== 'comic') { r.push(p); continue; }
    const k = `${p.nom}|${p.date}`;
    if (!vus.has(k)) { const c = { ...p, raretes: [p.rarete].filter(Boolean) }; vus.set(k, c); r.push(c); continue; }
    const c = vus.get(k);
    if (p.rarete && !c.raretes.includes(p.rarete)) c.raretes.push(p.rarete);
    c.tirage = (c.tirage || 0) + (p.tirage || 0); c.rang = Math.max(c.rang, p.rang); c.aVenir = c.aVenir || p.aVenir;
    if (!c.prix && p.prix) c.prix = p.prix;
  }
  for (const c of r) if (c.raretes && c.raretes.length > 1) c.rarete = `${c.raretes.length} raretés`;
  return r;
}
// Club : nombre de membres du Discord (relevé à la construction, facultatif),
// arrondi à la centaine inférieure (« plus de 1 300 »).
export function discord() {
  let j = null; try { j = JSON.parse(lire('.donnees/discord.json') || 'null'); } catch { j = null; }
  const m = nombre(j && j.approximate_member_count);
  return m && m >= 100 ? { membres: Math.floor(m / 100) * 100 } : null;
}
export const entier = (n) => fr(n, { maximumFractionDigits: 0 });
// Date en français (« 3 déc. »), fuseau de Paris pour les drops à heure
export function jourFr(date, heure = '', o = { day: 'numeric', month: 'short' }) {
  const d = new Date(heure ? `${date}T${heure}:00Z` : `${date}T12:00:00Z`);
  return isNaN(d) ? '' : new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'Europe/Paris' }).format(d);
}
export const heureParis = (date, heure) => (heure ? new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(`${date}T${heure}:00Z`)).replace(':', ' h ') : '');
// Série complète de l'OMI (120 jours) pour la page /omi/
export function omiSerie() {
  return lireCsv(lire('.donnees/omi.csv')).map((l) => ({ jour: l.jour || l.date || '', prix: nombre(l.prix_usd) })).filter((x) => x.prix !== null && /^\d{4}-\d{2}-\d{2}$/.test(x.jour));
}
