// Dépôt : Leonessa2/gazette — fichier : src/lib/donnees.mjs (24/12/2026)
//
// Charge le contenu lu dans le Sheet privé (moteur/editorial/lire_sheet.py
// écrit sites/vevefrance/editorial/articles.json et rubriques.json, dossier
// ignoré par git : le texte des articles n'entre jamais dans ce dépôt public).
// Si ces fichiers manquent, la construction s'arrête : on ne publie jamais un
// site vide (le serveur garde alors la version d'avant).
import { titreSeo } from './titres-seo.mjs';
import { corriger } from './corrections.mjs';
import { nettoyer } from './nettoyage.mjs';
import { vocabulaire } from './vocabulaire.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DOSSIER = join(process.cwd(), 'sites', 'vevefrance', 'editorial');
export const SITE = 'https://vevefrance.fr';
export const PAR_PAGE = 24;

function lire(nom) {
  const f = join(DOSSIER, `${nom}.json`);
  if (!existsSync(f)) {
    throw new Error(`Contenu absent : ${f}. Lancer la lecture du Sheet (construire.yml) avant de construire.`);
  }
  const j = JSON.parse(readFileSync(f, 'utf-8'));
  return Array.isArray(j) ? j : j.records || [];
}

// Articles du blog VeVe traduits automatiquement (lot 6, outils/traduire_blog.py) :
// facultatif ; absent ou illisible = aucun, la construction continue. Une
// adresse déjà prise par le site n'est jamais remplacée.
function traductions() {
  const f = join(DOSSIER, 'traductions.json');
  try {
    if (!existsSync(f)) return [];
    const j = JSON.parse(readFileSync(f, 'utf-8'));
    return (Array.isArray(j) ? j : j.records || []).filter((r) => r && r.type === 'article' && /^\/blog\/[a-z0-9-]+\/$/.test(r.adresse || '') && r.titre && r.contenu_html);
  } catch { return []; }
}

