#!/bin/sh
# Joue de vraies parties dans un navigateur, avec plusieurs téléphones à la fois.
# Il faut Chrome, Python et « pip install playwright ».
# usage : sh tests/telephones/tout.sh http://localhost:5173/    (ou l'adresse du vrai site)
# Les captures d'écran arrivent dans /tmp/mystique.
cd "$(dirname "$0")" || exit 1
rate=0
for essai in solo prenom musique role bots nuit smileys discussion plaidoirie retour tiroir test-pc film; do
  sortie=$(python3 "$essai.py" "$1" 2>&1) || rate=1
  echo "$sortie" | grep -q '^KO' && rate=1
  echo "== $essai : $(echo "$sortie" | tail -n 1)"
  echo "$sortie" | grep '^KO'
done
exit $rate
