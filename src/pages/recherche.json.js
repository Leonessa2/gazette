// Dépôt : Leonessa2/gazette — fichier : src/pages/recherche.json.js (24/12/2026)
// Index de la recherche du site : tous les articles, les plus récents d'abord,
// et les grandes pages. Téléchargé par le navigateur seulement quand on touche
// la barre de recherche (veve-france.js) ; aucune page de résultats, donc aucune
// adresse à paramètre pour Google (SEO-EXIGENCES D bis 6).
// Une ligne = [adresse, titre, rubrique, date, mots en plus].
import { contenu, rubrique, dateFr, nomEtiquette } from '../lib/donnees.mjs';
const PAGES = [
  ['/veve-tracker/', 'Calendrier des drops VeVe', 'sorties semaine tracker date heure'],
  ['/classements/', 'Classements du floor', 'top hausses prix marche'],
  ['/omi/', 'Cours et actualité de l’OMI', 'token crypto prix ecomi'],
  ['/veve-market/', 'La boutique : dernières sorties', 'veve market prix acheter'],
  ['/veve-museum/', 'Le Museum', 'collection galerie oeuvres'],
  ['/veve-wiki/', 'Vevepedia : le lexique VeVe', 'wiki definition glossaire mot'],
  ['/veve-club/', 'Le Club VeVe France', 'discord communaute'],
  ['/inscription/', 'Débuter sur VeVe', 'inscription compte parrainage offert debutant'],
  ['/newsletter/', 'La newsletter', 'lettre mail abonnement'],
  ['/veve-blog/', 'Le blog : guides et dossiers', 'article guide'],
];
export function GET() {
  const l = contenu().articles.map((a) => [a.adresse, a.titre, rubrique(a).nom, dateFr(a.date_publication),
    (a.etiquettes || []).slice(0, 6).map(nomEtiquette).join(' ')]);
  return new Response(JSON.stringify([...PAGES.map(([u, t, m]) => [u, t, 'Page', '', m]), ...l]), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
