// Le jour : discussion, rumeur, nominations, vote, exécution.
import {ROLE, category} from '../script'
import {alive, demon, good, list, lives, nightNews, phase, minion, win, type Game, type Player} from './state'
import {ballots, hands, mixed, murmur, raise} from './bots'
import {ids, pick, rand} from './random'
import {night} from './night'
import {check, kill, result, survives, works} from './life'

export function day(g: Game) {
  if (g.ext) {
    phase(g, 'Discussion', 'Phase jour. Jour ' + g.turn + '. ' + morning(g))
    return
  }
  phase(
    g,
    'Discussion',
    'Phase jour. Jour ' + g.turn + '. ' + nightNews(g.dead < 0 ? [] : [g.players[g.dead].name]) + ' Vous pouvez parler.'
  )
}

export function morning(g: Game) {
  const e = g.ext!,
    a = g.players
  const names = (life: boolean) => a.filter((q, j) => e.before[j] !== life && q.alive === life).map(q => q.name)
  return nightNews(names(false)) + (names(true).length ? ' De retour parmi les vivants · ' + list(names(true)) + '.' : '')
}

// Bruits de couloir : avant les nominations, chacun désigne en secret son Démon. On n'en dit rien, sauf si un nom sort vraiment du lot.
function rumor(g: Game) {
  const tally = g.players.map(() => 0)
  for (const x of g.players) {
    if (x.bot) x.whisper = mixed(g) ? murmur(g, x) : pick(ids(g.players.length).filter(j => g.players[j] !== x && g.players[j].alive))
    if (x.whisper >= 0) {
      tally[x.whisper]++
      trace(g, x, 'j', [x.whisper])
    }
    x.whisper = -1
  }
  const [first, second] = [...tally].sort((m, n) => n - m)
  g.rumor = first - second >= 2 ? tally.indexOf(first) : -1
  return first - second >= 2 ? ' Les bruits de couloir disent que ' + g.players[tally.indexOf(first)].name + ' est louche.' : ''
}

// Chaque soupçon, gardé avec la vérité du moment : le Démon peut changer de main ensuite. Sert au bilan de fin.
export function trace(g: Game, x: Player, k: 'n' | 'j', w: number[]) {
  const seen = w.map(j => g.players[j])
  if (x.bot || !w.length || seen.some(p => !p || p === x) || x.path?.some(s => s.t === g.turn && s.k === k)) return
  ;(x.path ??= []).push({t: g.turn, k, w, d: seen.some(demon), e: seen.some(p => !good(p))})
}

// Le soupçon de la nuit ne change rien à la partie : il sert au palmarès de fin.
export function hunch(g: Game, x: Player, q?: Player) {
  if (q && q !== x && good(x)) {
    x.hunches = (x.hunches || 0) + 1
    if (demon(q)) x.hits = (x.hits || 0) + 1
  }
}

export function openNominations(g: Game, opening = false) {
  phase(
    g,
    'Nominations',
    (opening && g.masked ? 'Tout le monde revient à sa place. ' : '') +
      'Les nominations sont ouvertes.' +
      (opening && g.masked ? rumor(g) : '')
  )
}

export function finishDay(g: Game, v?: Player) {
  if (g.ext) return endFullDay(g, v)
  if (v) {
    const saved = v.alive && survives(g, v, true)
    if (saved) g.news.push('On exécute ' + v.name + ', sans effet.')
    else g.news.push('On exécute ' + v.name + (v.alive ? '.' : ', déjà parmi les morts.'))
    if (works(g, v, ROLE.martyr)) {
      kill(g, v)
      win(g, true, 'Le Martyr est mort par exécution.')
      return
    }
    if (v.alive && !saved) {
      g.executed = g.players.indexOf(v)
      kill(g, v)
    }
    if (check(g)) return
  } else {
    g.news.push('Aucune exécution.')
    if (alive(g).length === 3 && alive(g).some(x => works(g, x, ROLE.regent))) {
      win(g, false, 'Le Régent sauve le cercle.')
      return
    }
  }
  night(g)
}

export function endFullDay(g: Game, v?: Player) {
  const a = g.players,
    e = g.ext!
  if (e.delayed) return
  if (e.final) {
    win(g, !!v && good(v), 'Dernier jour du Dernier recours.')
    return
  }
  if (v) {
    const saved = lives(v) && survives(g, v, true)
    g.news.push('On exécute ' + v.name + (saved ? ', sans effet.' : v.alive ? '.' : ', déjà parmi les morts.'))
    if (a.some(q => works(g, q, ROLE.doubleHostile) && q.extra.twin === a.indexOf(v))) {
      win(g, true, 'Le bon jumeau est exécuté.')
      return
    }
    if (lives(v) && !saved) {
      const saint = works(g, v, ROLE.martyr),
        was = v.alive
      kill(g, v)
      if (was) g.executed = a.indexOf(v)
      if (saint) {
        win(g, true, 'Le Martyr meurt par exécution.')
        return
      }
      if (minion(v)) {
        const bard = a.find(p => works(g, p, ROLE.endeuille))
        if (bard) for (const p of a) if (p !== bard) p.extra.drunk = g.turn + 1
      }
      if (demon(v) && !a.some(p => lives(p) && demon(p)) && a.some(p => works(g, p, ROLE.dernierRecours))) e.final = g.turn + 1
    }
  } else {
    g.news.push('Aucune exécution.')
    if (alive(g).length === 3 && a.some(p => works(g, p, ROLE.regent))) {
      win(g, false, 'Le Régent sauve le cercle.')
      return
    }
    if (a.some(p => works(g, p, ROLE.imposteur))) {
      win(g, true, 'Aucune exécution : l’Imposteur l’emporte.')
      return
    }
  }
  if (result(g)) return
  if (a.some(p => p.extra.publicChoice)) {
    e.delayed = true
    phase(g, 'Discussion', 'Une dernière désignation est attendue.')
    return
  }
  night(g)
}

