// La nuit au niveau Débutant : les 22 rôles de base, tout se résout en deux temps.
import {ROLE, available, category, isGood, roles} from '../script'
import {alive, good, note, phase, minion, type Game, type Player} from './state'
import {ids, shuffle, pick, rand} from './random'
import {check, healthy, kill, survives, works} from './life'

export function need(g: Game, p: Player) {
  if (g.ext) return 0
  if (g.phase === 'Dernier regard') return g.players[g.dead] === p ? 1 : 0
  if (g.phase !== 'Nuit' || !p.alive) return 0
  const late = p.shown === ROLE.selenite ? 2 : p.shown === ROLE.porteClef || p.shown === ROLE.lecteurDeReflets ? 1 : 0
  if (g.turn === 1 || g.late) return late || (g.turn === 1 && p.shown === ROLE.distillateurDeBrume ? 1 : 0)
  // Nuit masquée : ceux qui agissent en fin de nuit choisissent dès le début, avec tout le monde. Le Dernier Témoin choisit au cas où il meurt.
  return [ROLE.veilleurALaLanterne, ROLE.distillateurDeBrume, ROLE.masqueCornu].includes(p.shown) ||
    (g.masked && p.shown === ROLE.dernierTemoin)
    ? 1
    : g.masked
      ? late
      : 0
}

export function choices(g: Game, p: Player) {
  if (need(g, p) <= p.targets.length) return []
  return ids(g.players.length).filter(
    i =>
      !p.targets.includes(i) && (![ROLE.veilleurALaLanterne, ROLE.porteClef, ROLE.lecteurDeReflets].includes(p.shown) || g.players[i] !== p)
  )
}

export function resolveNight(g: Game) {
  const a = g.players
  const poison = a.find(x => x.role === ROLE.distillateurDeBrume && x.alive)
  if (poison) {
    g.poison = poison.targets[0]
    note(g, poison, 'Cible : ' + a[g.poison].name)
  }
  for (const q of a)
    if (q.alive && [ROLE.veilleurALaLanterne, ROLE.masqueCornu].includes(q.shown) && g.turn > 1)
      note(g, q, 'Cible : ' + a[q.targets[0]].name)
  const monk = a.find(x => works(g, x, ROLE.veilleurALaLanterne))
  if (monk && g.turn > 1) g.guard = monk.targets[0]
  const imp = a.find(x => works(g, x, ROLE.masqueCornu))
  if (imp && g.turn > 1) {
    let v = a[imp.targets[0]]
    const immune = (x: Player) => a[g.guard] === x || works(g, x, ROLE.duellisteDuSeuil)
    if (v.alive && !immune(v)) {
      if (works(g, v, ROLE.regentDuCercle) && rand(3) !== 0) v = pick(a.filter(x => x !== v && x !== imp)) || v
      if (v.alive && !immune(v) && !survives(g, v)) {
        g.dead = a.indexOf(v)
        kill(g, v, v === imp)
        if (check(g)) return
        if (v.shown === ROLE.dernierTemoin && !v.targets.length) {
          phase(g, 'Dernier regard', '')
          for (const q of a) q.pass = q !== v
          return
        }
      }
    }
  }
  lateNight(g)
}

export function lateNight(g: Game) {
  if (g.turn === 1) {
    clues(g)
    return
  }
  g.late = true
  if (g.masked && g.phase === 'Nuit' && g.players.every(x => !choices(g, x).length)) {
    clues(g)
    return
  }
  phase(g, 'Nuit', '')
  for (const x of g.players) x.pass = !choices(g, x).length
  if (g.players.every(x => x.pass)) clues(g)
}

