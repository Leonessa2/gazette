// Dépôt : Leonessa2/gazette — fichier : src/lib/csv.mjs (29/11/2026)
// Lecture d'un CSV (guillemets, virgules et retours à la ligne dans un champ).
export function lireCsv(texte) {
  const lignes = []; let ligne = []; let champ = ''; let q = false;
  const t = String(texte || '').replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { champ += '"'; i++; } else q = false; }
      else champ += c;
    } else if (c === '"') q = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      ligne.push(champ); champ = '';
      if (ligne.some((x) => x !== '')) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  ligne.push(champ); if (ligne.some((x) => x !== '')) lignes.push(ligne);
  if (!lignes.length) return [];
  const [tete, ...reste] = lignes;
  return reste.map((l) => Object.fromEntries(tete.map((k, i) => [k.trim(), (l[i] ?? '').trim()])));
}
