# Le Mystique

**Jouer : https://mystiquehotel.pages.dev**

Conteur automatique en français pour Blood on the Clocktower. Projet non officiel.

- Table à plusieurs téléphones, et démo solo
- Test PC : de 5 à 15 joueurs dans un seul onglet, via `/?test=5`

## Le plan de la maison

| Dossier | Ce qu'on y trouve |
| --- | --- |
| `lib/engine` | Le moteur du jeu, un fichier par moment de la partie. Aucun affichage. |
| `lib/script.ts` | Les 72 rôles, leurs pouvoirs, les niveaux de difficulté. |
| `app/screens` | Un fichier par écran : accueil, salon, nuit, jour, fin, menu, Test PC. |
| `app/card` | La carte secrète et tout ce qui s'y fait : ascenseur, indices, choix, smileys. |
| `app/table` | La table : petite, grande, choix des places, flèches du vote. |
| `app/parts` | Les pièces communes : bougies, titres, aide, règles, musique… |
| `app/hooks` | Ce qui vit en arrière-plan : lien avec la table, bouton retour, narrateur, écran allumé. |
| `app/styles` | Les styles, un fichier par zone. |
| `app/api/game` | La porte d'entrée du serveur. Une partie est une ligne dans la base. |
| `relais` | L'adresse courte, qui transmet tout au vrai site. |
| `tests` | Les règles et la mise en page. `tests/telephones` : de vraies parties à plusieurs téléphones. |

Trajet d'un geste : l'écran appelle `send` (`app/hooks/useTable.ts`), le serveur passe le geste à `run` (`lib/engine/play.ts`), la partie avance, et `view` (`lib/engine/view.ts`) renvoie seulement ce que ce joueur a le droit de voir.

## Travailler dessus

- Node.js 22.13 ou plus. `npm ci`, puis `npm run dev`.
- `npm test` vérifie les types, les règles et la mise en page. À lancer avant chaque envoi.
- `sh tests/telephones/tout.sh http://localhost:5173/` joue de vraies parties dans un navigateur.
- `npm run format` remet le code en forme.
- Les rôles ont un numéro, mais le code les appelle par leur nom : `ROLE.masqueCornu`.

## À ne pas casser

- **Une partie en cours survit à une mise en ligne.** Dans `lib/engine/state.ts`, ajouter un champ est sans danger. En renommer un, ou changer le numéro d'un rôle, casse les parties ouvertes.
- **Rien ne trahit un pouvoir.** La nuit, tout le monde fait un choix, dans le même panneau (`app/card/NightPick.tsx`), en autant d'étapes, une question à la fois. Chacun valide quand il veut, et la nuit attend le dernier. Au réveil, « Passer au jour » s'allume pour tous en même temps (`lib/engine/masked.ts`).
- **Aucune phrase n'accorde un prénom.** L'appli ne sait pas qui est une femme ou un homme.
- **La trame.** Toutes les tailles suivent l'échelle décrite en haut de `app/styles/base.css`. `tests/trame.cjs` échoue si une valeur en sort.

## Quelques règles de l'appli

- Prénom : retenu sur chaque téléphone après avoir rejoint une table (`app/screens/Player.tsx`). La démo solo ne le change pas.
- Bruits de couloir : avant les nominations, chacun désigne son Démon en secret. Une phrase sort seulement si un nom a au moins deux voix d'avance (`rumor`).
- Discussion : des bougies conseillées (vivants moins deux), un signal à chaque personne prête, une minute pour revenir à partir de la moitié (`GATHER`).
- Plaidoirie : huit bougies, une par minute, purement indicatives (`PLEA`, `CANDLES`).
- Smileys : sous la carte, sans nom, 2 à 5 secondes de retard, révélés à la fin. Le jour, refermer sa carte en envoie toujours un, et il en part aussi de personne (`haunt` dans `lib/engine/play.ts`) : lire sa carte ne se distingue pas de plaisanter.
- Bilan de fin : `trace` garde chaque soupçon, `app/parts/Story.tsx` en tire les titres et le tableau. Rien n'est envoyé aux téléphones avant la fin.
- Gazette de l'hôtel, gardée de côté : `GAZETTE=false` dans `app/api/game/route.ts`. `true` la remet dans les nouvelles parties. Une histoire par ligne dans `gazette/*.txt` (Titre|Histoire|Question|Bonne réponse|Fausse|Fausse), puis `node scripts/gazette.cjs`.
- Logo : `node scripts/logo.cjs` régénère les icônes.

## Mise en ligne

Le site est sur Cloudflare Workers, branché sur ce dépôt : chaque envoi sur `main` le met à jour.

- Projet : `le-mystique` (doit rester identique à `name` dans `wrangler.jsonc`). Construction : `npm run build`. Déploiement : `npx wrangler deploy`.
- Base D1 liée sous le nom `DB`. La table se crée toute seule à la première partie.
- Adresse courte et gratuite : `mystiquehotel.pages.dev`, un projet Cloudflare Pages branché sur ce même dépôt. Il ne contient que le dossier `relais`. Réglages : dossier racine `relais`, dossier de sortie `public`, aucune commande de construction.
- Offre gratuite : 100 000 requêtes par jour, soit environ 5 h 30 de jeu à 10 téléphones.

Les textes et illustrations du jeu appartiennent à leurs ayants droit respectifs (The Pandemonium Institute). Les traductions françaises sont non officielles.

Musiques de `public/musique` générées avec Suno (offre gratuite, usage personnel et non commercial), sauf `mal.mp3`. La mélodie est originale.