export function botTargets(g: Game) {
  const speakers = alive(g).filter(p => p.bot && !p.nominated)
  return alive(g).filter(p => !p.accused && speakers.some(b => b !== p))
}

export function botAccuse(g: Game) {
  const history = (g.botHistory ??= [])
  const options = botTargets(g)
  if (!options.length) return false
  // A first demonstration between bots, then least recently targeted first.
  const pool = !history.length && options.some(p => p.bot) ? options.filter(p => p.bot) : options
  const rank = (p: Player) => history.indexOf(g.players.indexOf(p))
  const oldest = Math.min(...pool.map(rank))
  const target = pick(pool.filter(p => rank(p) === oldest))
  const speaker = pick(alive(g).filter(p => p.bot && !p.nominated && p !== target))
  const id = g.players.indexOf(target)
  g.botHistory = [...history.filter(i => i !== id), id]
  g.botNoms++
  nominate(g, speaker, target)
  return true
}

export function nominate(g: Game, x: Player, y: Player) {
  if (minion(x)) g.minionNom = true
  if (
    g.ext &&
    g.ext.curse === g.players.indexOf(x) &&
    alive(g).length > 3 &&
    alive(g).some(z => works(g, z, ROLE.envouteur)) &&
    !survives(g, x)
  ) {
    kill(g, x)
    g.news.push(x.name + ' meurt en nommant.')
    if (check(g)) return
  }
  x.nominated = y.accused = true
  g.nom = g.players.indexOf(y)
  g.by = g.players.indexOf(x)
  const msg = x.name + ' nomme ' + y.name + '.'
  if (y.shown === ROLE.diademeScelle && !y.virgin) {
    y.virgin = true
    if (works(g, y, ROLE.diademeScelle) && (category(x.role) === 'Médium' || (works(g, x, ROLE.prestidigitateur) && rand(2)))) {
      g.news.push(msg)
      finishDay(g, x)
      return
    }
  }
  phase(g, 'Défense', msg + ' La défense a la parole.')
}

// Le temps de lire le bandeau et de choisir, avant la première voix. Dès que tous les humains ont choisi, on n'attend plus.
export const THINK = 20000
const decided = (x: Player) => x.bot || x.hand || x.pass || (!x.alive && !x.ghost)

export function vote(g: Game) {
  g.cursor = 0
  g.next = g.demo ? 0 : Date.now() + THINK
  for (const x of g.players) {
    x.counted = false
    x.hand = !mixed(g) && x.bot && (x.alive || x.ghost) && rand(2) === 1
  }
  phase(
    g,
    'Vote',
    'Vote sur ' + g.players[g.nom].name + (g.demo ? '. À toi de choisir, sans limite de temps.' : '. Levez la main avant votre tour.')
  )
  if (mixed(g)) ballots(g)
}

// Le tir du Tireur, devant tout le monde. Tout le monde peut faire semblant.
export function shoot(g: Game, x: Player, y: Player) {
  const hit = works(g, x, ROLE.tireur) && y.alive && (demon(y) || (works(g, y, ROLE.resident) && rand(4) === 0))
  x.shot = true
  g.news.push(x.name + ' tire sur ' + y.name + '. ' + (hit ? y.name + ' meurt.' : 'Aucun effet.'))
  if (hit) {
    kill(g, y)
    check(g)
  }
  for (const player of g.players) player.pass = false
}

export function syncButler(g: Game) {
  const b = g.players.find(x => works(g, x, ROLE.porteClef))
  if (b && b.hand && !b.counted && !g.players[g.master]?.hand) b.hand = b.pass = false
}

export function count(g: Game) {
  const bots = mixed(g)
  if (bots) hands(g)
  syncButler(g)
  const a = g.players
  if (!g.demo && !g.cursor && a.every(decided)) g.next = Math.min(g.next, Date.now() + 2000)
  while (g.cursor < a.length && (g.demo || Date.now() >= g.next)) {
    const x = a[(g.nom + 1 + g.cursor) % a.length]
    if (bots && x.bot) raise(x)
    if (works(g, x, ROLE.porteClef) && !a[g.master]?.hand) x.hand = false
    if (x.hand && demon(x)) g.demonVote = true
    if (x.hand && !x.alive) x.ghost = false
    x.counted = true
    g.cursor++
    if (!g.demo) g.next += 3000
  }
  if (g.cursor < a.length) return
  const yes = a.filter(x => x.hand),
    n = yes.length
  ;(g.votes ??= []).push({day: g.turn, target: g.nom, voters: yes.map(y => a.indexOf(y))})
  if (n >= Math.ceil(alive(g).length / 2)) {
    if (n > g.high) {
      g.high = n
      g.block = g.nom
    } else if (n === g.high) g.block = -1
  }
  g.news.push(a[g.nom].name + ' : ' + n + ' voix' + (n ? ' (' + yes.map(y => y.name).join(', ') + ')' : '') + '.')
  openNominations(g)
}
