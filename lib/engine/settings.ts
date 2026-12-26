// Durées et signes partagés par le serveur et les écrans.
// Plaidoirie : une bougie par minute depuis la nomination, huit au plus. Rien ne se déclenche à la fin.
export const PLEA = 60000,
  CANDLES = 8

// Discussion : la moitié de la table est prête, une minute pour revenir s'asseoir.
export const GATHER = 60000

// Les moments où relire sa carte se remarque. La nuit et au réveil, tout le monde l'ouvre.
export const isDay = (phase: string) => ['Discussion', 'Nominations', 'Défense', 'Vote'].includes(phase)

// Smileys d'affilée, avant quelques secondes de pause.
export const BURST = 5
export const smileys = ['🤨', '🤥', '😱', '😂', '👏', '👻']
