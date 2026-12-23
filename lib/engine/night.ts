// Début de la nuit, et ordre des réveils pour les niveaux supérieurs.
import {ROLE} from '../script'
import {phase, shownPower, type Game, type Player} from './state'
import {ids} from './random'

export function night(g: Game) {
  g.turn++
  g.marks = []
  g.late = false
  g.poison = g.guard = g.master = g.dead = g.block = g.nom = -1
  g.high = g.botNoms = 0
  for (const x of g.players) {
    x.targets = []
    x.tally = null
    x.nominated = x.accused = x.counted = x.hand = false
  }
  if (g.ext) startFullNight(g)
  phase(g, 'Nuit', 'Nuit ' + g.turn + '. Le cercle se referme. Esprits du Mystique, êtes-vous là ? Consultez votre carte en privé.')
}

function startFullNight(g: Game) {
  const e = g.ext!,
    a = g.players
  Object.assign(e, {
    before: a.map(q => q.alive),
    queue: [],
    law: -1,
    curse: -1,
    inn: [],
    ban: -1,
    goon: false,
    woke: [],
    nightDead: [],
    saved: [],
    delayed: false,
    plan: {},
    open: false
  })
  for (const p of a) delete p.extra.insane
  e.queue = ids(a.length)
    .filter(i => turnOf(a[i]) >= 0)
    .sort((i, j) => turnOf(a[i]) - turnOf(a[j]))
  e.ended = false
}

export const wakes = [
  ROLE.voleurDeDons,
  ROLE.buveurDeBrume,
  ROLE.scelleurDeNoms,
  ROLE.distillateurDeBrume,
  ROLE.traceurDeCercle,
  ROLE.notaireDesAmes,
  ROLE.jeteurDeSorts,
  ROLE.souffleurDeMensonges,
  ROLE.voleurDeCorps,
  ROLE.faconneurDeVisages,
  ROLE.sceauDuSilence,
  ROLE.parieurDesLimbes,
  ROLE.fauxRevenant,
  ROLE.masqueCornu,
  ROLE.creancierDesMorts,
  ROLE.fauxDefunt,
  ROLE.puitsDesTroisSoifs,
  ROLE.devoreurDeLiens,
  ROLE.medaillonMaudit,
  ROLE.possesseur,
  ROLE.caliceDuMensonge,
  ROLE.linceulVivant,
  ROLE.veninAbsolu,
  ROLE.princeDesOublies,
  ROLE.rappele,
  ROLE.miroirDesAlliances,
  ROLE.lecteurDeReflets,
  ROLE.selenite,
  ROLE.porteClef,
  ROLE.guetteurDesTranses
]

const turnOf = (p: Player) => wakes.indexOf(p.role === ROLE.fauxRevenant ? ROLE.fauxRevenant : shownPower(p))

// Une personne qui change de rôle, ou revient à la vie, joue cette nuit si le tour de son rôle n'est pas passé.
export function wake(g: Game, p: Player, after = wakes.indexOf(ROLE.rappele)) {
  const a = g.players,
    e = g.ext!,
    i = a.indexOf(p),
    mine = turnOf(p)
  e.queue = e.queue.filter(t => t !== i)
  if (mine <= after) return
  const at = e.queue.findIndex(t => turnOf(a[t]) > mine)
  e.queue.splice(at < 0 ? e.queue.length : at, 0, i)
}
