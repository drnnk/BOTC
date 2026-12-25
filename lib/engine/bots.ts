// Les bots d'une table à plusieurs : ils prennent les places vides et jouent avec les humains.
// Ils ne savent que ce que leur propre carte leur dit, plus ce que les autres bots annoncent et la rumeur.
// Seule entorse : le Bien a un léger flair pour repérer le Mal, à la place de ce qu'un humain lirait sur les visages.
// La partie solo et le Test PC n'utilisent rien de tout ça.
import {ROLE, category, distribution, isGood, roles} from '../script'
import {alive, good, seat, shownPower, type Game, type Player} from './state'
import {act, actions} from './day-powers'
import {nominate, shoot} from './day'
import {ids, pick, rand, shuffle} from './random'

export type Mind = {
  base: number[] // méfiance de départ envers chacun, de 0 à 1
  role: number // rôle annoncé
  lies: string[] // faux indices, pour ceux qui bluffent
  open: boolean // a annoncé son rôle
  clues: string[] // indices annoncés
  eye: number // la personne dont il se méfie
  at: number // heure de sa prise de parole
  said: number // dernier jour où il a parlé
  want: boolean // votera pour l’exécution
  when: number // heure où sa main bouge
}

export const mixed = (g: Game) => !g.demo && !g.lab && g.players.some(p => p.bot)

const NAMES = ['Iris', 'Basile', 'Lou', 'Sacha', 'Éloi', 'Maud', 'Noé', 'Lise', 'Hugo', 'Emma', 'Jade', 'Paul', 'Zoé', 'Axel', 'Inès']

// L'hôte lance la table : un bot par place vide, une place pour qui n'en a pas choisi, et tout le monde est prêt.
export function fill(g: Game) {
  const a = g.players,
    free = shuffle(ids(g.places).map(i => i + 1)).filter(n => !a.some(p => p.place === n)),
    names = NAMES.filter(n => !a.some(p => p.name.toLowerCase() === n.toLowerCase()))
  for (const p of a) if (!p.place) p.place = free.pop()!
  while (a.length < g.places) {
    const b = seat(crypto.randomUUID(), names.shift()!, true)
    b.place = free.pop()!
    a.push(b)
  }
  for (const p of a) p.ready = true
}

const mindOf = (g: Game, p: Player) =>
  (p.mind ??= {
    base: g.players.map(() => rand(1000) / 1000),
    role: -1,
    lies: [],
    open: false,
    clues: [],
    eye: -1,
    at: 0,
    said: 0,
    want: false,
    when: 0
  })

// Le camp que ce joueur croit avoir.
const foe = (p: Player) => !(p.extra?.good ?? isGood(p.shown))
// À partir de 7, le Mal se connaît. Le Faux revenant croit être le Démon et ne connaît personne.
const ally = (g: Game, p: Player, j: number) =>
  g.players.length >= 7 && foe(p) && p.role !== ROLE.fauxRevenant && g.players[j] !== p && !good(g.players[j])

const text = (n: string) => n.replace(/^Nuit \d+ · /, '')

// Ce que des indices disent de chacun : au-dessus de zéro, c'est louche.
function weigh(g: Game, owner: Player, clues: string[]) {
  const a = g.players,
    w = a.map(() => 0),
    add = (name: string, n: number) => {
      const j = a.findIndex(p => p.name === name)
      if (j >= 0) w[j] += n
    }
  let round = false
  for (const c of clues) {
    const t = text(c).replace(/\.$/, '')
    let m: RegExpMatchArray | null
    if ((m = t.match(/^(.+) ou (.+) : l’un des deux est (.+)$/))) {
      const n = category(roles.indexOf(m[3])) === 'Adepte' ? 0.8 : -0.4
      add(m[1], n)
      add(m[2], n)
    } else if ((m = t.match(/^(.+) et (.+) · Démon \? (Oui|Non)$/))) {
      const n = m[3] === 'Oui' ? 0.7 : -0.8
      add(m[1], n)
      add(m[2], n)
    } else if ((m = t.match(/^Démon · (.+) ou (.+)$/))) {
      add(m[1], 1.5)
      add(m[2], 1.5)
    } else if ((m = t.match(/^Voisins.* maléfiques [:·] (\d+)$/))) {
      // Seul le dernier chiffre compte, les voisins ont pu changer.
      if (!round) {
        const live = alive(g).filter(p => p !== owner),
          i = a.indexOf(owner),
          next = live.find(p => a.indexOf(p) > i) || live[0],
          prev = live.filter(p => a.indexOf(p) < i).at(-1) || live.at(-1),
          n = [-0.7, 0.35, 1][+m[1]] ?? 0
        if (next) add(next.name, n)
        if (prev && prev !== next) add(prev.name, n)
      }
      round = true
    } else if ((m = t.match(/^Double hostile · (.+)$/))) add(m[1], 3)
    else if ((m = t.match(/^(.+) est (?:le Démon|du Mal) \? (Oui|Non)$/))) add(m[1], m[2] === 'Oui' ? 1.5 : -0.8)
    else if ((m = t.match(/^(?:Petit-enfant · )?(.+?) [:·] (.+)$/)) && roles.includes(m[2]))
      add(m[1], isGood(roles.indexOf(m[2])) ? -1 : 1.6)
  }
  return w
}

