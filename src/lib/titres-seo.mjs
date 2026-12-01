// Dépôt : Leonessa2/gazette — fichier : src/lib/titres-seo.mjs (01/12/2026)
//
// Titres et descriptions pour Google (SEO-EXIGENCES, lot titres-1) des pages
// très affichées mais peu cliquées (Search Console, 28 jours au 28/11/2026 :
// impressions et taux de clic dans le relevé du relecteur du 30/11). Ils
// remplacent, à la construction, le titre SEO et la description repris de
// Rank Math (onglet Articles du Sheet) ; le titre de partage (og/twitter)
// suit. Ne changent pas : l'adresse, le titre affiché (H1), le texte, les
// dates, le résumé des cartes et du flux. Chaque titre ne dit que ce que l'article contient (chiffres relus
// dans le texte). Retirer une ligne = retour au titre du Sheet.
// Titre : 60 caractères au plus avant « - VeVe France » ; description : 155 au plus,
// phrase entière avec un point final. Aucune promesse qui vieillit (vente « en cours »…).
const SUFFIXE = ' - VeVe France';
const TITRES = [
  ['/blog/les-10-personnages-danime-les-plus-puissants-de-tous-les-temps/',
    'Personnages d\'anime les plus puissants : top 10 (Goku, Gojo)',
    'Goku, Saitama, Naruto, Luffy, Gojo, Zeno… Notre classement des 10 personnages d\'anime les plus puissants de tous les temps, et ce qui les rend uniques.'],
  ['/blog/comment-regarder-les-films-jurassic-park-dans-lordre-chronologique/',
    'Jurassic Park dans l\'ordre : les 7 films, de 1993 à 2025',
    'Dans quel ordre regarder Jurassic Park ? Les 7 films dans l\'ordre, de Jurassic Park (1993) à Jurassic World Renaissance (2025), et ce qui les relie.'],
  ['/blog/les-8-meilleurs-manhwas-de-tous-les-temps/',
    'Meilleurs manhwas : top 8 à lire (Solo Leveling, Lookism…)',
    'Qu\'est-ce qu\'un manhwa et lesquels lire ? Notre top 8 des meilleurs manhwas coréens, de Solo Leveling à Tower of God, Lookism et Eleceed.'],
  ['/blog/carte-pokemon-pikachu-illustrator-psa-10-de-logan-paul-auctions/',
    'Pikachu Illustrator PSA 10 de Logan Paul : les enchères 2026',
    'La Pikachu Illustrator PSA 10 de Logan Paul, achetée 5,275 millions de dollars (record Guinness), remise aux enchères chez Goldin en 2026 : son histoire.'],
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
  const titre = n.t + SUFFIXE;
  // Le résumé des cartes et du flux (/feed/, lu par le bot) garde l'ancien texte :
  // seuls le titre et la description vus par Google changent.
  return { ...r, titre_seo: titre, description: n.d, extrait: r.extrait || r.description,
    ...(r.og_titre ? { og_titre: titre } : {}), ...(r.og_description ? { og_description: n.d } : {}) };
}
export const ADRESSES_TITRES = [...PAR_ADRESSE.keys()];
