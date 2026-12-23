// Nuit masquée : tout le monde fait les mêmes gestes au même moment, pour que rien ne trahisse un pouvoir.
import {ROLE, available} from '../script'
import type {Game, Player} from './state'

// Nuit masquée : chacun fait un choix, pouvoir ou non. Avec la gazette (paper), chacun lit aussi une page. Rien ne distingue celui qui agit, et le jour attend tout le monde.
export const scene = (g: Game) => (['Nuit', 'Dernier regard'].includes(g.phase) ? 'Nuit' : g.phase) + g.turn

export const aboard = (g: Game, x: Player) => x.bot || (x.rode === g.turn && (!g.paper || x.paged === scene(g)))

// Mêmes gestes, même moment : « Valider » (la nuit) et « Passer au jour » (au réveil) s'allument pour tous en même temps,
// quand chacun est prêt et après une durée minimale. Une réponse rapide ou lente ne dit plus rien.
export const armed = (g: Game, x: Player) =>
  x.bot || x.armed === scene(g) || (x.rode === g.turn && g.phase === 'Nuit') || (x.pass && g.phase === 'Réveil')

export const together = (g: Game) =>
  g.demo || (g.players.every(x => armed(g, x)) && (g.lab || Date.now() >= (g.began || 0) + (g.phase === 'Réveil' ? 6000 : 10000)))

// Une question en plus pour tous dès qu'un rôle de la table peut avoir à nommer un personnage.
export const naming = (g: Game) =>
  available(g.mask).some(id =>
    [ROLE.parieurDesLimbes, ROLE.scelleurDeNoms, ROLE.voleurDeDons, ROLE.souffleurDeMensonges, ROLE.faconneurDeVisages].includes(id)
  )

export const slots = (g: Game) => (available(g.mask).includes(ROLE.puitsDesTroisSoifs) ? 3 : 2)

export const settled = (g: Game) => !g.masked || g.players.every(x => aboard(g, x))