// À quel point ce bot se méfie de chacun.
function doubts(g: Game, p: Player) {
  const a = g.players,
    m = mindOf(g, p),
    bad = foe(p),
    own = bad ? a.map(() => 0) : weigh(g, p, told(p)),
    s = a.map((q, j) => m.base[j] + own[j] + (!bad && !good(q) ? 0.3 : 0) + (g.rumor === j ? 0.6 : 0))
  for (const q of a) {
    if (!q.bot || q === p || !q.mind?.open) continue
    const said = weigh(g, q, q.mind.clues)
    said.forEach((n, j) => (s[j] += n * (bad ? 0.3 : 0.5)))
    // Deux personnes annoncent le même rôle : l'une des deux ment.
    if (!bad && q.mind.role === p.shown) s[a.indexOf(q)] += 1.5
  }
  return s.map((n, j) => (a[j] === p || ally(g, p, j) ? -9 : n))
}
const top = (s: number[], ok: (j: number) => boolean) => ids(s.length).reduce((b, j) => (ok(j) && (b < 0 || s[j] > s[b]) ? j : b), -1)

// ——— Le rythme : un bot met le temps d'un humain à lire et à toucher son écran. Sans ça, tester les attentes n'aurait aucun sens.
// En journée, il suit dès qu'un humain est prêt.
const PACE: Record<string, [number, number]> = {
  Nuit: [9, 24],
  'Dernier regard': [2, 5],
  Réveil: [6, 15],
  Nominations: [8, 20],
  Défense: [10, 25]
}
export function onTime(g: Game, p: Player) {
  const i = g.players.indexOf(p),
    // Au hasard, mais toujours pareil pour un même écran.
    k = ((g.turn * 7919 + g.votes.length * 1543 + g.phase.length * 389 + (i + 1) * 2671) % 997) / 997,
    minutes = Math.max(1, alive(g).length - 2),
    [from, to] = g.phase === 'Discussion' ? [minutes * 60, minutes * 96] : PACE[g.phase] || [0, 0],
    alone = (g.began || 0) + (from + k * (to - from)) * 1000
  return Date.now() >= (g.lead ? Math.min(alone, g.lead + 2000 + k * 6000) : alone)
}
// Ce joueur a-t-il confirmé cet écran ?
export const passed = (g: Game, p: Player) => p.pass || (p.bot && (!mixed(g) || onTime(g, p)))

// ——— La nuit : à qui chacun s'en prend.
export function aim(g: Game, p: Player, people: number[], count: number) {
  const a = g.players,
    r = shownPower(p),
    bad = foe(p),
    s = doubts(g, p),
    corpses = people.every(j => !a[j].alive)
  const worth = (j: number) => {
    let w = rand(100) / 100
    // Mieux vaut un allié qu'un mort : quand il ne reste que le Mal, il faut bien finir la partie.
    if (!a[j].alive && !corpses) w -= 5
    if (r === ROLE.notaireDesAmes) return w + (ally(g, p, j) ? 2 : a[j] === p ? 0.3 : 0)
    if (a[j] === p) w -= 6
    if (ally(g, p, j)) w -= 4
    // Toujours en vie après une attaque : on change de victime.
    if (category(r) === 'Démon') w -= Math.min(3, 1.2 * p.notes.filter(n => /· (Cible :|Choix ·) /.test(n) && n.includes(a[j].name)).length)
    if (bad) return w + (a[j].mind?.open && ![9, 11, 12].includes(a[j].mind!.role) ? 0.3 : 0)
    if (([ROLE.veilleurALaLanterne, ROLE.traceurDeCercle, ROLE.porteClef, ROLE.buveurDeBrume] as number[]).includes(r))
      return w - s[j] * 0.4
    // Pour chercher : plutôt les plus louches, et plutôt quelqu'un de nouveau.
    return w + s[j] * 0.4 - (p.notes.some(n => n.includes(a[j].name)) ? 0.8 : 0)
  }
  return people
    .map(j => [j, worth(j)])
    .sort((x, y) => y[1] - x[1])
    .slice(0, count)
    .map(x => x[0])
}

