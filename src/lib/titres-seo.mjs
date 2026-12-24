// Dépôt : Leonessa2/gazette — fichier : src/lib/titres-seo.mjs (24/12/2026)
//
// Titres et descriptions pour Google (SEO-EXIGENCES, lot titres-1) des pages
// très affichées mais peu cliquées (Search Console, 28 jours au 28/11/2026 :
// impressions et taux de clic dans le relevé du relecteur du 30/11). Ils
// remplacent, à la construction, le titre SEO et la description repris de
// Rank Math (onglet Articles du Sheet) ; le titre de partage (og/twitter)
// suit. Ne changent pas : l'adresse, le titre affiché (H1), le texte, les
// dates, le résumé des cartes et du flux. Chaque titre ne dit que ce que l'article contient (chiffres relus
// dans le texte). Retirer une ligne = retour au titre du Sheet.
// Lot titres-2 (24/12) : accueil (titre et description de l'ancien WordPress) ;
// anime : retour au titre d'avant (le taux de clic avait baissé, et l'article ne
// classe pas ses dix personnages) ; Jurassic Park et Pikachu : titres refaits sur
// les mots cherchés, avec le texte mis à jour (corrections.mjs).
// Titre : 60 caractères au plus avant « - VeVe France » ; description : 155 au plus,
// phrase entière avec un point final. Aucune promesse qui vieillit (vente « en cours »…).
const SUFFIXE = ' - VeVe France';
const TITRES = [
  // Accueil : pas de suffixe, le nom du site est déjà en tête.
  ['/', 'VeVe France : actualités, drops et guides VeVe en français',
    'L\'actualité de VeVe en français : calendrier des drops à l\'heure de Paris, comics et collectibles, classements, guides pour débuter et club Discord.'],
  ['/blog/les-10-personnages-danime-les-plus-puissants-de-tous-les-temps/',
    'Les 10 personnages d\'anime les plus puissants de tous les temps',
    'Goku, Saitama, Naruto, Luffy, Gojo, Zeno… Dix des personnages d\'anime les plus puissants de tous les temps, leurs pouvoirs et ce qui les rend uniques.'],
  ['/blog/comment-regarder-les-films-jurassic-park-dans-lordre-chronologique/',
    'Ordre des films Jurassic Park et Jurassic World (1993-2025)',
    'Dans quel ordre regarder Jurassic Park et Jurassic World ? La liste des 7 films dans l\'ordre chronologique, de 1993 à 2025, et ce qui les relie.'],
  ['/blog/les-8-meilleurs-manhwas-de-tous-les-temps/',
    'Meilleurs manhwas : top 8 à lire (Solo Leveling, Lookism…)',
    'Qu\'est-ce qu\'un manhwa et lesquels lire ? Notre top 8 des meilleurs manhwas coréens, de Solo Leveling à Tower of God, Lookism et Eleceed.'],
  ['/blog/carte-pokemon-pikachu-illustrator-psa-10-de-logan-paul-auctions/',
    'Pikachu Illustrator PSA 10 de Logan Paul : prix et record',
    'À quel prix s\'est vendue la Pikachu Illustrator PSA 10 de Logan Paul ? La vente de février 2026 chez Goldin, le record Guinness et l\'histoire de la carte.'],
  ['/blog/grogu-est-il-apparente-a-yoda-le-mystere-de-star-wars-enfin-resolu/',
    'Grogu est-il le fils de Yoda ? Ce que dit vraiment Star Wars',
    'Grogu n\'est ni Yoda jeune, ni son fils confirmé : il semble de la même espèce que Yoda et Yaddle. Ce que dit le canon Star Wars et ce qui reste un mystère.'],
  ['/blog/les-10-cartes-a-collectionner-disney-les-plus-cheres/',
    'Cartes Disney les plus chères : le top 10 des ventes records',
    'Jusqu\'à 500 000 $ pour une Mickey Mouse : les 10 cartes à collectionner Disney les plus chères (Superfractor 1/1, Sapphire), de Stitch à Buzz l\'Éclair.'],
  ['/blog/11-objets-de-collection-star-wars-incontournables-pour-les-collectionneurs-vintage/',
    'Objets Star Wars vintage : les 11 plus recherchés (Kenner…)',
    'Boba Fett, Dark Vador 12-Back, Millennium Falcon… Les 11 objets de collection Star Wars vintage (1977-1984) que tout collectionneur rêve de posséder.'],
  ['/blog/top-11-des-cartes-star-wars-les-plus-precieuses-pour-les-collectionneurs/',
    'Cartes Star Wars les plus chères : le top 11 (Topps, 1/1)',
    'Jusqu\'à 100 000 $ : des Topps 1977 à bordure bleue aux Superfractors 1/1, les 11 cartes Star Wars les plus précieuses, de Princesse Leia à Dark Vador.'],
  ['/blog/les-bandes-dessinees-marvel-les-plus-cheres-jamais-vendues/',
    'Comics Marvel les plus chers : le top 10 des ventes records',
    'Amazing Fantasy #15 vendu 3,6 millions de dollars, Captain America Comics #1, Fantastic Four #1… Les 10 comics Marvel les plus chers jamais vendus.'],
];
const PAR_ADRESSE = new Map(TITRES.map(([a, t, d]) => [a, { t, d }]));

export function titreSeo(r) {
  const n = PAR_ADRESSE.get(r.adresse);
  if (!n) return r;
  const titre = r.adresse === '/' ? n.t : n.t + SUFFIXE;
  // Le résumé des cartes et du flux (/feed/, lu par le bot) garde l'ancien texte :
  // seuls le titre et la description vus par Google changent.
  return { ...r, titre_seo: titre, description: n.d, extrait: r.extrait || r.description,
    ...(r.og_titre ? { og_titre: titre } : {}), ...(r.og_description ? { og_description: n.d } : {}) };
}
export const ADRESSES_TITRES = [...PAR_ADRESSE.keys()];
