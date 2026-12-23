#!/bin/sh
# Prouve qu'un rangement du code n'a rien changé au jeu, en comparant à une version plus ancienne.
# usage : sh tests/avant-apres/comparer.sh <commit d'avant>
# Il faut Chrome. Compter une demi-heure sur un petit ordinateur.
set -e
cd "$(dirname "$0")/../.."
ici=$(pwd)
export AVANT=/tmp/mystique/avant NO_PROXY=localhost
rm -rf "$AVANT" && mkdir -p "$AVANT"
git archive "$1" | tar -xf - -C "$AVANT"
[ -d node_modules/playwright-core ] || npm install --no-save playwright-core

echo '== Des milliers de parties rejouées avec le même hasard'
for d in "$AVANT" "$ici"; do npx tsx tests/avant-apres/parties.mts "$d" 0 1 6 > "/tmp/mystique/parties-$(basename "$d").txt" 2>/dev/null; done
cmp "/tmp/mystique/parties-avant.txt" "/tmp/mystique/parties-$(basename "$ici").txt" && echo 'identiques'

echo '== Tous les écrans, élément par élément'
npx tsx tests/avant-apres/situations.mts
(cd "$AVANT" && npm ci && npm run build) > /tmp/mystique/construction.log 2>&1
npm run build >> /tmp/mystique/construction.log 2>&1
(cd "$AVANT" && npx wrangler dev --config dist/server/wrangler.json --local --port 5181 --inspector-port 0) > /tmp/mystique/5181.log 2>&1 & un=$!
npx wrangler dev --config dist/server/wrangler.json --local --port 5182 --inspector-port 0 > /tmp/mystique/5182.log 2>&1 & deux=$!
trap 'kill $un $deux 2>/dev/null' EXIT
sleep 15
npx tsx tests/avant-apres/ecrans.mts http://localhost:5181 http://localhost:5182
