// Chaque mise en ligne porte son numéro, le même dans l'appli et sur le serveur. S'ils diffèrent, le téléphone affiche une version dépassée.
declare const __BUILD__: string | undefined
export const build = typeof __BUILD__ === 'undefined' ? '' : __BUILD__