// Images principales perdues avant la reprise de l'ancien site : l'original de
// VeVe, hébergé par outils/images_blog.py ; sinon, pas d'image du tout.
function sansImagePerdue(r) {
  const perdues = lireFacultatif(join(process.cwd(), 'sites', 'vevefrance', 'images-remplacees.json'));
  if (!(r.adresse in perdues) || r.adresse.startsWith('_')) return r;
  const faite = lireFacultatif(join(DOSSIER, 'images-remplacees.json'))[r.adresse];
  return { ...r, image: '', image_srcset: '', image_largeur: '', image_hauteur: '', image_partage: '', ...(faite || {}) };
}
function lireFacultatif(f) { try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf-8')) : {}; } catch { return {}; } }

const VRAI = new Set(['vrai', 'true', '1', 'oui', 'x']);
const liste = (v) => String(v || '').split('|').map((s) => s.trim()).filter(Boolean);

let cache = null;
export function contenu() {
  if (cache) return cache;
  const site = lire('articles');
  const prises = new Set(site.map((r) => r.adresse));
  const lignes = [...site, ...traductions().filter((r) => !prises.has(r.adresse) && prises.add(r.adresse))]
    .filter((r) => VRAI.has(String(r.publie || '').trim().toLowerCase()));
  const rubriques = lire('rubriques');
  const noms = {};
  for (const r of rubriques) noms[`${r.type}:${r.slug}`] = r.nom || r.slug;
  const tous = lignes.map(sansImagePerdue).map(titreSeo).map(nettoyer).map(corriger).map(vocabulaire).map((r) => ({
    ...r,
    categories: liste(r.categories),
    etiquettes: liste(r.etiquettes),
    slug: decodeURIComponent(r.adresse.replace(/^\/blog\//, '').replace(/\/$/, '')),
    mots: String(r.contenu_html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
  }));
  tous.sort((a, b) => (a.date_publication < b.date_publication ? 1 : -1));
  const articles = tous.filter((r) => r.type === 'article' && r.adresse.startsWith('/blog/'));
  const pages = tous.filter((r) => r.type === 'page');
  if (articles.length < 100) throw new Error(`Seulement ${articles.length} articles lus : construction arrêtée.`);
  cache = { articles, pages, rubriques, noms };
  return cache;
}

export const nomCategorie = (slug) => contenu().noms[`categorie:${slug}`] || slug;
// Adresse d'une catégorie, parent compris (comme WordPress : /blog/category/omi/intemporelsomi/)
export function cheminCategorie(slug) {
  const parents = {};
  for (const r of contenu().rubriques) if (r.type === 'categorie') parents[r.slug] = r.parent || '';
  const l = [slug];
  while (parents[l[0]] && l.length < 5) l.unshift(parents[l[0]]);
  return `/blog/category/${l.join('/')}/`;
}
export const nomEtiquette = (slug) => contenu().noms[`etiquette:${slug}`] || slug;

// Couleur de rubrique (classes de la maquette V13)
const COULEUR = { comics: 'c-mv', collectible: 'c-dr', artwork: 'c-ar', omi: 'c-cm', intemporelsomi: 'c-cm',
  redac: 'c-gd', stackr: 'c-mk', stickerverse: 'c-ar', 'intemporels-stickerverse': 'c-ar', veve: 'c-sw', intemporelsveve: 'c-sw' };
// Rubrique montée en étiquette : la plus précise (VeVe est sur presque tout)
const PRIORITE = ['comics', 'collectible', 'artwork', 'omi', 'stickerverse', 'stackr', 'intemporelsomi',
  'intemporels-stickerverse', 'intemporelsveve', 'redac', 'veve'];
export function rubrique(a) {
  const p = a.categorie_principale;
  const c = p && p !== 'veve' && p !== 'redac' ? p
    : (PRIORITE.find((x) => a.categories.includes(x)) || p || 'veve');
  return { slug: c, nom: nomCategorie(c), classe: COULEUR[c] || 'c-sw' };
}

// Filtre des listes (JavaScript seulement, aucune adresse à paramètre : D bis 6)
export function filtre(a) {
  const c = a.categories;
  if (c.includes('comics')) return 'cm';
  if (c.includes('collectible') || c.includes('artwork') || c.includes('stickerverse')) return 'dr';
  if (c.includes('omi') || c.includes('stackr') || c.includes('intemporelsomi')) return 'mk';
  if (c.includes('redac') || c.some((x) => x.startsWith('intemporels'))) return 'gd';
  return 'all';
}

// « À lire aussi » (A.8) : même rubrique précise et étiquettes communes,
// les plus proches d'abord, puis les plus récentes. Jamais l'article lui-même.
export function lireAussi(a, n = 3) {
  const { articles } = contenu();
  const r = rubrique(a).slug;
  const tags = new Set(a.etiquettes);
  return articles
    .filter((b) => b.adresse !== a.adresse)
    .map((b) => {
      let s = 0;
      for (const t of b.etiquettes) if (tags.has(t)) s += 3;
      if (rubrique(b).slug === r) s += 2;
      for (const c of b.categories) if (c !== 'veve' && a.categories.includes(c)) s += 1;
      return { b, s };
    })
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || (x.b.date_publication < y.b.date_publication ? 1 : -1))
    .slice(0, n)
    .map((x) => x.b);
}

// Dates
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function dateFr(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const minutes = (mots) => Math.max(1, Math.round(mots / 220));

// Texte court pour les cartes : extrait WordPress, sinon description
export const resume = (a) => {
  const t = (a.extrait || a.description || '').replace(/\s+/g, ' ').trim();
  return t && !/[.!?…»)]$/.test(t) ? `${t}…` : t;
};

// Image : chemin du site -> adresse complète (servie par vevefrance.fr, C)
export const urlImage = (p) => (!p ? '' : p.startsWith('http') ? p : SITE + p);
// Vignette pour les cartes : la taille 768 si elle existe, sinon l'image
export function vignette(a) {
  const s = String(a.image_srcset || '').split(',').map((x) => x.trim().split(' '));
  const t = s.find(([, w]) => w === '768w') || s.find(([, w]) => parseInt(w) >= 600) || null;
  return t ? t[0] : a.image;
}
