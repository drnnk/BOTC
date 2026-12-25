// La nuit aux niveaux supérieurs : chaque pouvoir à son tour, dans l'ordre officiel.
import {ROLE, available, category, isGood, roles} from '../script'
import {alive, demon, good, lives, note, outsider, phase, power, minion, shownPower, townie, type Game, type Player} from './state'
import {ids, shuffle, pick, rand} from './random'
import {aim, guess, mixed} from './bots'
import {settled} from './masked'
import {wake, wakes} from './night'
import {dieFull, healthy, kill, neighbors, result, survives, transform, works} from './life'

export type Prompt = {id: string; title: string; count: number; people: number[]; options: string[]; optional: boolean}

export function prompt(
  g: Game,
  p: Player,
  id: string,
  title: string,
  count = 0,
  people = ids(g.players.length),
  options: string[] = [],
  optional = false
): Prompt {
  return {id, title, count, people, options, optional}
}

export function roleNames(g: Game) {
  return available(g.mask).map(id => roles[id])
}

// Nuit masquée : tant que tout le monde n'a pas choisi, rien n'est joué. Chacun prépare son action, l'ordre des réveils reste celui des règles.
export const waiting = (g: Game) => g.masked && g.phase === 'Nuit' && !!g.ext?.plan && !g.ext.open

export const planned = (g: Game, p: Player) => g.ext?.plan?.[g.players.indexOf(p)]

export function early(g: Game, p: Player): Prompt | undefined {
  const e = g.ext!,
    i = g.players.indexOf(p)
  if (planned(g, p)) return
  if (shownPower(p) === ROLE.dernierTemoin && g.turn > 1 && lives(p))
    return prompt(g, p, 'n8', 'Si tu meurs cette nuit, de qui veux-tu voir le rôle ?', 1)
  if (!e.queue.includes(i)) return
  const q = nightPrompt(g, p, true)
  return q && q.people.length >= q.count ? q : undefined
}

