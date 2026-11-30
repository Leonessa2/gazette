// Dépôt : Leonessa2/gazette — fichier : src/lib/seo.mjs (30/11/2026)
//
// Balises et données structurées, reprises de Rank Math (SEO-EXIGENCES A.3,
// A.4, D bis 2 et 4). Les titres, descriptions et canoniques viennent du Sheet
// tels quels : aucun gabarit ne les réécrit ni ne les coupe.
import { SITE, urlImage } from './donnees.mjs';

export const ROBOTS_INDEX = 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large';
export const ROBOTS_NOINDEX = 'noindex, follow, max-snippet:-1, max-video-preview:-1, max-image-preview:large';
export const MARQUE = 'VeVe France';
export const LOGO = { url: `${SITE}/wp-content/uploads/2023/08/2.png`, width: '810', height: '810' };
// Image de partage par défaut (pages sans image principale)
export const IMAGE_DEFAUT = { src: '/wp-content/uploads/2023/08/2.png', width: '810', height: '810', alt: MARQUE };

// Éditeur (SEO-EXIGENCES D, E-E-A-T ; lot seo-editeur du 30/11) : VeVe France
// est un média, donc une organisation (NewsMediaOrganization), et non plus le
// double « Person + Organization » hérité de Rank Math. Les anciens renvoie à
// « /#person » (schémas personnalisés des articles) sont redirigés vers elle.
export const ORGA_ID = `${SITE}/#organization`;
// Auteur des articles : Preda, avec sa page /a-propos/preda/ (D bis 3).
// Nom public signé partout : « VeVePreda » (décision de Preda du 30/11, 19 h 49).
export const AUTEUR = 'VeVePreda';
export const PREDA_URL = `${SITE}/a-propos/preda/`;
export const PREDA_ID = `${PREDA_URL}#person`;
const DISCORD = 'https://discord.gg/vevefrance';
const ORGA = {
  '@type': 'NewsMediaOrganization', '@id': ORGA_ID, name: MARQUE, url: `${SITE}/`,
  sameAs: [DISCORD, 'https://www.facebook.com/VeVeFrance.FR', 'https://twitter.com/VeVe_France', 'https://instagram.com/VeVeFrance.FR',
    'https://tiktok.com/@vevefrance', 'https://www.pinterest.fr/VeVeFrance/', 'https://www.youtube.com/VeVeFrance'],
  logo: { '@type': 'ImageObject', '@id': `${SITE}/#logo`, url: LOGO.url, contentUrl: LOGO.url, caption: MARQUE,
    inLanguage: 'fr-FR', width: LOGO.width, height: LOGO.height },
  image: { '@id': `${SITE}/#logo` },
  founder: { '@id': PREDA_ID },
  publishingPrinciples: `${SITE}/charte-editoriale/`,
  contactPoint: { '@type': 'ContactPoint', contactType: 'rédaction', url: `${SITE}/contact/`, availableLanguage: 'fr' },
};
const PREDA = { '@type': 'Person', '@id': PREDA_ID, name: AUTEUR, url: PREDA_URL,
  jobTitle: 'Fondateur et rédacteur de VeVe France', worksFor: { '@id': ORGA_ID }, knowsLanguage: 'fr' };
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: MARQUE,
  publisher: { '@id': ORGA_ID }, inLanguage: 'fr-FR' };

// Page d'auteur /a-propos/preda/ (texte dans le Sheet) : le nom affiché devient
// « VeVePreda » (titre, titre SEO, partage, texte) ; l'adresse ne change pas.
// Ailleurs (ex. /a-propos/), seuls les liens « Preda » vers cette page changent.
// Sans effet si le Sheet dit déjà « VeVePreda ».
export function signerAuteur(p) {
  if (!p) return p;
  if (p.adresse !== '/a-propos/preda/') {
    if (typeof p.contenu_html !== 'string' || !p.contenu_html.includes('/a-propos/preda/')) return p;
    return { ...p, contenu_html: p.contenu_html.replace(/(<a [^>]*href="[^"]*\/a-propos\/preda\/"[^>]*>)\s*Preda\s*(<\/a>)/g, `$1${AUTEUR}$2`) };
  }
  const r = (v) => (typeof v === 'string' ? v.replace(/(?<![\w/-])Preda(?![\w-])/g, AUTEUR) : v);
  return { ...p, titre: r(p.titre), titre_seo: r(p.titre_seo), og_titre: r(p.og_titre), description: r(p.description),
    og_description: r(p.og_description), contenu_html: r(p.contenu_html) };
}

export function fil(etapes, url) {
  return { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: etapes.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nom,
      ...(e.href ? { item: e.href.startsWith('http') ? e.href : SITE + e.href } : {}) })) };
}

// Image des données structurées, comme Rank Math : l'image principale ; sinon
// l'image de partage (première image du site dans le texte) ; sinon la
// première image du texte, même hébergée ailleurs, en 200 × 200 (valeurs
// servies par Rank Math, mesurées le 28/11 sur les pages relues).
export function imageSchema(a) {
  if (a.image) return { src: a.image, width: a.image_largeur, height: a.image_hauteur };
  const [s, w, h] = String(a.image_partage || '').split('|');
  if (s) return { src: s, width: w, height: h };
  const m = String(a.contenu_html || '').match(/<img\b[^>]*?\bsrc="([^"]+)"/i);
  return m ? { src: m[1].replace(/&amp;/g, '&'), width: '200', height: '200' } : null;
}