export function clues(g: Game) {
  const a = g.players,
    live = alive(g)
  const masked = (x: Player) => healthy(g, x) && [ROLE.residentDeLaTour, ROLE.prestidigitateur].includes(x.role) && rand(4) === 0
  const evil = (x: Player) => (masked(x) ? good(x) : !good(x))
  const perceived = (x: Player) => (masked(x) ? (x.role === ROLE.residentDeLaTour ? 17 + rand(5) : rand(17)) : x.role)
  const poolRoles = available(g.mask)
  const order = [
    ROLE.dernierTemoin,
    ROLE.porteEtoile,
    ROLE.archivisteDesSonges,
    ROLE.jugeDesOmbres,
    ROLE.relieurDesAmes,
    ROLE.radiesthesiste,
    ROLE.selenite,
    ROLE.masqueMortuaire,
    ROLE.penduleVivant,
    ROLE.lecteurDeReflets,
    ROLE.compteurDeTombes,
    ROLE.jetonTemoin,
    ROLE.batonDesSuffrages,
    ROLE.porteClef,
    ROLE.prestidigitateur
  ]
  for (const x of [...a].sort((b, c) => order.indexOf(b.shown) - order.indexOf(c.shown))) {
    const r = x.shown,
      ok = healthy(g, x),
      i = a.indexOf(x),
      tell = (s: string) => note(g, x, s)
    if (!x.alive) {
      if (i === g.dead && r === ROLE.dernierTemoin) {
        const y = a[x.targets[0]]
        tell(y.name + ' : ' + roles[ok ? perceived(y) : pick(poolRoles)])
      }
      continue
    }
    if (g.turn === 1 && r < 3) {
      const pool = a.filter(y => y !== x && category(y.role) === ['Médium', 'Profane', 'Adepte'][r])
      const disguise = a.find(y => y !== x && y.role === (r === ROLE.jugeDesOmbres ? 15 : 18) && masked(y))
      if (r === ROLE.archivisteDesSonges && !pool.length && !disguise && ok) tell('Aucun Profane en jeu.')
      else {
        const y = ok ? disguise || pick(pool) : pick(a.filter(z => z !== x))
        const z = pick(a.filter(b => b !== y && b !== x))
        const role = ok && y !== disguise ? y.role : [rand(13), 13 + rand(4), 17 + rand(4)][r]
        g.marks.push(roles[r] + ' · indice : ' + y.name + ' · alternative : ' + z.name)
        tell(shuffle([y.name, z.name]).join(' ou ') + ' : l’un des deux est ' + roles[role] + '.')
      }
    }
    if (g.turn === 1 && r === ROLE.relieurDesAmes) {
      const e = a.map(evil)
      tell('Paires maléfiques voisines : ' + (ok ? e.filter((v, j) => v && e[(j + 1) % e.length]).length : rand(3)))
    }
    if (r === ROLE.radiesthesiste) {
      const j = live.indexOf(x)
      tell(
        'Voisins vivants maléfiques : ' +
          (ok ? [live[(j + 1) % live.length], live[(j + live.length - 1) % live.length]].filter(evil).length : rand(3))
      )
    }
    if (r === ROLE.selenite) {
      const yes = x.targets.some(
        j => a[j].role === ROLE.masqueCornu || j === g.red || (a[j].role === ROLE.residentDeLaTour && masked(a[j]))
      )
      tell(x.targets.map(j => a[j].name).join(' et ') + ' · Démon ? ' + ((ok ? yes : rand(2)) ? 'Oui' : 'Non'))
    }
    if (r === ROLE.masqueMortuaire && g.executed >= 0)
      tell('Mort par exécution : ' + roles[ok ? perceived(a[g.executed]) : pick(poolRoles)])
    if (r === ROLE.penduleVivant && g.turn === 1) {
      const d = a.findIndex(p => p.role === ROLE.masqueCornu)
      const gaps = a.map((p, j) => (minion(p) ? Math.min(Math.abs(j - d), a.length - Math.abs(j - d)) : Infinity))
      tell('Distance entre le Démon et l’Adepte le plus proche · ' + (ok ? Math.min(...gaps) : 1 + rand(Math.floor(a.length / 2))))
    }
    if (r === ROLE.lecteurDeReflets) {
      const y = a[x.targets[0]],
        known = ok ? perceived(y) : pick(poolRoles)
      const other = pick(poolRoles.filter(id => isGood(id) !== isGood(known)))
      tell(y.name + ' · ' + shuffle([roles[known], roles[other]]).join(' ou '))
    }
    if (g.turn > 1 && r === ROLE.compteurDeTombes) {
      const dead = a.filter(p => !p.alive)
      tell('Morts du Mal · ' + (ok ? dead.filter(evil).length : rand(dead.length + 1)))
    }
    if (g.turn > 1 && (r === ROLE.jetonTemoin || r === ROLE.batonDesSuffrages)) {
      const answer = r === ROLE.jetonTemoin ? g.minionNom : g.demonVote
      tell((r === ROLE.jetonTemoin ? 'Un Adepte a nommé quelqu’un ? ' : 'Un Démon a voté ? ') + ((ok ? answer : rand(2)) ? 'Oui' : 'Non'))
    }
    if (r === ROLE.porteClef) {
      g.master = x.targets[0]
      tell('Maître : ' + a[g.master].name)
    }
    if (r === ROLE.prestidigitateur) {
      const shown = ok ? a.map(y => y.role) : shuffle(a.map(y => y.role))
      tell(
        'Registre · ' +
          a
            .map(
              (y, j) =>
                y.name +
                ' : ' +
                roles[shown[j]] +
                (y.alive ? '' : ' †') +
                (ok
                  ? [
                      g.red === j && a.some(z => z.shown === ROLE.selenite) ? 'leurre' : '',
                      g.poison === j ? 'poison' : '',
                      g.guard === j ? 'protégé' : '',
                      g.master === j ? 'maître' : '',
                      y.role === ROLE.egare ? 'croit être ' + roles[y.shown] : '',
                      y.shot && y.shown === ROLE.briseurDeSceaux ? 'tir utilisé' : '',
                      y.virgin ? 'Diadème scellé activée' : ''
                    ]
                      .filter(Boolean)
                      .map(s => ' (' + s + ')')
                      .join('')
                  : '')
            )
            .join(' · ') +
          (ok && g.marks.length ? ' · ' + g.marks.join(' · ') : '')
      )
    }
  }
  g.minionNom = g.demonVote = false
  g.executed = -1
  phase(g, 'Réveil', 'La séance touche à sa fin. Lisez vos messages en privé, puis confirmez.')
}
