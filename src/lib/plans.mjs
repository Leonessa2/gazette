// Dépôt : Leonessa2/gazette — fichier : src/lib/plans.mjs (28/11/2026)
// Plans du site aux mêmes adresses que Rank Math (A.6) : /sitemap_index.xml,
// post-sitemap1.xml, post-sitemap2.xml, page-sitemap.xml, category-sitemap.xml,
// images comprises, lastmod réels ; plus /news-sitemap.xml (D bis 1).
import { contenu, SITE } from './donnees.mjs';
import { rubriquesDe } from './rubriques.mjs';
import { REMPLACEES } from './pages-v14.mjs';

export const PAR_PLAN = 1000;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (u.startsWith('http') ? u : SITE + u);
const indexable = (r) => !/noindex/.test(r.robots || '');

function images(r) {
  const out = [];
  if (r.image) out.push(r.image);
  for (const m of String(r.contenu_html || '').matchAll(/<img\b[^>]*\bsrc="((?:https:\/\/vevefrance\.fr)?\/wp-content\/uploads\/[^"]+)"/g)) out.push(m[1]);
  return [...new Set(out.map(abs))];
}
function url(loc, lastmod, imgs = []) {
  return `<url><loc>${esc(loc)}</loc>${lastmod ? `<lastmod>${esc(lastmod)}</lastmod>` : ''}${imgs.map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`;
}
const tete = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">';
export const xml = (body) => new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });

// Comme Rank Math (rejeu du 28/11) : articles du plus récemment modifié au plus ancien
const parModif = (a, b) => String(b.date_modification).localeCompare(String(a.date_modification));
const maxi = (l) => l.reduce((m, x) => (String(x) > m ? String(x) : m), '');
export function articlesPlan() { return contenu().articles.filter(indexable).filter((a) => a.canonique === SITE + a.adresse || !a.canonique).sort(parModif); }
export function planArticles(n) {
  const l = articlesPlan().slice((n - 1) * PAR_PLAN, n * PAR_PLAN);
  return `${tete}\n${l.map((a) => url(SITE + a.adresse, a.date_modification, images(a))).join('\n')}\n</urlset>`;
}
export function planPages() {
  const { pages, articles } = contenu();
  const l = pages.filter(indexable).filter((p) => !/\[à compléter/.test(p.contenu_html || ''));
  const accueilMod = maxi(articles.map((a) => a.date_modification));
  // Page remplacée (ex. /veve-mediatech/) : sa nouvelle adresse dans le plan
  const loc = (p) => SITE + (REMPLACEES[p.adresse] || p.adresse);
  return `${tete}\n${l.map((p) => url(loc(p), p.date_modification, images(p))).join('\n')}\n${url(`${SITE}/blog/`, accueilMod)}\n</urlset>`;
}
export function planCategories() {
  const l = rubriquesDe('categorie').filter((x) => x.items.length && indexable(x));
  return `${tete}\n${l.map((x) => url(x.canonique, maxi(x.items.map((a) => a.date_modification)))).join('\n')}\n</urlset>`;
}
export function nbPlansArticles() { return Math.max(1, Math.ceil(articlesPlan().length / PAR_PLAN)); }
export function planIndex() {
  // lastmod de chaque plan = la plus récente de ses adresses (comme Rank Math)
  // sauf post-sitemap2 et suivants : chaque article publié y pousse les plus anciens du
  // plan précédent. Le plan change donc à cette date-là, même si ses articles sont vieux
  // (il annonçait 2025-01-18 alors qu'il change à chaque publication).
  const der = (x) => maxi([...x.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]));
  const parution = maxi(articlesPlan().map((a) => a.date_publication));
  const plans = [...Array.from({ length: nbPlansArticles() }, (_, i) => [`post-sitemap${i + 1}.xml`, planArticles(i + 1), i ? parution : '']),
    ['page-sitemap.xml', planPages()], ['category-sitemap.xml', planCategories()]];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${plans.map(([p, x, d]) => `<sitemap><loc>${SITE}/${p}</loc><lastmod>${esc(maxi([der(x), d || '']))}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>`;
}
// Google News : articles publiés dans les dernières 48 h (souvent vide jusqu'au lot 6)
export function planNews(maintenant = Date.now()) {
  const l = articlesPlan().filter((a) => maintenant - Date.parse(a.date_publication) < 48 * 3600 * 1000);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${l.map((a) => `<url><loc>${esc(SITE + a.adresse)}</loc><news:news><news:publication><news:name>VeVeFrance</news:name><news:language>fr</news:language></news:publication><news:publication_date>${esc(a.date_publication)}</news:publication_date><news:title>${esc(a.titre)}</news:title></news:news></url>`).join('\n')}\n</urlset>`;
}
