// Dépôt : Leonessa2/gazette — fichier : src/lib/feed.mjs (29/11/2026)
// Veve Feed : les posts de VeVe France repris de l'ancienne page WordPress
// (texte + lien vers la vidéo sur Facebook). Les images Facebook de l'ancienne
// page expirent : on garde le texte et le lien, jamais l'image.
import { contenu } from './donnees.mjs';
const MOIS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const texte = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;/g, '’').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export function postsFeed() {
  const p = contenu().pages.find((x) => x.adresse === '/veve-feed/');
  const h = String(p?.contenu_html || '');
  const re = />VeVe France<\/a>\s*([A-Z][a-z]{2}) (\d{1,2}) (\d{4})\s*([\s\S]*?)(?=<a href="https:\/\/facebook\.com\/\d+"[^>]*><img|$)/g;
  const out = [];
  for (const m of h.matchAll(re)) {
    const lien = (m[4].match(/href="(https:\/\/(?:www\.)?facebook\.com\/[^"]+)"/) || [])[1] || '';
    const t = texte(m[4].replace(/<a [^>]*>[\s\S]*?<\/a>/g, ''));
    if (!t || !(m[1] in MOIS)) continue;
    const d = new Date(Date.UTC(+m[3], MOIS[m[1]], +m[2], 12));
    out.push({ date: d.toISOString().slice(0, 10), texte: t, lien });
  }
  return out;
}
