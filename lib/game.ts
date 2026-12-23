// Le moteur du jeu, vu de l’extérieur. Le détail est dans lib/engine, un fichier par moment de la partie.
export {game} from './engine/state'
export type {Game} from './engine/state'
export {run} from './engine/play'
export {PLEA, CANDLES, GATHER, smileys} from './engine/settings'
export {testTable, localViews, localMove} from './engine/lab'
export type {View} from './engine/view'
