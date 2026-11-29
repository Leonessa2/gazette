// Dépôt : Leonessa2/gazette — fichier : src/lib/seo.mjs (28/11/2026)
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

const ORGA = {
  '@type': ['Person', 'Organization'], '@id': `${SITE}/#person`, name: MARQUE,
  sameAs: ['https://www.facebook.com/VeVeFrance.FR', 'https://twitter.com/VeVe_France', 'https://instagram.com/VeVeFrance.FR',
    'https://tiktok.com/@vevefrance', 'https://www.pinterest.fr/VeVeFrance/', 'https://www.youtube.com/VeVeFrance'],
  logo: { '@type': 'ImageObject', '@id': `${SITE}/#logo`, url: LOGO.url, contentUrl: LOGO.url, caption: MARQUE,
    inLanguage: 'fr-FR', width: LOGO.width, height: LOGO.height },
  image: { '@id': `${SITE}/#logo` },
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: MARQUE,
  publisher: { '@id': `${SITE}/#person` }, inLanguage: 'fr-FR' };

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

function perso(a) {
  try { return a.schema_json ? JSON.parse(a.schema_json) : []; } catch { return []; }
}

// Graphe d'une page simple (accueil, listes, pages)
export function graphePage({ url, nom, description, etapes, type = 'WebPage', image = null, article = null }) {
  const g = [ORGA, WEBSITE];
  const page = { '@type': type, '@id': `${url}#webpage`, url, name: nom, isPartOf: { '@id': `${SITE}/#website` },
    inLanguage: 'fr-FR', ...(description ? { description } : {}) };
  if (image) {
    g.push({ '@type': 'ImageObject', '@id': urlImage(image.src), url: urlImage(image.src), width: String(image.width || ''), height: String(image.height || ''), inLanguage: 'fr-FR' });
    page.primaryImageOfPage = { '@id': urlImage(image.src) };
  }
  if (etapes) { g.push(fil(etapes, url)); page.breadcrumb = { '@id': `${url}#breadcrumb` }; }
  g.push(page);
  // Comme Rank Math pour les pages : un nœud Article (pt_page_default_rich_snippet = article)
  if (article) g.push({ '@type': 'Article', '@id': `${url}#richSnippet`, headline: nom, ...(description ? { description } : {}),
    ...(article.publie ? { datePublished: article.publie } : {}), ...(article.modifie ? { dateModified: article.modifie } : {}),
    author: { '@id': `${SITE}/#person`, name: MARQUE }, publisher: { '@id': `${SITE}/#person` },
    ...(image ? { image: { '@id': urlImage(image.src) } } : {}), inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}#webpage` }, mainEntityOfPage: { '@id': `${url}#webpage` } });
  return { '@context': 'https://schema.org', '@graph': g };
}

// Graphe d'un article : comme Rank Math (BlogPosting par défaut ; les schémas
// personnalisés de l'article — NewsArticle, VideoObject… — repris tels quels)
export function grapheArticle(a, etapes, auteurUrl) {
  const url = a.canonique || SITE + a.adresse;
  const is = imageSchema(a);
  const img = is ? urlImage(is.src) : null;
  const g = [ORGA, WEBSITE];
  if (img) g.push({ '@type': 'ImageObject', '@id': img, url: img, width: String(is.width || ''),
    height: String(is.height || ''), ...(a.image ? { caption: a.image_alt || a.titre } : {}), inLanguage: 'fr-FR' });
  g.push({ '@type': 'WebPage', '@id': `${url}#webpage`, url, name: a.titre_seo, datePublished: a.date_publication,
    dateModified: a.date_modification, isPartOf: { '@id': `${SITE}/#website` },
    ...(img ? { primaryImageOfPage: { '@id': img } } : {}), breadcrumb: { '@id': `${url}#breadcrumb` }, inLanguage: 'fr-FR' });
  g.push(fil(etapes, url));
  const auteur = { '@type': 'Person', '@id': `${url}#author`, name: a.auteur || MARQUE, url: auteurUrl };
  g.push(auteur);
  const extra = perso(a);
  const news = extra.find((n) => [].concat(n['@type']).includes('NewsArticle'));
  const base = {
    headline: a.titre_seo, ...(a.description ? { description: a.description } : {}),
    datePublished: a.date_publication, dateModified: a.date_modification,
    author: { '@id': `${url}#author`, name: auteur.name }, publisher: { '@id': `${SITE}/#person` },
    ...(img ? { image: { '@id': img } } : {}), inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}#webpage` }, mainEntityOfPage: { '@id': `${url}#webpage` },
    // Lot 6 : traduction automatique d'un article du blog VeVe
    ...(a.source === 'traduction_auto' && a.lien_original ? { isBasedOn: a.lien_original, translationOfWork: { '@type': 'BlogPosting', url: a.lien_original, inLanguage: 'en' } } : {}),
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