// Les pouvoirs qui demandent aussi un rôle.
export function guess(g: Game, p: Player, people: number[], options: string[]): {targets: number[]; option: string} {
  const a = g.players,
    r = shownPower(p),
    can = (id: number) => options.includes(roles[id])
  if (r === ROLE.parieurDesLimbes) {
    // Un bot qui a annoncé son rôle, sinon lui-même : se tromper coûte la vie.
    const known = shuffle(people).find(j => a[j] !== p && a[j].alive && a[j].mind?.open && can(a[j].mind!.role)),
      me = a.indexOf(p)
    if (known !== undefined && rand(2)) return {targets: [known], option: roles[a[known].mind!.role]}
    if (people.includes(me) && can(p.shown)) return {targets: [me], option: roles[p.shown]}
  }
  const pool = options.filter(o =>
    r === ROLE.scelleurDeNoms ? !isGood(roles.indexOf(o)) : r === ROLE.faconneurDeVisages ? isGood(roles.indexOf(o)) : true
  )
  return {targets: aim(g, p, people, people.length ? 1 : 0), option: pick(pool.length ? pool : options) || ''}
}

// ——— Le jour : ce que chacun annonce.
const bluffs = (p: Player) => foe(p) || p.shown === ROLE.secretVivant || p.extra?.insane !== undefined

// Ses indices, tels qu'il peut les raconter.
function told(p: Player) {
  const out: string[] = []
  p.notes.forEach((n, k) => {
    if (!n.startsWith('Nuit ') || /^(Tu |Le cercle|Nouveau rôle|Cibles du|Registre|Demain|Sceau du silence)/.test(text(n))) return
    // Aux niveaux supérieurs, le choix et la réponse arrivent séparément.
    const m = text(n).match(/^Démon parmi tes cibles \? (Oui|Non)/),
      night = n.slice(0, n.indexOf(' · ')),
      pair = m && p.notes.find(z => z.startsWith(night + ' · Choix · '))
    if (m && pair) out.push(night + ' · ' + text(pair).replace('Choix · ', '').replace(', ', ' et ') + ' · Démon ? ' + m[1])
    else if (text(n).startsWith('Choix · ') && p.notes.some(z => z.startsWith(night + ' · Démon parmi tes cibles'))) return
    else if (!out.includes(p.notes[k])) out.push(n)
  })
  return out
}