export function nightPrompt(g: Game, p: Player, ahead = false): Prompt | undefined {
  const a = g.players,
    e = g.ext!,
    i = a.indexOf(p),
    r = shownPower(p),
    first = g.turn === 1
  if (!ahead && e.queue[0] !== i) return
  const all = ids(a.length),
    living = all.filter(j => a[j].alive),
    others = all.filter(j => j !== i),
    dead = all.filter(j => !a[j].alive)
  const ask = (title: string, n = 1, people = all, options: string[] = [], optional = false) =>
    prompt(g, p, 'n' + r, title, n, people, options, optional)
  if (!ahead && e.barber && demon(p) && lives(p))
    return prompt(
      g,
      p,
      'barber',
      'Permutateur · échanger les rôles',
      2,
      all.filter(j => j === i || !demon(a[j])),
      [],
      true
    )
  if (r === ROLE.dernierTemoin && e.nightDead.includes(i) && !p.targets.length) return ask('Dernier regard')
  if (!lives(p) && !p.extra.kept) return
  if (p.extra.used && [ROLE.scelleurDeNoms, ROLE.rappele, ROLE.veninAbsolu, ROLE.voleurDeDons, ROLE.miroirDesAlliances].includes(r)) return
  if (
    [
      ROLE.veilleurALaLanterne,
      ROLE.sceauDuSilence,
      ROLE.parieurDesLimbes,
      ROLE.traceurDeCercle,
      ROLE.rappele,
      ROLE.princeDesOublies,
      ROLE.veninAbsolu,
      ROLE.faconneurDeVisages
    ].includes(r) &&
    first
  )
    return
  if (category(r) === 'Démon') {
    if (i === e.ban || (first && r !== ROLE.creancierDesMorts) || (r === ROLE.fauxDefunt && e.dayDeath)) return
    return ask(
      r === ROLE.puitsDesTroisSoifs && !p.extra.charged
        ? 'Attaquer ou préparer une triple attaque'
        : r === ROLE.creancierDesMorts
          ? 'Empoisonner'
          : 'Choisir les victimes',
      r === ROLE.devoreurDeLiens ? 2 : r === ROLE.puitsDesTroisSoifs && p.extra.charged ? 3 : 1,
      all,
      [],
      r === ROLE.puitsDesTroisSoifs && !p.extra.charged
    )
  }
  switch (r) {
    case ROLE.selenite:
      return ask('Chercher le Démon', 2)
    case ROLE.veilleurALaLanterne:
      return ask('Protéger', 1, others)
    case ROLE.porteClef:
      return ask('Choisir son maître', 1, others)
    case ROLE.distillateurDeBrume:
      return ask('Empoisonner')
    case ROLE.lecteurDeReflets:
      return ask('Sonder un rôle', 1, others)
    case ROLE.buveurDeBrume:
      return ask('Boire avec un vivant', 1, living)
    case ROLE.sceauDuSilence:
      return ask(
        'Exorciser',
        1,
        all.filter(j => j !== p.extra.last)
      )
    case ROLE.guetteurDesTranses:
      return ask(
        'Observer deux vivants',
        2,
        living.filter(j => j !== i)
      )
    case ROLE.parieurDesLimbes:
      return ask('Deviner le rôle', 1, all, roleNames(g))
    case ROLE.traceurDeCercle:
      return ask('Protéger deux personnes', 2)
    case ROLE.scelleurDeNoms:
      return ask('Enivrer un rôle', 0, [], roleNames(g), true)
    case ROLE.rappele:
      if (dead.length) return ask('Ressusciter', 1, dead, [], true)
      return
    case ROLE.notaireDesAmes:
      return ask(
        'Protéger de l’exécution',
        1,
        living.filter(j => j !== p.extra.last)
      )
    case ROLE.princeDesOublies:
      if (e.outDeath) return ask('Venger un Profane')
      return
    case ROLE.veninAbsolu:
      return ask('Assassiner', 1, all, [], true)
    case ROLE.voleurDeCorps:
      return ask('Charmer', 1, living)
    case ROLE.voleurDeDons:
      return ask(
        'Emprunter un pouvoir',
        0,
        [],
        available(g.mask)
          .filter(id => isGood(id) && id !== ROLE.voleurDeDons)
          .map(id => roles[id]),
        true
      )
    case ROLE.miroirDesAlliances:
      return ask('Comparer deux camps', 2, others, [], true)
    case ROLE.souffleurDeMensonges:
      return ask(
        'Imposer un rôle',
        1,
        all,
        available(g.mask)
          .filter(isGood)
          .map(id => roles[id])
      )
    case ROLE.jeteurDeSorts:
      if (alive(g).length > 3) return ask('Maudire')
      return
    case ROLE.faconneurDeVisages:
      return ask('Transformer', 1, all, roleNames(g))
  }
}

function revive(g: Game, p: Player) {
  if (p.alive) return
  p.alive = true
  p.ghost = true
  p.extra = {good: good(p), fresh: g.turn}
  p.virgin = p.shot = false
  note(g, p, 'Tu reviens à la vie.')
  wake(g, p)
}

