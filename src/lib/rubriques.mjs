// Dépôt : Leonessa2/gazette — fichier : src/lib/rubriques.mjs (28/11/2026)
// Pages de catégorie (indexées) et d'étiquette (noindex), comme Rank Math :
// titre « <nom> - VeVe France », description = description de la rubrique,
// rubrique vide = noindex.
import { contenu, PAR_PAGE, SITE, cheminCategorie } from './donnees.mjs';
import { ROBOTS_INDEX, ROBOTS_NOINDEX } from './seo.mjs';

export function rubriquesDe(type) {
  const { articles, rubriques } = contenu();
  return rubriques.filter((r) => r.type === type).map((r) => {
    const items = articles.filter((a) => (type === 'categorie' ? a.categories : a.etiquettes).includes(r.slug));
    const base = type === 'categorie' ? cheminCategorie(r.slug) : `/blog/tag/${r.slug}/`;
    return {
      r, items, base, total: Math.max(1, Math.ceil(items.length / PAR_PAGE)),
      titreSeo: r.titre_seo || `${r.nom} - VeVe France`,
      description: r.description || '',
      robots: r.robots || (type === 'categorie' && items.length ? ROBOTS_INDEX : ROBOTS_NOINDEX),
      canonique: SITE + base,
    };
  });
}
// Paramètre de route : la partie après /blog/category/ (avec le parent) ou /blog/tag/
export const param = (x) => x.base.replace(/^\/blog\/(category|tag)\//, '').replace(/\/$/, '');
export function chemins(type) {
  const out = [];
  for (const x of rubriquesDe(type)) for (let n = 2; n <= x.total; n++) out.push({ params: { [type === 'categorie' ? 'cat' : 'tag']: param(x), n: String(n) }, props: { x, n } });
  return out;
}
