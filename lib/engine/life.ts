// Qui est affaibli, qui survit, qui meurt, et qui gagne.
import {ROLE, available, category, roles} from '../script'
import {alive, demon, good, lives, note, outsider, power, minion, shownPower, townie, win, type Game, type Player} from './state'
import {ids, pick, rand} from './random'

export const healthy = (g: Game, x: Player) => x.role !== ROLE.egare && g.players[g.poison] !== x && (!g.ext || !impaired(g, x))

export const works = (g: Game, x: Player, r: number) => !!x && (x.alive || !!x.extra?.kept) && power(x) === r && healthy(g, x)

export function neighbors(g: Game, p: Player) {
  const a = g.players,
    i = a.indexOf(p)
  return [-1, 1]
    .map(d =>
      ids(a.length - 1)
        .map(j => a[(i + (j + 1) * d + a.length) % a.length])
        .find(townie)
    )
    .filter((q): q is Player => !!q)
}

function impaired(g: Game, p: Player) {
  const a = g.players,
    e = g.ext!,
    i = a.indexOf(p)
  // Le Créancier ne s'endort pas avec son propre poison : s'il se vise, il en meurt à son choix suivant.
  const base = (q: Player) =>
    q.extra.permanent || (q.extra.drunk ?? 0) >= g.turn || a[g.poison] === q || (a[e.poison] === q && q.role !== ROLE.creancierDesMorts)
  return !!(
    base(p) ||
    a.some(
      q =>
        q !== p &&
        lives(q) &&
        !base(q) &&
        (q.extra.ability === p.role ||
          (q.role === ROLE.linceulVivant && neighbors(g, q).includes(p)) ||
          (q.role === ROLE.medaillonMaudit && a.some(z => z.extra.kept && z.extra.source === i)))
    )
  )
}

export function survives(g: Game, x: Player, execution = false) {
  if (
    g.ext &&
    (works(g, x, ROLE.buveurDeBrume) ||
      (execution && g.ext.law === g.players.indexOf(x) && g.players.some(p => works(g, p, ROLE.notaireDesAmes))) ||
      (g.phase === 'Nuit' && g.ext.inn.includes(g.players.indexOf(x)) && g.players.some(p => works(g, p, ROLE.traceurDeCercle))))
  )
    return true
  const live = alive(g)
  const lady = live.findIndex(p => works(g, p, ROLE.gardienDuCordon))
  if (lady >= 0) {
    const neighbors = [live[(lady + 1) % live.length], live[(lady + live.length - 1) % live.length]]
    if (neighbors.includes(x) && neighbors.every(good)) return true
  }
  if (execution && good(x) && live.some(p => works(g, p, ROLE.medaillonDeGrace)) && rand(3) === 0) return true
  if (works(g, x, ROLE.miracule) && !(g.ext ? x.extra.used : g.foolUsed)) {
    if (g.ext) x.extra.used = true
    else g.foolUsed = true
    return true
  }
  return false
}

export function transform(g: Game, p: Player, id: number, team = good(p)) {
  p.role = id
  p.shown = id === ROLE.egare ? pick(available(g.mask).filter(i => category(i) === 'Médium')) : id
  p.extra = {good: team, fresh: g.turn}
  p.shot = p.virgin = false
  note(g, p, 'Nouveau rôle · ' + roles[p.shown] + ' · ' + (team ? 'Bien' : 'Mal'))
}

export function kill(g: Game, x: Player, self = false) {
  if (g.ext) {
    dieFull(g, x, self)
    return
  }
  if (!x.alive) return
  const n = alive(g).length
  x.alive = false
  if (x.role === ROLE.distillateurDeBrume) g.poison = -1
  if (x.role === ROLE.masqueCornu) {
    const heir = (n >= 5 && g.players.find(y => works(g, y, ROLE.regentDeLaRoue))) || (self && pick(alive(g).filter(minion)))
    if (heir) {
      if (heir.role === ROLE.distillateurDeBrume) g.poison = -1
      heir.role = heir.shown = ROLE.masqueCornu
      note(g, heir, 'Tu deviens le Masque cornu.')
    }
  }
}

export function dieFull(g: Game, p: Player, self = false, force = false) {
  if (!lives(p)) return
  const a = g.players,
    e = g.ext!,
    i = a.indexOf(p),
    n = a.filter(lives).length,
    active = healthy(g, p),
    r = power(p)
  const atNight = g.phase === 'Nuit'
  if (r === ROLE.fauxDefunt && !p.extra.hidden && active && !force) {
    p.extra.hidden = true
    note(g, p, 'Le cercle te croit parmi les morts, mais tu es toujours en jeu. Continue à frapper la nuit.')
  } else p.extra.hidden = false
  if (atNight) {
    e.nightDead.push(i)
    // Quelle que soit la cause de la mort, le Dernier Témoin regarde une dernière fois.
    if (shownPower(p) === ROLE.dernierTemoin) {
      p.targets = []
      e.queue.unshift(i)
    }
  } else {
    e.dayDeath = true
    if (outsider(p)) e.outDeath = true
  }
  p.alive = false
  if (r === ROLE.distillateurDeBrume) g.poison = -1
  if (r === ROLE.creancierDesMorts) e.poison = -1
  if (active) {
    if (r === ROLE.chagrinSansFin) {
      const q = pick(alive(g))
      if (q) q.extra.permanent = true
    }
    if (r === ROLE.permutateur) e.barber = true
    if (r === ROLE.caliceFunebre || r === ROLE.voeuFatal) p.extra.publicChoice = r
  }
  if (demon(p) && !p.extra.hidden && !a.some(q => q !== p && demon(q) && lives(q))) {
    const next =
      (n >= 5 && a.find(q => works(g, q, ROLE.regentDeLaRoue))) || (self && r === ROLE.masqueCornu && pick(alive(g).filter(minion)))
    if (next) {
      if (next.role === ROLE.distillateurDeBrume) g.poison = -1
      transform(g, next, r, false)
    }
  }
}

export function check(g: Game) {
  if (g.ext) return result(g)
  if (!alive(g).some(x => x.role === ROLE.masqueCornu)) win(g, false, 'Le Démon est mort.')
  else if (alive(g).length <= 2) win(g, true, 'Il ne reste que deux survivants.')
  return g.phase === 'Épilogue'
}

export function result(g: Game) {
  const a = g.players,
    e = g.ext!
  if (g.phase === 'Épilogue') return true
  if (e.final) return false
  // Démon mort mais doubles vivants : le Bien attend, et le Mal peut encore gagner à deux survivants.
  if (!a.some(p => demon(p) && lives(p)) && !a.some(p => works(g, p, ROLE.doubleHostile) && a[p.extra.twin ?? -1]?.alive))
    win(g, false, 'Le Démon est mort.')
  else if (a.filter(lives).length <= 2) win(g, true, 'Il ne reste que deux survivants.')
  return g.phase === 'Épilogue'
}