function strike(g: Game, p: Player, y: Player, force = false) {
  const e = g.ext!,
    a = g.players,
    j = a.indexOf(y),
    byDemon = demon(p)
  if (!y || !lives(y)) return
  if (!force) {
    if ((byDemon && (g.guard === j || works(g, y, ROLE.duellisteDuSeuil))) || survives(g, y)) {
      e.wrong.push(a.indexOf(p))
      return
    }
    if (byDemon && works(g, y, ROLE.regentDuCercle) && rand(3) !== 0) {
      const alt = pick(a.filter(z => z !== p && z !== y && power(z) !== ROLE.regentDuCercle))
      if (alt) {
        strike(g, p, alt)
        return
      }
    }
  }
  if (byDemon && p.role === ROLE.possesseur && !e.fang && outsider(y) && !survives(g, p)) {
    e.fang = true
    transform(g, y, ROLE.possesseur, false)
    kill(g, p)
    return
  }
  const sage = byDemon && shownPower(y) === ROLE.miroirBrise,
    clear = works(g, y, ROLE.miroirBrise) && !a.some(q => works(g, q, ROLE.caliceDuMensonge))
  dieFull(g, y, p === y, force)
  if (byDemon && p.role === ROLE.medaillonMaudit && minion(y)) {
    y.extra.kept = true
    const q = pick(neighbors(g, y))
    if (q) y.extra.source = a.indexOf(q)
  }
  if (sage) {
    const rest = shuffle(a.filter(z => z !== p && z !== y))
    note(
      g,
      y,
      'Démon · ' +
        shuffle(clear ? [p, rest[0]] : rest.slice(0, 2))
          .map(z => z.name)
          .join(' ou ')
    )
    if (!clear) e.wrong.push(j)
  }
  for (const z of a) if (byDemon && works(g, z, ROLE.frereDeSang) && z.extra.child === j && !survives(g, z)) kill(g, z)
}

