// Dépôt : Leonessa2/gazette — fichier : src/pages/feed/index.xml.js (28/11/2026)
// Flux RSS des articles, servi à /feed/ (A.6 ; le bot Discord le lit).
// Le serveur doit servir /feed/ avec ce fichier (feed/index.xml) en
// application/rss+xml : réglage demandé à Serveur.
import { contenu, SITE, resume, nomCategorie } from '../../lib/donnees.mjs';
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cdata = (s) => `<![CDATA[${String(s || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
export function GET() {
  const l = contenu().articles.slice(0, 20);
  const rfc = (d) => new Date(d).toUTCString().replace('GMT', '+0000');
  const items = l.map((a) => `<item><title>${esc(a.titre)}</title><link>${SITE}${a.adresse}</link><dc:creator>${cdata(a.auteur || 'VeVe France')}</dc:creator><pubDate>${rfc(a.date_publication)}</pubDate>${a.categories.map((c) => `<category>${cdata(nomCategorie(c))}</category>`).join('')}<guid isPermaLink="false">${SITE}/?p=${esc(a.wp_id || a.adresse)}</guid><description>${cdata(resume(a))}</description><content:encoded>${cdata(a.contenu_html)}</content:encoded>${a.image ? `<enclosure url="${esc(SITE + a.image)}" type="image/${/\.png$/i.test(a.image) ? 'png' : /\.webp$/i.test(a.image) ? 'webp' : 'jpeg'}" length="0"/>` : ''}</item>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel><title>VeVe France</title><atom:link href="${SITE}/feed/" rel="self" type="application/rss+xml"/><link>${SITE}/</link><description>L'actualité VeVe en français</description><language>fr-FR</language><lastBuildDate>${l[0] ? rfc(l[0].date_modification) : ''}</lastBuildDate>\n${items}\n</channel></rss>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
