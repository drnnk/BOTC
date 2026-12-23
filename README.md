# Le Mystique

**Jouer : https://mystiquehotel.pages.dev**

Conteur automatique en français pour Blood on the Clocktower. Projet non officiel.

- Table multijoueur et démo solo
- Simulation PC de 5 à 15 joueurs dans un onglet via `/?test=5`
- Node.js 22.13+ et npm. Installation avec `npm ci`, lancement avec `npm run dev`.
- Tests avec `npx tsx --test tests/*.cjs` (rôles, et trame graphique). Compilation avec `npm run build`.
- Mise en page : toutes les tailles suivent la trame décrite en haut de `app/palace.css`. `tests/trame.cjs` échoue si une valeur en sort.
- Logo : `node scripts/logo.cjs` régénère `public/favicon.svg` et les icônes de téléphone.

## Mise en ligne

Le site s'héberge sur Cloudflare Workers, branché sur ce dépôt : chaque envoi sur la branche de production le met à jour, que le code vienne de Claude, de ChatGPT ou d'une personne.

- Nom du projet : `le-mystique` (doit rester identique à `name` dans `wrangler.jsonc`)
- Construction : `npm run build`. Déploiement : `npx wrangler deploy`.
- Base D1 liée sous le nom `DB`. La table se crée toute seule à la première partie.
- Adresse courte et gratuite : `mystiquehotel.pages.dev`, un projet Cloudflare Pages branché sur ce même dépôt. Il ne contient que le dossier `relais`, qui transmet tout au Worker `le-mystique`. Réglages : dossier racine `relais`, dossier de sortie `public`, aucune commande de construction.
- Offre gratuite : 100 000 requêtes par jour, soit environ 5 h 30 de jeu à 10 téléphones.

L'ancien hébergement ChatGPT reste compatible : si `.openai/hosting.json` est présent, ses réglages remplacent ceux de `wrangler.jsonc`.

Les textes et illustrations du jeu appartiennent à leurs ayants droit respectifs (The Pandemonium Institute). Les traductions françaises sont non officielles.

Musiques de `public/musique` générées avec Suno (offre gratuite, usage personnel et non commercial), sauf `mal.mp3`. La mélodie est originale.