export function actNight(g: Game, p: Player, pr: Prompt, targets: number[], option: string, skip: boolean) {
  const e = g.ext!,
    a = g.players,
    i = a.indexOf(p),
    [j, k] = targets,
    y = a[j],
    z = a[k],
    id = roles.indexOf(option),
    r = shownPower(p)
  e.queue.shift()
  e.woke.push(i)
  if (e.barber && demon(p)) {
    e.barber = false
    if (!skip) {
      const yr = y.role,
        zr = z.role
      transform(g, y, zr)
      transform(g, z, yr)
      if (e.queue.includes(j) !== e.queue.includes(k)) e.queue = e.queue.map(t => (t === j ? k : t === k ? j : t))
    }
    return
  }
  if (skip) {
    if (r === ROLE.puitsDesTroisSoifs) p.extra.charged = true
    return
  }
  p.targets = targets
  if ([ROLE.scelleurDeNoms, ROLE.rappele, ROLE.veninAbsolu, ROLE.voleurDeDons, ROLE.miroirDesAlliances].includes(r)) p.extra.used = true
  if ([ROLE.sceauDuSilence, ROLE.notaireDesAmes].includes(r)) p.extra.last = j
  if (y) note(g, p, 'Choix · ' + targets.map(t => a[t].name).join(', ') + (option ? ' · ' + option : ''))
  // La triple attaque est dépensée même si un poison la fait échouer.
  if (r === ROLE.puitsDesTroisSoifs) p.extra.charged = false
  if (p.role === ROLE.fauxRevenant) {
    const boss = a.find(q => demon(q) && lives(q))
    if (boss) note(g, boss, 'Cibles du Faux revenant · ' + targets.map(t => a[t].name).join(', '))
    p.extra.charged = false
    return
  }
  const goon = targets.map(j => a[j]).find(q => works(g, q, ROLE.receptacle))
  if (goon && !e.goon) {
    e.goon = true
    goon.extra.good = good(p)
    p.extra.drunk = g.turn
    note(g, goon, good(goon) ? 'Tu rejoins le Bien.' : 'Tu rejoins le Mal.')
  }
  const ok = healthy(g, p)
  if (!ok) e.wrong.push(i)
  const vort = a.some(q => works(g, q, ROLE.caliceDuMensonge))
  if (r === ROLE.miroirDesAlliances) {
    const same = good(y) === good(z)
    note(g, p, 'Même camp · ' + ((vort ? !same : ok ? same : rand(2)) ? 'Oui' : 'Non'))
    return
  }
  if (r === ROLE.dernierTemoin) {
    note(g, p, y.name + ' · ' + roles[ok && !vort ? y.role : pick(available(g.mask).filter(l => l !== y.role))])
    return
  }
  if (!ok) return
  switch (r) {
    case ROLE.veilleurALaLanterne:
      g.guard = j
      break
    case ROLE.porteClef:
      g.master = j
      break
    case ROLE.distillateurDeBrume:
      g.poison = j
      break
    case ROLE.buveurDeBrume:
      ;(y !== p && townie(y) ? y : p).extra.drunk = g.turn
      break
    case ROLE.sceauDuSilence:
      if (demon(y)) {
        e.ban = j
        note(g, y, 'Sceau du silence · ' + p.name)
      }
      break
    case ROLE.parieurDesLimbes:
      if (y.role !== id) strike(g, p, p)
      break
    case ROLE.traceurDeCercle:
      e.inn = targets
      pick([y, z]).extra.drunk = g.turn
      break
    case ROLE.scelleurDeNoms:
      for (const q of a) if (q.role === id) q.extra.drunk = g.turn + 2
      break
    case ROLE.rappele:
      if (townie(y)) revive(g, y)
      break
    case ROLE.notaireDesAmes:
      e.law = j
      break
    case ROLE.veninAbsolu:
      strike(g, p, y, true)
      break
    case ROLE.creancierDesMorts: {
      const prev = a[e.poison]
      if (prev) strike(g, p, prev)
      e.poison = lives(p) ? j : -1
      break
    }
    case ROLE.devoreurDeLiens: {
      const back = pick((p.extra.previous || []).map(t => a[t]).filter(q => !q.alive && !demon(q)))
      if (back && rand(3) === 0) revive(g, back)
      p.extra.previous = targets
      for (const t of targets) strike(g, p, a[t])
      break
    }
    case ROLE.puitsDesTroisSoifs:
      p.extra.charged = false
      for (const t of targets) strike(g, p, a[t])
      break
    case ROLE.masqueCornu:
    case ROLE.princeDesOublies:
    case ROLE.fauxDefunt:
    case ROLE.medaillonMaudit:
    case ROLE.possesseur:
    case ROLE.caliceDuMensonge:
    case ROLE.linceulVivant:
      strike(g, p, y)
      break
    case ROLE.voleurDeCorps:
      if (demon(y)) {
        const team = good(p)
        transform(g, p, y.role, good(y))
        transform(g, y, ROLE.voleurDeCorps, team)
        y.extra.permanent = true
        e.queue = e.queue.filter(t => t !== j)
        e.queue.unshift(i)
      }
      break
    case ROLE.voleurDeDons:
      p.extra.ability = id
      p.extra.used = false
      p.extra.fresh = g.turn
      note(g, p, 'Pouvoir acquis · ' + roles[id])
      if (id !== ROLE.fauxRevenant) e.queue.unshift(i)
      break
    case ROLE.souffleurDeMensonges:
      y.extra.insane = id
      note(g, y, 'Demain, fais croire que tu es ' + roles[id] + '. Sinon, tu risques l’exécution.')
      break
    case ROLE.jeteurDeSorts:
      e.curse = j
      break
    case ROLE.faconneurDeVisages:
      if (!a.some(q => q.role === id)) {
        transform(g, y, id)
        if (demon(y)) {
          const old = a.find(q => q !== y && lives(q) && demon(q))
          if (old) dieFull(g, old, false, true)
        }
        wake(g, y, wakes.indexOf(ROLE.faconneurDeVisages))
      }
      break
  }
}

