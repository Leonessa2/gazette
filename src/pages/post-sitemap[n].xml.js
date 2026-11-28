// Dépôt : Leonessa2/gazette — fichier : src/pages/post-sitemap[n].xml.js (28/11/2026)
import { planArticles, nbPlansArticles, xml } from '../lib/plans.mjs';
export function getStaticPaths() { return Array.from({ length: nbPlansArticles() }, (_, i) => ({ params: { n: String(i + 1) } })); }
export const GET = ({ params }) => xml(planArticles(Number(params.n)));
