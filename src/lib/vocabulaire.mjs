// Dépôt : Leonessa2/gazette — fichier : src/lib/vocabulaire.mjs (24/12/2026)
//
// Les mots de VeVe mal traduits par la machine dans les anciens articles.
// « Drop » y était devenu « dépôt », « largage » ou « gouttes » (285 pages),
// alors que le reste du site, et les gens qui cherchent, disent « drop ».
//
// ⚠️ Seulement les articles publiés jusqu'au 24/12/2026 : tous leurs emplois de
// ces mots ont été relus un par un ce jour-là. Un article plus récent n'est
// jamais touché (« dépôt » peut y vouloir dire dépôt ; le traducteur garde
// désormais « drop » tel quel). Texte seul, jamais l'intérieur d'une balise ;
// ni l'adresse, ni la date de modification ne changent.
const JUSQU_AU = '2026-12-25';

// Un vrai dépôt (d'argent, de jetons, de marchandises) reste un dépôt.
const VRAI_DEPOT = String.raw`(?!s?(?:-vente| et retrait| d(?:’|'|&rsquo;|&#8217;|&#39;)OMI| de jetons| en crypto))`;
const PAS_AVANT = String.raw`(?<!votre |vos |leurs |maintenez ce |portefeuille de )`;

const REGLES = [
  // tournures entières d'abord
  [/Les boîtes de dépôt à l(’|'|&rsquo;|&#8217;|&#39;)aveugle/g, 'Drop en boîtes aveugles.'],
  [/Boîte de dépôt en aveugle/g, 'Drop en boîte aveugle.'],
  [/Dépôt dans une boîte aveugle/g, 'Drop en boîte aveugle'],
  [/Dépôt dans (?:un|le) format de liste/g, 'Drop au format liste'],
  [/([Ff])ormat de dépôt dans la liste/g, '$1ormat du drop : liste'],
  [/([Dd])épôts? de boîtes à l(?:’|'|&rsquo;|&#8217;|&#39;)aveugle/g, (m, d) => `${d === 'D' ? 'D' : 'd'}rops en boîtes aveugles`],
  [/largages aériens/gi, 'airdrops'],
  [/([Dd])u largage aérien/g, '$1e l’airdrop'], [/([Aa])u largage aérien/g, (m, a) => `${a === 'A' ? 'À' : 'à'} l’airdrop`],
  [/([Ll])e largage aérien/g, '$1’airdrop'], [/largage aérien/gi, 'airdrop'],
  [/([Jj])ournées (?:de|des|du) (?:dépôts?|largages?|gouttes)/g, '$1ours de drop'],
  [/([Dd])e la journée (?:de|des|du) (?:dépôt|largage|gouttes)/g, '$1u jour du drop'],
  [/([Jj])ours de (?:dépôt|largage)(?!s)/g, '$1ours de drop'],
  [/([Jj])our (?:du dépôt|de dépôt|du largage|de la chute)(?= (?:avec|!))/g, '$1our du drop'],
  [/([Dd])ates de (?:dépôt|largage)(?!s)/g, '$1ates des drops'],
  [/([Dd])ate de (?:dépôt|largage)(?!s)/g, '$1ate du drop'],
  [/([Hh])eure de (?:dépôt|largage)(?!s)/g, '$1eure du drop'],
  [/([Ff])ormat de dépôt(?!s)/g, '$1ormat du drop'],
  [/cinq gouttes(?= (?:à collectionner|pour créer))/g, 'cinq drops'], [/quatre gouttes(?= Marvel)/g, 'quatre drops'],
  [/sa propre goutte à collectionner/g, 'son propre drop à collectionner'], [/Tirage au sort des gouttes/g, 'Tirage au sort des drops'],
  [/Sket One – Goutte/g, 'Sket One – Drop'],
  [/de NZ Post au compte-gouttes le/g, 'de NZ Post, disponibles le'],
  // puis le mot seul
  [new RegExp(`${PAS_AVANT}\\bdépôt${VRAI_DEPOT}(s?)(?![a-zé-])`, 'g'), 'drop$1'],
  [new RegExp(`${PAS_AVANT}(?<![A-Za-zé])Dépôt${VRAI_DEPOT}(s?)(?![a-zé-])`, 'g'), 'Drop$1'],
  [/(?<![A-Za-zé])([Ll])argage(s?)(?![a-zé])/g, (m, l, s) => `${l === 'L' ? 'D' : 'd'}rop${s}`],
  // numéros de mint et réserve publique
  [/Première menthe disponible publiquement/g, 'Premier mint disponible publiquement'],
  [/un nombre de pièces à la menthe affiché/g, 'un numéro de mint affiché'],
  [/AVIS mint 9/g, 'PSA MINT 9'],
  [/piscine publique/g, 'réserve publique'],
];

// Les gems de VeVe traduites par « pierres précieuses » : ces articles-là
// seulement (ailleurs, ce sont de vraies pierres).
const GEMS = /\/blog\/(?:veve-app-update-transfers-kyc|mise-a-jour-mensuelle-juillet-2022|merging-veve-accounts-omi-tokens|jurassic-park-30th-anniversary-s2|quadvient-il-de-votre-compte-veve[^/]*|waitlist-veve-ce-quil-faut-savoir|fusion-de-comptes-ce-que-vous-devez-savoir)\//;

// Deux bilans mensuels où « goutte » veut toujours dire « drop ».
const GOUTTES = /\/blog\/(?:ecomi-monthly-update-sep-2022|ecomi-retrospective-juin-2022)\//;

const texte = (t, regles) => regles.reduce((x, [a, b]) => x.replace(a, b), t);
const surTexte = (html, regles) => String(html || '').replace(/(<[^>]*>)|([^<]+)/g, (m, balise, t) => (balise ? balise : texte(t, regles)));

export function vocabulaire(r) {
  if (!(String(r.date_publication || '') < JUSQU_AU)) return r;
  const regles = [...REGLES];
  if (GEMS.test(r.adresse || '')) regles.push([/pierres précieuses/g, 'gems']);
  if (GOUTTES.test(r.adresse || '')) regles.push([/la goutte/g, 'le drop'], [/toutes les gouttes/g, 'tous les drops'], [/toutes les(\s*)$/, 'tous les$1'], [/si vous l(’|'|&rsquo;|&#8217;)avez manquée/g, 'si vous l$1avez manqué'], [/gouttes/g, 'drops']);
  const s = { ...r, contenu_html: surTexte(r.contenu_html, regles) };
  for (const c of ['titre', 'titre_seo', 'description', 'og_titre', 'og_description', 'extrait']) if (typeof s[c] === 'string') s[c] = texte(s[c], regles);
  return s;
}
