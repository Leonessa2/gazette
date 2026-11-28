// Dépôt : Leonessa2/gazette — fichier : outils/controle_seo.mjs (28/11/2026)
// Contrôle du site construit (SEO-EXIGENCES A et D bis) : fait échouer la
// construction au premier défaut grave. Usage : node outils/controle_seo.mjs dist
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.argv[2] || 'dist';
const pages = [];
(function parcourir(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (n === 'index.html') pages.push(p);
  }
})(DIST);

const defauts = [];
const un = (h, re) => (h.match(re) || [])[1];
const ESSAI = process.env.CIBLE === 'essai';
let articles = 0;
let h1Texte = 0;
const noindex = [];
for (const f of pages) {
  const h = readFileSync(f, 'utf-8');
  const chemin = f.slice(DIST.length).replace(/index\.html$/, '') || '/';
  const d = (m) => defauts.push(`${chemin} : ${m}`);
  const titres = h.match(/<title>/g) || [];
  if (titres.length !== 1) d(`${titres.length} balises <title>`);
  if (!/<html lang="fr-FR"/.test(h)) d('lang différent de fr-FR');
  const can = un(h, /<link rel="canonical" href="([^"]+)"/);
  const rob = un(h, /<meta name="robots" content="([^"]+)"/) || '';
  // Page en noindex voulue (étiquettes, comme Rank Math) : ni canonique ni max-image-preview
  const sansIndex = /noindex/.test(ESSAI ? (un(h, /<meta name="robots-prod" content="([^"]+)"/) || '') : rob);
  if (!sansIndex && (!can || !/^https:\/\/vevefrance\.fr\//.test(can))) d(`canonique absente ou hors https://vevefrance.fr/ (${can})`);
  if (sansIndex && can) d('canonique sur une page en noindex');
  if (ESSAI) {
    // Essai : tout en noindex (A.10), la valeur de production gardée à côté
    if (rob !== 'noindex, nofollow') d("essai : page sans noindex");
    const prod = un(h, /<meta name="robots-prod" content="([^"]+)"/) || '';
    if (!sansIndex && !/max-image-preview:large/.test(prod)) d('robots de production sans max-image-preview:large');
  } else {
    // Production : aucune trace de l'essai (contrôle anti-noindex, A.10)
    if (/name="robots-prod"|content="noindex, nofollow"/.test(h)) d("réglage de l'ESSAI présent sur une page de production");
    if (!sansIndex && !/max-image-preview:large/.test(rob)) d('robots sans max-image-preview:large');
    if (/\[à compléter/.test(h)) d('brouillon « [à compléter …] » encore présent');
  }
  // Une seule H1 de page. Les H1 écrits DANS le texte d'un ancien article sont
  // gardés tels quels (parité A.2 : mêmes titres que ce que Google voit) ; la
  // règle « une seule H1 » des nouveaux articles (D bis 10) vaut au lot 6.
  const horsTexte = h.replace(/<div class="post-body">[\s\S]*?<\/article>/, '');
  const h1 = (horsTexte.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) d(`${h1} titres H1 hors du texte`);
  if (horsTexte.length !== h.length && /<h1[\s>]/.test(h.slice(h.indexOf('<div class="post-body">')))) h1Texte++;
  if (!/<meta property="og:locale" content="fr_FR"/.test(h)) d('og:locale absent');
  if (!/<meta name="twitter:card" content="summary_large_image"/.test(h)) d('twitter:card absent');
  for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(m[1]); } catch { d('données structurées illisibles'); }
  }
  if (/href="(?:https:\/\/vevefrance\.fr)?\/[^"]*\?(?:cat|q|s|p)=/.test(h)) d('lien vers une adresse à paramètre');
  if (/^\/blog\/[^/]+\/$/.test(chemin) && chemin !== '/blog/page/') {
    articles++;
    if (!ESSAI && /noindex/.test(rob)) noindex.push(chemin); // permis seulement si Rank Math l'avait (valeur du Sheet) : listé
    if (!/"BreadcrumbList"/.test(h)) d('BreadcrumbList absent');
    if (!/"(BlogPosting|NewsArticle)"/.test(h)) d('BlogPosting / NewsArticle absent');
    if (!/class="crumbs"/.test(h)) d("fil d'Ariane visible absent");
  }
}
console.log(`${pages.length} pages contrôlées, dont ${articles} articles ; articles avec des H1 dans leur texte (repris tels quels) : ${h1Texte} ; articles en noindex (repris de Rank Math) : ${noindex.length}${noindex.length ? ' — ' + noindex.slice(0, 5).join(', ') : ''}.`);
// Un site vide (Sheet illisible, mauvais dossier) n'est jamais « sans défaut »
if (articles < 1000) defauts.push(`seulement ${articles} articles construits (au moins 1 000 attendus)`);
if (defauts.length) {
  console.log(defauts.slice(0, 50).join('\n'));
  console.log(`::error title=Contrôle SEO::${defauts.length} défaut(s)`);
  process.exit(1);
}
console.log('Aucun défaut.');
