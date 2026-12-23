# Le Mystique

**Jouer : https://mystiquehotel.pages.dev**

Conteur automatique en français pour Blood on the Clocktower. Projet non officiel.

- Table multijoueur et démo solo
- Simulation PC de 5 à 15 joueurs dans un onglet via `/?test=5`
- Node.js 22.13+ et npm. Installation avec `npm ci`, lancement avec `npm run dev`.
- Tests avec `npx tsx --test tests/*.cjs` (rôles, et trame graphique). Compilation avec `npm run build`.
- Nuit : tout le monde choisit en une seule fois (`early`, `plan` dans `lib/game.ts`), avec le même panneau (`app/NightPick.tsx`) et un bouton « Valider » allumé pour tous en même temps (`together`).
- Bruits de couloir : avant les nominations, chacun désigne son Démon en secret. Une phrase sort seulement si un nom a au moins deux voix d'avance (`rumor`).
- Bilan de fin : `trace` (`lib/game.ts`) garde chaque soupçon, `app/Story.tsx` en tire les titres et le tableau. Rien n'est envoyé aux téléphones avant la fin.
- Discussion : bougies conseillées (vivants moins deux), signal à chaque personne prête (`app/Gather.tsx`, `lib/bell.ts`), une minute à partir de la moitié (`GATHER` dans `lib/game.ts`). L'écran reste allumé pendant la partie (`app/useLit.ts`).
- Plaidoirie : huit bougies, une par minute (`app/Candle.tsx`, `PLEA` et `CANDLES` dans `lib/game.ts`), purement indicative.
- Smileys : `app/Smileys.tsx`, sous la carte, à tout moment, sans nom, 2 à 5 secondes de retard, révélés à la fin.
- Gazette de l'hôtel (gardée de côté, `GAZETTE=false` dans `app/api/game/route.ts` ; `true` la remet dans les nouvelles parties) : une histoire par ligne dans `gazette/*.txt` (Titre|Histoire|Question|Bonne réponse|Fausse|Fausse), puis `node scripts/gazette.cjs`. `tests/gazette.cjs` vérifie la longueur et l'absence de mots du jeu.
- Nuit masquée (`masked`) : chaque joueur fait un choix et lit une page, pour que ni le temps ni les gestes ne trahissent un pouvoir. Le test PC garde l'ancienne nuit, plus rapide.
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
