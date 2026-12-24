// Dépôt : Leonessa2/gazette — fichier : src/lib/nettoyage.mjs (24/12/2026)
//
// Restes de l'ancien WordPress retirés à la construction (le Sheet ne change pas) :
//  1. l'image principale répétée en tête du texte, juste sous la même image ;
//  2. le titre de l'article répété au début du texte ;
//  3. les autres <h1> du texte, qui deviennent des <h2> : un seul H1 par page
//     (SEO-EXIGENCES D bis 10) ;
//  4. l'avertissement « Cet article est un éditorial rédigé par VeVe… » : gardé
//     en entier, mais à la fin de l'article et non avant la première phrase ;
//  5. les descriptions Google et résumés de cartes qui ne disent que cet
//     avertissement ou « Infos à retenir » : remplacés par le début du texte.
// L'adresse, les dates et le reste du texte ne changent pas.
const texte = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&rsquo;|&#8217;|&#39;/g, '’')
  .replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&quot;/g, '"').replace(/&hellip;/g, '…').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const mots = (t) => new Set(texte(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((m) => m.length > 1));
// Part des mots en commun (0 à 1), rapportée au plus long des deux titres.
export function proche(a, b) {
  const x = mots(a), y = mots(b);
  if (!x.size || !y.size) return 0;
  let n = 0;
  for (const m of x) if (y.has(m)) n++;
  return n / Math.max(x.size, y.size);
}
// Nom de fichier d'une image sans la taille ajoutée par WordPress (-1024x576, -scaled).
const fichier = (u) => { let p = String(u || '').split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, ''); try { p = decodeURIComponent(p); } catch { /* déjà en clair */ } return p.replace(/(-scaled)?(-\d+x\d+)?(\.[a-z0-9]+)$/i, '$3'); };

const AVIS = /^(?:cet article est un éditorial rédigé par veve|cet article a été créé par veve et n’est ni affilié)/i;
const INUTILE = /^(?:cet article est un éditorial|💡\s*infos? à retenir|tout ce que vous lisez ici)/i;

const IMAGE_PERDUE = /\/wp-content\/uploads\/(?:2022\/06\/miou-|2024\/09\/Gary-Baseman--Ahwroo)/;
const mailEnClair = (x) => { const o = x.match(/../g).map((v) => parseInt(v, 16)); return o.slice(1).map((v) => String.fromCharCode(v ^ o[0])).join('').replace(/[^\w.@+-]/g, ''); };

export function nettoyerHtml(html, { titre, image } = {}) {
  // 0. restes cassés de l'ancien site (24/12/2026) : image sans adresse ou perdue
  // avant la reprise, bouton « Partager » d'une lettre (%%share_url%%), adresse
  // mail masquée par Cloudflare (remise en clair, elle n'est jamais dans ce dépôt).
  let h = String(html || '')
    .replace(/<(p|figure)\b[^>]*>\s*<img\b[^>]*>\s*<\/\1>|<img\b[^>]*>/gi, (t) => (IMAGE_PERDUE.test(t) || !/\ssrc="[^"\s]/.test(t) ? '' : t))
    .replace(/<p\b[^>]*>\s*<a\b[^>]*href="%%[^"]*%%"[^>]*>[^<]*<\/a>\s*<\/p>/gi, '')
    .replace(/<a\b[^>]*data-cfemail="([0-9a-f]{4,})"[^>]*>[\s\S]*?<\/a>/gi, (t, x) => mailEnClair(x));
  // 1. image principale répétée : seulement tout en haut, seulement la même
  if (image) {
    const m = h.match(/^\s*(?:<p>\s*)?(?:<figure\b[^>]*>[\s\S]*?<\/figure>|<img\b[^>]*>)(?:\s*<\/p>)?/i);
    const imgs = m ? m[0].match(/<img\b[^>]*>/gi) || [] : [];
    const src = imgs.length === 1 ? (imgs[0].match(/\ssrc="([^"]+)"/i) || [])[1] : '';
    if (src && fichier(src.replace(/&amp;/g, '&')) === fichier(image) && !/<figcaption[^>]*>\s*[^<\s]/i.test(m[0])) h = h.slice(m[0].length);
  }
  // 4. avertissement en tête : à la fin
  let avis = '';
  h = h.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>/i, (p, pos) => {
    if (!AVIS.test(texte(p)) || texte(h.slice(0, pos)).length > 200) return p;
    avis = p; return '';
  });
  // 2. titre répété avant la première vraie phrase
  h = h.replace(/<(h1|h2)\b[^>]*>([\s\S]*?)<\/\1>/i, (t, b, dedans, pos) => (texte(h.slice(0, pos)).length < 5 && proche(dedans, titre) >= 0.6 ? '' : t));
  // 3. un seul H1 par page (vide : retiré)
  h = h.replace(/<h1(\b[^>]*)>([\s\S]*?)<\/h1>/gi, (t, at, dedans) => (texte(dedans) || /<img/i.test(dedans) ? `<h2${at}>${dedans}</h2>` : ''));
  return avis ? `${h.trimEnd()}\n${avis}` : h;
}

// Début du texte, en phrases entières si possible, 155 caractères au plus.
export function debutDuTexte(html, titre) {
  const blocs = [...String(html || '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => texte(m[2]).replace(/ ([.,])/g, '$1'))
    .filter((t) => t.length >= 40 && /[.!?…»)]$/.test(t) && !INUTILE.test(t) && !/^(par l’équipe|optimisez vos|cette édition propose)/i.test(t) && proche(t, titre) < 0.8);
  const t = blocs.slice(0, 3).join(' ');
  if (t.length <= 155) return t;
  const phrases = t.slice(0, 156).match(/^[\s\S]*[.!?…](?=\s)/);
  if (phrases && phrases[0].length >= 80) return phrases[0].trim();
  return `${t.slice(0, 153).replace(/[\s,;:–—-]+\S*$/, '')}…`;
}

// Fiches de comics (« Infos à retenir », « Le Drop ») : description faite avec
// leurs propres données, parce que leur phrase d'accroche est parfois coupée.
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function descriptionFiche(html, titre) {
  const l = {};
  for (const m of String(html || '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
    const [, k, v] = texte(m[1]).match(/^\P{L}*([^:]{3,40}?) ?: ?(.+)$/u) || [];
    if (k && !(k in l)) l[k] = v;
  }
  const d = String(l['Date du Drop'] || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const n = Number(String(l['Total des éditions'] || '').replace(/\D/g, ''));
  const prix = String(l.Prix || '').match(/^[\d.,]+ gems$/i);
  if (!d || !n || !MOIS[d[2] - 1]) return '';
  const jour = `${Number(d[1]) === 1 ? '1er' : Number(d[1])} ${MOIS[d[2] - 1]} ${d[3]}`;
  return `${texte(titre)} sur VeVe : drop du ${jour}, ${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} exemplaires${prix ? ` à ${prix[0].toLowerCase()}` : ''}, raretés des couvertures, auteurs et personnages.`;
}

export function nettoyer(r) {
  if (!r.contenu_html || r.type !== 'article') return r;
  const contenu_html = nettoyerHtml(r.contenu_html, { titre: r.titre, image: r.image });
  const s = { ...r, contenu_html };
  for (const c of ['description', 'og_description', 'extrait']) {
    if (s[c] && INUTILE.test(texte(s[c]))) { const d = descriptionFiche(contenu_html, r.titre) || debutDuTexte(contenu_html, r.titre); if (d.length >= 60) s[c] = d; }
  }
  return s;
}
