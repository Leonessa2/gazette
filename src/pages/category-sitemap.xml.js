// Dépôt : Leonessa2/gazette — fichier : src/pages/category-sitemap.xml.js (28/11/2026)
import { planCategories, xml } from '../lib/plans.mjs';
export const GET = () => xml(planCategories());
