// Dépôt : Leonessa2/gazette — fichier : outils/css_par_page.mjs (01/12/2026)
//
// Vitesse sur téléphone (SEO-EXIGENCES B, lot vitesse-2). Après `astro build`,
// la feuille de style commune (170 Ko, ~38 Ko compressés) bloque l'affichage
// de chaque page alors qu'un type de page n'en utilise qu'une partie. Pour
// chaque type de page (<body data-page="…"> : article, articles, accueil,
// page…), ce script garde seulement les règles utilisées par AU MOINS UNE page
// de ce type (PurgeCSS, sur toutes les pages construites + veve-france.js, dont
// les classes ajoutées en JavaScript sont écrites en clair), écrit
// /_astro/vf-<type>.<empreinte>.css et remplace le lien dans ces pages.
// Les @font-face, variables et animations sont toutes gardées, ainsi que
// toute règle sans classe, identifiant ni attribut (ex. « :focus-visible »,
// le contour de focus au clavier), remise en tête si PurgeCSS l'a retirée.
// Jamais bloquant : la moindre erreur avant l'écriture laisse dist/ intact
// (les pages gardent la feuille commune, qui reste servie).
// Usage : node outils/css_par_page.mjs dist
import { PurgeCSS } from 'purgecss';
import postcss from 'postcss';
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const dist = process.argv[2] || 'dist';
try {
  const pages = [];
  (function lire(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) lire(p); else if (n.endsWith('.html')) pages.push(p); } })(dist);
  // La feuille commune : celle que lient les pages (une seule attendue)
  const liens = new Map();
  const groupes = {};
  for (const p of pages) {
    const h = readFileSync(p, 'utf8');
    const l = [...h.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g)].map((m) => m[1]);
    if (l.length !== 1) continue; // page atypique : on n'y touche pas
    liens.set(p, l[0]);
    const g = (h.match(/<body data-page="([a-z0-9-]+)"/) || [])[1];
    if (g) (groupes[g] ||= []).push(p);
  }
  const communes = new Set(liens.values());
  if (communes.size !== 1) throw new Error(`feuilles communes inattendues : ${[...communes].join(', ')}`);
  const commune = [...communes][0];
  const fichier = join(dist, commune);
  const js = ['veve-france.js'].map((n) => join(dist, n)).filter(existsSync);
  // Règles générales (balises, pseudo-classes, *) : toujours gardées
  const orig = postcss.parse(readFileSync(fichier, 'utf8'));
  const cle = (n) => (n.parent && n.parent.type === 'atrule' ? `@${n.parent.name} ${n.parent.params}|` : '') + n.selector;
  const generales = [];
  orig.walkRules((n) => {
    if (n.parent.type === 'atrule' && /keyframes/.test(n.parent.name)) return;
    if (n.parent.type !== 'root' && n.parent.type !== 'atrule') return;
    if (!/[.#[]/.test(n.selector)) generales.push(n);
  });
  const remettre = (css) => {
    const res = postcss.parse(css); const vus = new Set(); res.walkRules((n) => vus.add(cle(n)));
    const manq = generales.filter((n) => !vus.has(cle(n)));
    if (!manq.length) return css;
    const tete = manq.map((n) => (n.parent.type === 'atrule' ? `@${n.parent.name} ${n.parent.params}{${n.toString()}}` : n.toString())).join('\n');
    return tete + '\n' + css;
  };
  const sorties = [];
  for (const [g, liste] of Object.entries(groupes)) {
    const [r] = await new PurgeCSS().purge({
      content: [...liste, ...js], css: [fichier],
      fontFace: false, keyframes: false, variables: false,
      // états posés par le navigateur ou par JavaScript dans des pages d'autres types
      safelist: { standard: ['on', 'open', 'show', 'seen', 'rv', 'glisse', 'scrolled', 'searching', 'lbopen', 'passe'], greedy: [/^is-/] },
    });
    if (!r || !r.css || r.css.length < 1000) throw new Error(`résultat vide pour ${g}`);
    r.css = remettre(r.css);
    const emp = createHash('sha256').update(r.css).digest('hex').slice(0, 10);
    sorties.push({ g, liste, nom: `/_astro/vf-${g}.${emp}.css`, css: r.css });
  }
  // Écriture : d'abord les feuilles, puis les liens des pages
  for (const s of sorties) writeFileSync(join(dist, s.nom), s.css);
  let n = 0;
  for (const s of sorties) for (const p of s.liste) {
    const h = readFileSync(p, 'utf8');
    const h2 = h.replace(`<link rel="stylesheet" href="${commune}">`, `<link rel="stylesheet" href="${s.nom}">`);
    if (h2 !== h) { writeFileSync(p, h2); n++; }
  }
  const avant = readFileSync(fichier).length;
  console.log(`Feuille commune ${commune} : ${avant} octets ; ${n} pages relinkées`);
  for (const s of sorties) console.log(`  ${s.g} : ${s.liste.length} pages, ${s.css.length} octets (${s.nom})`);
} catch (e) {
  console.log(`::warning::css_par_page : rien changé (${e.message})`);
}