function forge(g: Game, p: Player) {
  const a = g.players,
    m = mindOf(g, p)
  // Passé au Mal en cours de route : il s'en tient à ce qu'il a déjà raconté.
  if (!m.lies.length && m.open) m.lies = [...m.clues]
  if (m.role < 0) {
    const quiet = [ROLE.diademeScelle, ROLE.duellisteDuSeuil, ROLE.regentDuCercle] as number[],
      busy = [
        ROLE.porteEtoile,
        ROLE.archivisteDesSonges,
        ROLE.relieurDesAmes,
        ROLE.radiesthesiste,
        ROLE.selenite,
        ROLE.veilleurALaLanterne
      ] as number[],
      free = (id: number) => !a.some(q => q.role === id || q.shown === id || q.mind?.role === id)
    // Le Secret vivant ment sur son rôle, mais n'invente pas d'indice : il joue pour le Bien.
    m.role = pick((foe(p) ? [...busy, ...quiet] : quiet).filter(free)) ?? ROLE.duellisteDuSeuil
  }
  if (!p.alive || !foe(p)) return
  const others = shuffle(ids(a.length).filter(j => a[j] !== p && a[j].alive)),
    friend = others.find(j => ally(g, p, j)),
    two = friend === undefined ? others.slice(0, 2) : shuffle([friend, others.find(j => j !== friend)!]),
    names = two.map(j => a[j]?.name),
    first = !m.lies.length,
    lie = (n: number, t: string) => m.lies.unshift('Nuit ' + n + ' · ' + t)
  if (names.length < 2) return
  if (m.role === ROLE.porteEtoile && first)
    lie(1, names.join(' ou ') + ' : l’un des deux est ' + roles[pick(ids(13).filter(id => id !== m.role))] + '.')
  if (m.role === ROLE.archivisteDesSonges && first)
    lie(1, distribution(a.length)[1] ? names.join(' ou ') + ' : l’un des deux est ' + roles[13 + rand(4)] + '.' : 'Aucun Profane en jeu.')
  if (m.role === ROLE.relieurDesAmes && first) lie(1, 'Paires maléfiques voisines : ' + rand(2))
  if (m.role === ROLE.radiesthesiste) lie(g.turn, 'Voisins vivants maléfiques : ' + rand(2))
  if (m.role === ROLE.selenite) lie(g.turn, names.join(' et ') + ' · Démon ? ' + (friend === undefined && !rand(3) ? 'Oui' : 'Non'))
  if (m.role === ROLE.veilleurALaLanterne && g.turn > 1) lie(g.turn, 'Cible : ' + names[0])
}

function speak(g: Game, p: Player) {
  const a = g.players,
    m = mindOf(g, p),
    left = alive(g).length
  if (m.said === g.turn) return
  m.said = g.turn
  // Certains gardent d'abord leur rôle pour eux.
  m.open ||= !p.alive || g.turn > 2 || left <= 4 || rand(100) < (g.turn === 1 ? 65 : 85)
  if (g.ext && p.alive && !foe(p)) dayPower(g, p)
  if (g.phase === 'Épilogue') return
  tell(g, p)
  const s = doubts(g, p),
    j = top(s, k => a[k].alive)
  m.eye = j >= 0 && s[j] > 0.85 ? j : -1
  // Le Briseur de sceaux tire quand il est assez sûr de lui, ou quand il ne reste plus beaucoup de jours.
  if (p.alive && !p.shot && p.shown === ROLE.briseurDeSceaux && !g.ext?.delayed && j >= 0 && (s[j] > 1.4 || left <= 4)) shoot(g, p, a[j])
}

function tell(g: Game, p: Player) {
  const m = mindOf(g, p)
  if (bluffs(p)) {
    if (p.extra?.insane !== undefined) {
      m.clues = []
      if (!foe(p)) {
        m.role = p.extra.insane
        return
      }
    }
    if (m.role < 0) forge(g, p)
    m.clues = [...m.lies]
  } else {
    m.role = p.shown
    m.clues = told(p)
  }
}

function dayPower(g: Game, p: Player) {
  const a = g.players,
    s = doubts(g, p),
    j = top(s, k => a[k].alive),
    r = shownPower(p)
  if (j < 0) return
  const go = (id: string, targets: number[], option = '') => {
    if (actions(g, p).some(q => q.id === id)) act(g, p, JSON.stringify({id, targets, option}))
  }
  if (r === ROLE.doubleVerre) go('savant', [])
  if (r === ROLE.puitsDesReponses && g.turn > 1) go('artist', [j], 'est le Démon')
  if (r === ROLE.porteParoleDesMorts) go('gossip', [j], 'est du Mal')
  if (r === ROLE.devineurDeNoms)
    for (const q of a.filter(z => z !== p && z.bot && z.mind?.open).slice(0, 3)) go('guess', [a.indexOf(q)], roles[q.mind!.role])
}

// La discussion : les bots parlent l'un après l'autre, le temps de les lire.
export function converse(g: Game) {
  const bots = g.players.filter(p => p.bot),
    now = Date.now()
  if (g.spoken !== g.turn) {
    g.spoken = g.turn
    g.rumor = -1
    const gap = Math.min(7000, 45000 / bots.length)
    shuffle(bots).forEach((p, k) => {
      mindOf(g, p).at = now + 3000 + Math.round(k * gap) + rand(2000)
      if (foe(p)) forge(g, p)
    })
  }
  for (const p of bots) if (g.phase === 'Discussion' && now >= mindOf(g, p).at) speak(g, p)
}
// Les humains ont été plus rapides : ceux qui n'ont rien dit parlent maintenant.
export function hurry(g: Game) {
  const phase = g.phase
  for (const p of g.players) if (p.bot && g.phase === phase && g.spoken === g.turn) speak(g, p)
}

