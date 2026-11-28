// Dépôt : Leonessa2/gazette — fichier : src/pages/robots.txt.js (28/11/2026)
// Même règle qu'aujourd'hui : tout est permis, avec la ligne Sitemap (A.6).
// Sur l'essai, le noindex vient des pages et de l'en-tête du serveur : on ne
// bloque pas l'exploration (Google doit pouvoir lire ce noindex).
export const GET = () => new Response(
  'User-agent: *\nDisallow:\n\nSitemap: https://vevefrance.fr/sitemap_index.xml\nSitemap: https://vevefrance.fr/news-sitemap.xml\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
