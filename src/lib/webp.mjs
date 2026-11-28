// Dépôt : Leonessa2/gazette — fichier : src/lib/webp.mjs (28/11/2026)
//
// WebP des images servies par vevefrance.fr. Serveur crée sur le VPS, à côté
// de chaque JPEG/PNG, un fichier « image.ext.webp » quand il est au moins 5 %
// plus léger ; la liste exacte est dans sites/vevefrance/webp.txt. On ne met
// <source type="image/webp"> que si TOUTES les tailles de l'image (src et
// srcset) ont leur WebP : sinon le navigateur pourrait demander un fichier
// absent (404) ou une taille trop petite. Le .jpg/.png reste dans <img>,
// og:image et les données structurées.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

let liste = null;
function webps() {
  if (liste) return liste;
  const f = join(process.cwd(), 'sites', 'vevefrance', 'webp.txt');
  liste = new Set();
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
