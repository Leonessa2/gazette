#!/usr/bin/env bash
# Dépôt : Leonessa2/gazette — fichier : outils/page_attente.sh (28/11/2026)
# Lancé par : .github/workflows/construire.yml quand « contenu = attente ».
# Construit un site MINUSCULE (une page d'attente, 404 et 500, en noindex),
# sans aucun article : il sert à essayer la chaîne d'envoi vers l'essai
# (clé, rsync, bascule, vérification) avant que le Sheet existe.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
page() {
  cat > "dist/$1" <<HTML
<!doctype html><html lang="fr-FR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>$2 - VeVe France (essai)</title></head>
<body style="background:#0A0B0F;color:#F3F4F7;font:16px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0"><main style="text-align:center;padding:24px"><h1>$2</h1><p>$3</p></main></body></html>
HTML
}
page index.html "VeVe France — essai" "Essai de la chaîne d'envoi de gazette. Le nouveau site arrive ici bientôt."
page 404.html "Page introuvable" "Essai : cette page n'existe pas."
page 500.html "Erreur du serveur" "Essai : erreur du serveur."
echo "Page d'attente construite : $(find dist -type f | wc -l) fichiers."