export function playFullNight(g: Game) {
  const a = g.players,
    e = g.ext!
  for (let guard = 0; guard < 100 && g.phase === 'Nuit'; guard++) {
    // Une victoire acquise pendant la nuit met fin à la séance tout de suite.
    if (result(g)) return
    if (waiting(g)) {
      if (!settled(g) || a.some(p => !p.bot && early(g, p))) return
      e.open = true
    }
    if (e.barber) {
      const boss = a.find(q => demon(q) && lives(q))
      if (boss && e.queue[0] !== a.indexOf(boss)) e.queue.unshift(a.indexOf(boss))
      if (!boss) e.barber = false
    }
    if (!e.queue.length) {
      if (!e.ended) {
        e.ended = true
        for (const j of e.moon.splice(0)) if (a[j]?.alive && !survives(g, a[j])) kill(g, a[j])
        if (e.gossip) {
          e.gossip = false
          const q = pick(alive(g))
          if (q && !survives(g, q)) kill(g, q)
        }
        const tink = a.find(p => works(g, p, ROLE.filBrise))
        if (tink && g.turn > 1 && rand(8) === 0 && !survives(g, tink)) kill(g, tink)
      }
      if (e.barber || e.queue.length) continue
      if (result(g)) return
      if (!settled(g)) return
      fullClues(g)
      return
    }
    const p = a[e.queue[0]],
      pr = nightPrompt(g, p)
    if (!pr || pr.people.length < pr.count) {
      e.queue.shift()
      continue
    }
    const plan = planned(g, p)
    if (plan && plan.id === pr.id && (plan.skip ? pr.optional : plan.targets.length === pr.count)) {
      delete e.plan![a.indexOf(p)]
      actNight(g, p, pr, plan.targets, plan.option, plan.skip)
      g.step++
      continue
    }
    // Une occasion facultative apparue en cours de nuit attendra la suivante : on ne réveille personne tout seul pour ça.
    if (!p.bot && e.plan && g.masked && pr.optional && pr.id !== 'barber') {
      e.queue.shift()
      continue
    }
    if (!p.bot) return
    const candidates =
      g.demo && g.practice >= 0 && g.turn === 1 && shownPower(p) === ROLE.voleurDeCorps ? pr.people.filter(j => a[j].bot) : pr.people
    const skip = pr.optional && rand(3) === 0
    if (!mixed(g) || pr.id === 'barber') actNight(g, p, pr, shuffle(candidates).slice(0, pr.count), pick(pr.options) || '', skip)
    else if (pr.options.length) {
      const {targets, option} = guess(g, p, pr.people, pr.options)
      actNight(g, p, pr, targets.slice(0, pr.count), option, skip)
    } else actNight(g, p, pr, aim(g, p, pr.people, pr.count), '', skip)
    g.step++
  }
}

