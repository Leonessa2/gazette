// Dépôt : Leonessa2/gazette — fichier : src/lib/webp.mjs (30/11/2026)
//
// WebP des images servies par vevefrance.fr. Serveur crée sur le VPS, à côté
// de chaque JPEG/PNG, un fichier « image.ext.webp » quand il est au moins 5 %
// plus léger ; la liste exacte est dans sites/vevefrance/webp.txt. On ne met
// <source type="image/webp"> que si TOUTES les tailles de l'image (src et
// srcset) ont leur WebP : sinon le navigateur pourrait demander un fichier
// absent (404) ou une taille trop petite. Le .jpg/.png reste dans <img>,
// og:image et les données structurées.
// Images du blog VeVe traduit (outils/images_blog.py, 30/11) : leurs WebP sont
// fabriqués à la construction dans public/medias/blog/ et comptés ici aussi.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

let liste = null;
function webps() {
  if (liste) return liste;
  const f = join(process.cwd(), 'sites', 'vevefrance', 'webp.txt');
  liste = new Set();
  const blog = join(process.cwd(), 'public', 'medias', 'blog');
  if (existsSync(blog)) for (const n of readdirSync(blog)) if (n.endsWith('.webp')) liste.add('/medias/blog/' + n.replace(/\.webp$/, ''));
  if (!existsSync(f)) return liste; // pas de liste : aucune <source>, rien de cassé
  for (const l of readFileSync(f, 'utf-8').split(/\r?\n/)) {
    const t = l.trim();
    if (t && !t.startsWith('#')) liste.add('/' + t.replace(/\.webp$/, ''));
  }
  return liste;
}

// Chemin /wp-content/uploads/… d'une adresse (relative ou https://vevefrance.fr/…),
// accents en clair, comme dans la liste.
function chemin(u) {
  let p = String(u || '').trim().replace(/^https:\/\/vevefrance\.fr/, '');
  try { p = decodeURIComponent(p); } catch { /* adresse déjà en clair */ }
  return p;
}

const a = (u) => webps().has(chemin(u));

// srcset WebP (ou null) pour une image : src seul, ou src + srcset.
export function srcsetWebp(src, srcset) {
  if (!src || !a(src)) return null;
  const parts = String(srcset || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return `${src}.webp`;
  const out = [];
  for (const p of parts) {
    const [u, ...d] = p.split(/\s+/);
    if (!a(u)) return null;
    out.push([`${u}.webp`, ...d].join(' '));
  }
  return out.join(', ');
}

// Vitesse (SEO-EXIGENCES B, lot vitesse-1 du 01/12) : dans le TEXTE des
// articles et des pages, chaque <img> servie par vevefrance.fr dont toutes les
// tailles ont leur WebP reçoit un <picture> avec <source type="image/webp">.
// Le <img> (src, srcset, alt, largeur, hauteur, lazy) ne change pas : le texte
// reste le même, seul le format choisi par le navigateur change. Les <img>
// déjà dans un <picture> et les images d'autres hébergeurs ne bougent pas.
// L'image principale répétée en tête du texte (« Image actuelle ») reprend
// ainsi le même fichier WebP que l'en-tête (déjà en cache) au lieu d'un JPEG.
const attr = (t, n) => { const m = t.match(new RegExp(`\\s${n}\\s*=\\s*"([^"]*)"`, 'i')); return m ? m[1] : null; };
export function webpContenu(html) {
  return String(html || '').replace(/<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>/gi, (t) => {
    if (!/^<img/i.test(t)) return t;
    const src = attr(t, 'src');
    if (!src || !/^(https:\/\/vevefrance\.fr)?\/(wp-content\/uploads|medias)\//.test(src)) return t;
    const ws = srcsetWebp(src.replace(/&amp;/g, '&'), (attr(t, 'srcset') || '').replace(/&amp;/g, '&'));
    if (!ws) return t;
    const sizes = attr(t, 'sizes');
    return `<picture><source type="image/webp" srcset="${ws.replace(/&/g, '&amp;')}"${sizes ? ` sizes="${sizes}"` : ''}>${t}</picture>`;
  });
}
