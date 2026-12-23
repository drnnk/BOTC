// « Je me suis trompé » : tant que tout le monde n'a pas choisi, la nuit n'est pas jouée et chacun peut refaire son choix, pouvoir ou non.
import type {Game, Player} from './state'
import {scene, settled} from './masked'
import {waiting} from './night-full'

export const canUndo = (g: Game, x: Player) =>
  g.masked && g.phase === 'Nuit' && !g.late && x.rode === g.turn && !settled(g) && (!g.ext || waiting(g))

export function takeBack(g: Game, x: Player) {
  if (g.ext) delete g.ext.plan![g.players.indexOf(x)]
  else x.targets = []
  x.rode = 0
  // Déjà prêt une fois : les autres n'attendent pas.
  x.armed = scene(g)
  x.pass = false
  // Le bilan de fin oublie aussi ce soupçon.
  x.path = (x.path || []).filter(s => s.t !== g.turn || s.k !== 'n')
  if (x.tally) [x.hunches, x.hits] = x.tally
  x.tally = null
}