function fullClues(g: Game) {
  const e = g.ext!,
    a = g.players,
    live = alive(g),
    pool = available(g.mask),
    first = g.turn === 1,
    vort = a.some(p => works(g, p, ROLE.caliceDuMensonge))
  const boss = a.find(p => demon(p) && lives(p))
  for (const p of a) {
    const r = shownPower(p),
      i = a.indexOf(p),
      [j, k] = p.targets,
      y = a[j],
      z = a[k]
    if (!p.alive && !p.extra.kept) continue
    const ok = healthy(g, p) && !(vort && townie(p))
    const say = (t: string) => {
      note(g, p, t)
      e.woke.push(i)
      if (!ok) e.wrong.push(i)
    }
    const num = (n: number, max: number) => String(ok ? n : (n + 1) % (Math.max(1, max) + 1))
    const yes = (b: boolean) => ((ok ? b : !b) ? 'Oui' : 'Non')
    const others = a.filter(q => q !== p)
    // Indice de départ : la première nuit, ou la nuit où l'on reçoit ce rôle.
    const start = first || p.extra.fresh === g.turn
    if (start && r <= 2) {
      const cat = ['Médium', 'Profane', 'Adepte'][r],
        group = others.filter(q => category(q.role) === cat)
      if (!group.length && ok) say('Aucun ' + cat + ' en jeu.')
      else {
        const q = pick(group) || pick(others),
          t = pick(others.filter(x => x !== q))
        const id = ok ? q.role : pick(pool.filter(l => category(l) === cat && l !== q.role && l !== t.role))
        say(shuffle([q.name, t.name]).join(' ou ') + ' : l’un des deux est ' + roles[id] + '.')
      }
    }
    if (start && r === ROLE.relieurDesAmes)
      say('Paires maléfiques · ' + num(a.filter((q, j) => !good(q) && !good(a[(j + 1) % a.length])).length, a.length))
    if (r === ROLE.radiesthesiste) {
      const h = live.indexOf(p)
      say(
        'Voisins maléfiques · ' +
          num([live[(h + 1) % live.length], live[(h + live.length - 1) % live.length]].filter(q => !good(q)).length, 2)
      )
    }
    if (r === ROLE.selenite && y && z) say('Démon parmi tes cibles ? ' + yes(p.targets.some(t => demon(a[t]) || t === g.red)))
    if (r === ROLE.masqueMortuaire && g.executed >= 0) {
      const id = a[g.executed].role
      say('Mort par exécution · ' + roles[ok ? id : pick(pool.filter(l => l !== id))])
    }
    if (r === ROLE.prestidigitateur)
      say(
        'Registre · ' +
          a
            .map(
              q => q.name + ' · ' + roles[ok ? q.role : pick(pool)] + (q.alive ? '' : ' †') + (ok && !healthy(g, q) ? ' (affaibli)' : '')
            )
            .join(' / ')
      )
    if (r === ROLE.penduleVivant && start && boss && !a.some(minion)) say('Aucun Adepte en jeu.')
    else if (r === ROLE.penduleVivant && start && boss) {
      const d = a.indexOf(boss)
      say(
        'Distance Démon / Adepte · ' +
          num(Math.min(...a.map((q, t) => (minion(q) ? Math.min(Math.abs(t - d), a.length - Math.abs(t - d)) : a.length))), a.length)
      )
    }
    if (r === ROLE.lecteurDeReflets && y)
      say(
        y.name +
          ' · ' +
          shuffle(
            [true, false].map(b => roles[ok && isGood(y.role) === b ? y.role : pick(pool.filter(l => isGood(l) === b && l !== y.role))])
          ).join(' ou ')
      )
    if (!first && r === ROLE.compteurDeTombes)
      say('Morts du Mal · ' + num(a.filter(q => !q.alive && !good(q)).length, a.length - live.length))
    if (!first && r === ROLE.jetonTemoin) say('Un Adepte a nommé ? ' + yes(g.minionNom))
    if (!first && r === ROLE.batonDesSuffrages) say('Un Démon a voté ? ' + yes(g.demonVote))
    if (r === ROLE.frereDeSang && p.extra.child === undefined) {
      const child = pick(others.filter(good)) || pick(others)
      p.extra.child = a.indexOf(child)
      say('Petit-enfant · ' + child.name + ' · ' + roles[ok ? child.role : pick(pool.filter(l => l !== child.role && isGood(l)))])
    }
    if (r === ROLE.princeDesOublies && start)
      say(
        'Profanes · ' +
          (a
            .filter(outsider)
            .map(q => roles[q.role])
            .join(', ') || 'aucun')
      )
    if (r === ROLE.devineurDeNoms && p.extra.guesses !== undefined) {
      say('Prédictions exactes · ' + num(p.extra.guesses, 5))
      delete p.extra.guesses
    }
    if (r === ROLE.doubleHostile && p.extra.twin === undefined) {
      const q = pick(others.filter(q => good(q) !== good(p)))
      if (q) {
        p.extra.twin = a.indexOf(q)
        say('Jumeau · ' + q.name + ' · ' + roles[q.role])
        note(g, q, 'Double hostile · ' + p.name)
      }
    }
  }
  for (const p of live) {
    const r = shownPower(p),
      ok = healthy(g, p) && !vort
    if (r === ROLE.numerologue) {
      const n = new Set(e.wrong).size
      note(g, p, 'Pouvoirs perturbés · ' + (ok ? n : n + 1))
      e.woke.push(a.indexOf(p))
    }
    if (r === ROLE.guetteurDesTranses && p.targets.length === 2) {
      const n = p.targets.filter(t => e.woke.includes(t)).length
      note(g, p, 'Réveils · ' + (ok ? n : (n + 1) % 3))
    }
  }
  e.wrong = []
  e.dayDeath = e.outDeath = g.demonVote = g.minionNom = false
  g.executed = -1
  phase(g, 'Réveil', 'Consultez votre carte en privé.')
}