export function murmur(g: Game, p: Player) {
  const s = doubts(g, p)
  return top(s, j => g.players[j].alive)
}

// Un bot dont on veut la tête ne garde plus son secret.
export function plead(g: Game) {
  const p = g.players[g.nom]
  if (!p?.bot || !p.mind || p.mind.open) return
  p.mind.open = true
  tell(g, p)
}

// Une désignation publique après sa mort.
export function finger(g: Game, p: Player, people: number[]) {
  const s = doubts(g, p),
    klutz = p.extra.publicChoice === ROLE.voeuFatal
  return top(klutz === !foe(p) ? s.map(n => -n) : s, j => people.includes(j) && g.players[j] !== p)
}

// ——— Les nominations : les humains d'abord. Au bout d'un moment, ou quand ils ont tous passé, un bot accuse s'il a une raison.
export const PATIENCE = 25000
export function accuse(g: Game, all: boolean) {
  const a = g.players,
    left = alive(g).length
  if (g.botNoms >= (g.turn === 1 ? 1 : 2) || (!all && Date.now() < g.began + PATIENCE)) return false
  const bar = left <= 4 ? 0.3 : g.turn === 1 ? 1.1 : 0.9
  const bids = alive(g)
    .filter(p => p.bot && !p.nominated)
    .flatMap(p => {
      const s = doubts(g, p),
        j = top(s, k => a[k].alive && !a[k].accused)
      // Déjà content de la personne en tête : inutile d'en nommer une autre.
      if (j < 0 || s[j] < (foe(p) && left <= 4 ? -1 : bar) || (g.block >= 0 && s[g.block] >= s[j] - 0.2)) return []
      return [{p, j, n: s[j] * (0.6 + rand(80) / 100)}]
    })
    .sort((x, y) => y.n - x.n)
  if (!bids.length) return false
  g.botNoms++
  nominate(g, bids[0].p, a[bids[0].j])
  return true
}

// ——— Le vote : chaque bot se décide au départ, et sa main bouge avant son tour.
function wants(g: Game, p: Player) {
  const a = g.players,
    j = g.nom,
    left = alive(g).length
  if (a[j] === p) return false
  if (g.by === a.indexOf(p)) return true
  if (foe(p)) {
    if (!p.alive && left > 4) return false
    return ally(g, p, j) ? rand(8) === 0 : rand(100) < (left <= 4 ? 75 : 55)
  }
  const s = doubts(g, p),
    bar = left <= 3 ? 0.6 : left <= 5 ? 0.8 : 0.85
  if (left <= 3 && top(s, k => a[k].alive) === j) return true
  return s[j] >= bar + (p.alive || left <= 3 ? 0 : 0.5)
}
const canVote = (p: Player) => p.alive || p.ghost
export function ballots(g: Game) {
  const n = g.players.length,
    now = Date.now()
  g.players.forEach((p, i) => {
    if (!p.bot) return
    const m = mindOf(g, p),
      turn = g.next + ((i - g.nom - 1 + n) % n) * 3000
    m.want = canVote(p) && wants(g, p)
    m.when = now + 1500 + rand(Math.max(1, turn - now - 2500))
  })
}
export function hands(g: Game) {
  for (const p of g.players) if (p.bot && !p.counted && p.mind && Date.now() >= p.mind.when) raise(p)
}
export function raise(p: Player) {
  p.hand = !!p.mind?.want && canVote(p)
  p.pass = !p.hand
}

// Ce que toute la table peut lire.
export const talk = (g: Game) =>
  mixed(g) && ['Discussion', 'Nominations', 'Défense', 'Vote'].includes(g.phase)
    ? g.players.flatMap((p, i) =>
        p.bot
          ? [
              p.mind?.said === g.turn
                ? {i, role: p.mind.open ? p.mind.role : -1, clues: p.mind.open ? p.mind.clues : [], eye: p.mind.eye, quiet: false}
                : {i, role: -1, clues: [], eye: -1, quiet: true}
            ]
          : []
      )
    : []
