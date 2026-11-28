// Dépôt : Leonessa2/gazette — fichier : src/pages/news-sitemap.xml.js (28/11/2026)
import { planNews, xml } from '../lib/plans.mjs';
export const GET = () => xml(planNews());
