# BOTC

Conteur automatique en français pour Blood on the Clocktower. Projet non officiel.

- Table multijoueur et démo solo
- Simulation PC de 5 à 15 joueurs dans un onglet via `/?test=5`
- Node.js 22.13+ et npm. Installation avec `npm ci`, lancement avec `npm run dev`.
- Tests avec `npx tsx --test tests/roles.cjs`. Compilation avec `npm run build`.
- Le multijoueur nécessite une base Cloudflare D1 liée sous le nom DB et les migrations du dossier drizzle. Aucune base de production fournie.

Les textes et illustrations du jeu appartiennent à leurs ayants droit respectifs (The Pandemonium Institute). Les traductions françaises sont non officielles.

Musiques de `public/musique` générées avec Suno (offre gratuite, usage personnel et non commercial), sauf `mal.mp3`. La mélodie est originale.