// Schémas personnalisés repris de Rank Math : leurs renvois à l'ancien nœud
// « /#person » vont à l'organisation, ceux à « <article>#author » à Preda.
function perso(a, url) {
  try {
    if (!a.schema_json) return [];
    const t = String(a.schema_json).split(`${SITE}/#person`).join(ORGA_ID).split(`${url}#author`).join(PREDA_ID);
    return JSON.parse(t);
  } catch { return []; }
}

// Graphe d'une page simple (accueil, listes, pages)
export function graphePage({ url, nom, description, etapes, type = 'WebPage', image = null, article = null }) {
  const g = [ORGA, PREDA, WEBSITE];
  // Page d'auteur : ProfilePage dont l'objet principal est Preda (VeVePreda)
  if (url === PREDA_URL) type = 'ProfilePage';
  const page = { '@type': type, '@id': `${url}#webpage`, url, name: nom, isPartOf: { '@id': `${SITE}/#website` },
    inLanguage: 'fr-FR', ...(description ? { description } : {}) };
  if (image) {
    g.push({ '@type': 'ImageObject', '@id': urlImage(image.src), url: urlImage(image.src), width: String(image.width || ''), height: String(image.height || ''), inLanguage: 'fr-FR' });
    page.primaryImageOfPage = { '@id': urlImage(image.src) };
  }
  if (etapes) { g.push(fil(etapes, url)); page.breadcrumb = { '@id': `${url}#breadcrumb` }; }
  if (type === 'ProfilePage') { page.mainEntity = { '@id': PREDA_ID }; page.about = { '@id': PREDA_ID }; }
  g.push(page);
  // Comme Rank Math pour les pages : un nœud Article (pt_page_default_rich_snippet = article)
  if (article) g.push({ '@type': 'Article', '@id': `${url}#richSnippet`, headline: nom, ...(description ? { description } : {}),
    ...(article.publie ? { datePublished: article.publie } : {}), ...(article.modifie ? { dateModified: article.modifie } : {}),
    author: { '@id': ORGA_ID, name: MARQUE }, publisher: { '@id': ORGA_ID },
    ...(image ? { image: { '@id': urlImage(image.src) } } : {}), inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}#webpage` }, mainEntityOfPage: { '@id': `${url}#webpage` } });
  return { '@context': 'https://schema.org', '@graph': g };
}

// Graphe d'un article : comme Rank Math (BlogPosting par défaut ; les schémas
// personnalisés de l'article — NewsArticle, VideoObject… — repris tels quels)
export function grapheArticle(a, etapes) {
  const url = a.canonique || SITE + a.adresse;
  const is = imageSchema(a);
  const img = is ? urlImage(is.src) : null;
  const g = [ORGA, PREDA, WEBSITE];
  if (img) g.push({ '@type': 'ImageObject', '@id': img, url: img, width: String(is.width || ''),
    height: String(is.height || ''), ...(a.image ? { caption: a.image_alt || a.titre } : {}), inLanguage: 'fr-FR' });
  g.push({ '@type': 'WebPage', '@id': `${url}#webpage`, url, name: a.titre_seo, datePublished: a.date_publication,
    dateModified: a.date_modification, isPartOf: { '@id': `${SITE}/#website` },
    ...(img ? { primaryImageOfPage: { '@id': img } } : {}), breadcrumb: { '@id': `${url}#breadcrumb` }, inLanguage: 'fr-FR' });
  g.push(fil(etapes, url));
  const extra = perso(a, url);
  const news = extra.find((n) => [].concat(n['@type']).includes('NewsArticle'));
  const base = {
    headline: a.titre_seo, ...(a.description ? { description: a.description } : {}),
    datePublished: a.date_publication, dateModified: a.date_modification,
    author: { '@id': PREDA_ID, name: AUTEUR, url: PREDA_URL }, publisher: { '@id': ORGA_ID },
    ...(img ? { image: { '@id': img } } : {}), inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}#webpage` }, mainEntityOfPage: { '@id': `${url}#webpage` },
    // Lot 6 : article repris du blog VeVe (lien vers l'original)
    ...(a.source === 'traduction_auto' && a.lien_original ? { isBasedOn: a.lien_original } : {}),
  };
  if (news) g.push({ ...news, ...base, '@type': 'NewsArticle', '@id': `${url}#richSnippet` });
  else g.push({ '@type': 'BlogPosting', '@id': `${url}#richSnippet`, ...base,
    ...(a.categories.length ? { articleSection: a.categories.join(', ') } : {}) });
  for (const n of extra) if (n !== news) g.push(n);
  return { '@context': 'https://schema.org', '@graph': g };
}

// Le JSON va dans une balise <script> : on neutralise « </ »
// Image de partage comme Rank Math : l'image principale telle quelle ; pour
// une très grande image (« -scaled » ou plus de 2 048 px), sa taille 1024.
export function imageRankMath(img, srcset) {
  // (mesuré le 28/11 sur le rejeu : aussi toute image de plus de 2 048 px de large)
  if (!img || !(/-scaled\.[a-z]+$/i.test(img.src) || Number(img.width) > 2048)) return img;
  const t = String(srcset || '').split(',').map((x) => x.trim().split(' ')).find((x) => x[1] === '1024w');
  if (!t) return img;
  return { ...img, src: t[0], width: '1024', height: img.height && img.width ? String(Math.round(1024 * img.height / img.width)) : '' };
}
export const jsonLd = (o) => JSON.stringify(o).replace(/<\//g, '<\\/');
