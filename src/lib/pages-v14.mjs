// Dépôt : Leonessa2/gazette — fichier : src/lib/pages-v14.mjs (29/11/2026)
// Pages refaites sur la maquette V14 (demande de Preda du 29/11, SEO d'abord) :
// mêmes adresses, gabarits dédiés, titres et descriptions réécrits (les
// anciens étaient vides : « VEVE CLUB - VeVe France »). Aucun chiffre
// d'exemple de la maquette : seulement des données réelles (Scrapeur,
// Discord) ; un bloc sans donnée est masqué.
import { contenu, SITE } from './donnees.mjs';
import { graphePage, imageSchema, ROBOTS_INDEX } from './seo.mjs';

export const PAGES_V14 = {
  '/veve-club/': {
    titre: 'Le Club VeVe France : le Discord des collectionneurs VeVe',
    description: "Rejoins le Club VeVe France sur Discord : alertes avant chaque drop à l'heure de Paris, entraide entre collectionneurs, actus VeVe et OMI en français. Gratuit.",
    fil: 'Le Club',
  },
  '/veve-market/': {
    titre: 'VeVe Market : drops et boutique VeVe en français',
    description: "Les comics et collectibles VeVe de la boutique, semaine par semaine : date et heure de sortie à Paris, rareté, tirage et prix boutique. Les prix du marché sur VeVe Price.",
    fil: 'Boutique',
  },
  '/omi/': {
    titre: "OMI : cours, graphique et explications en français",
    description: "Le cours de l'OMI, le token de l'écosystème VeVe : prix, variation sur 7 jours, plus haut et plus bas, graphique sur 120 jours. Expliqué simplement, sans conseil financier.",
    fil: 'OMI',
  },
  '/veve-wiki/': {
    titre: 'Vevepedia : le lexique VeVe en français',
    description: "Drop, rareté, tirage, floor, ATH, showroom, OMI : tous les mots de VeVe expliqués simplement en français, avec nos guides pour bien débuter sa collection.",
    fil: 'Vevepedia',
  },
  '/veve-museum/': {
    titre: 'VeVe Museum : les collectibles et comics VeVe en vitrine',
    description: "Les dernières pièces VeVe exposées comme dans un musée : collectibles et comics, avec leur cartel (licence, rareté, tirage, date de sortie). Mis à jour avec les drops.",
    fil: 'Museum',
  },
};
export const ADRESSES_V14 = Object.keys(PAGES_V14);

// Ligne du Sheet (dates, image de partage) et balises de la page
export function pageV14(adresse, { modifie = '', faq = null, extra = [] } = {}) {
  const m = PAGES_V14[adresse];
  const p = contenu().pages.find((x) => x.adresse === adresse) || {};
  const url = SITE + adresse;
  const etapes = [{ nom: 'Accueil', href: '/' }, { nom: m.fil }];
  const [ipSrc, ipW, ipH] = String(p.image_partage || '').split('|');
  const image = p.image ? { src: p.image, width: p.image_largeur, height: p.image_hauteur, alt: m.titre } : ipSrc ? { src: ipSrc, width: ipW, height: ipH, alt: m.titre } : null;
  const ld = graphePage({ url, nom: m.titre, description: m.description, etapes, image: imageSchema(p),
    article: { publie: p.date_publication, modifie: modifie || p.date_modification } });
  if (faq && faq.length) ld['@graph'].push({ '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: 'fr-FR',
    mainEntity: faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) });
  for (const n of extra) ld['@graph'].push(n);
  return { m, p, url, etapes, ld, robots: p.robots || ROBOTS_INDEX, og: { titre: m.titre, description: m.description, image, modifie: modifie || p.date_modification } };
}

// Articles d'une rubrique, les plus récents d'abord
export const articlesDe = (cats, n = 6) => contenu().articles.filter((a) => a.categories.some((c) => cats.includes(c))).slice(0, n);
