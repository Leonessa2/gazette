# gazette — le code de vevefrance.fr

Dépôt **public** : il ne contient **que le code**. Le texte des articles vit
dans un **Google Sheet privé** (décision de Preda, 28/11/2026) et n'est lu
qu'au moment de construire ; il n'est jamais déposé ici, ni joint à une
exécution d'Actions (SEO-EXIGENCES.md, partie E).

- Site statique Astro, visuel de la maquette « VeVe France V13 ».
- Moteur commun `Leonessa2/charpente` (version figée par `moteur.txt`) :
  vevefrance.fr en prend la lecture du Sheet (`moteur/editorial/lire_sheet.py`)
  et, au lot 3, l'envoi au VPS. Ses gabarits ne servent pas : les titres,
  descriptions et canoniques Rank Math sont repris à l'identique.
- Construire : onglet Actions > « Construire vevefrance » (fichier
  `.github/workflows/construire.yml`). Rien n'est mis en ligne.
- Sur une machine de travail, sans le Sheet :
  `python3 outils/essai_local.py <dossier du fichier d'import>` puis
  `npm run build` et `npm run test:seo`.

Onglets du Sheet : `Articles` (une ligne par article ou page, clé `adresse`)
et `Rubriques` (catégories et étiquettes, clé `type` + `slug`).
