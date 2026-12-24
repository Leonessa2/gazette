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
const plat = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').split(/[^a-z0-9]+/).filter((m) => m.length > 3);
const VIDES = new Set('avec dans pour cette sont leur leurs plus tout tous toute toutes comme mais elle elles nous vous votre notre etre fait faire aussi entre sans sous veve france numerique numeriques collection collectionner uniquement disponible disponibles decouvrez'.split(' '));
// Mots en plus : étiquettes, puis mots de la description absents du titre.
function enPlus(a) {
  const vus = new Set([...plat(a.titre), ...VIDES]);
  return plat(`${(a.etiquettes || []).slice(0, 6).map(nomEtiquette).join(' ')} ${a.description || ''} ${a.extrait || ''}`)
    .filter((m) => !vus.has(m) && vus.add(m)).slice(0, 18).join(' ');
}
const nomRubrique = (a) => { const r = rubrique(a); return r.slug === 'veve' || r.slug === 'redac' ? '' : r.nom; };
export function GET() {
  const l = contenu().articles.map((a) => [a.adresse, a.titre, nomRubrique(a), dateFr(a.date_publication), enPlus(a)]);
  return new Response(JSON.stringify([...PAGES.map(([u, t, m]) => [u, t, 'Page', '', m]), ...l]), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
