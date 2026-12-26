// Point d’entrée : un geste arrive, la partie avance, la vue du joueur repart.
import {ROLE, available, validMask} from '../script'
import {deal} from './deal'
import {demon, seat, type Game} from './state'
import {pick, rand} from './random'
import {botAccuse, count, day, finishDay, hunch, nominate, openNominations, shoot, syncButler, trace, vote} from './day'
import {scene, settled} from './masked'
import {playFullNight} from './night-full'
import {choices, clues, lateNight, need, resolveNight} from './night-basic'
import {actions, autoDay, act} from './day-powers'
import {BURST, GATHER, isDay, smileys} from './settings'
import {accuse, aim, converse, fill, hurry, mixed, passed, plead} from './bots'
import {works} from './life'
import {canUndo, takeBack} from './undo'
import {layout, view} from './view'

function tick(g: Game) {
  const a = g.players,
    all = a.every(x => passed(g, x))
  if (!g.lead && ['Discussion', 'Nominations', 'Défense'].includes(g.phase) && a.some(x => !x.bot && x.pass)) g.lead = Date.now()
  if (g.masked && !g.demo && g.phase === 'Discussion')
    g.call = a.filter(x => passed(g, x)).length * 2 >= a.length ? g.call || Date.now() : 0
  const late = !!g.call && Date.now() >= g.call + GATHER
  switch (g.phase) {
    case 'Salon':
      if (a.length >= 5 && a.every(x => x.ready)) {
        if (g.places) {
          if (a.length !== g.places || a.some(p => !p.place) || new Set(a.map(p => p.place)).size !== a.length) break
          a.sort((p, q) => p.place - q.place)
        }
        deal(g)
      }
      break
    case 'Nuit':
    case 'Dernier regard':
      if (g.ext) {
        playFullNight(g)
        break
      }
      for (const x of a)
        if (x.bot) while (choices(g, x).length) x.targets.push(mixed(g) ? aim(g, x, choices(g, x), 1)[0] : pick(choices(g, x)))
      if (settled(g) && a.every(x => !choices(g, x).length)) {
        if (g.phase === 'Dernier regard') lateNight(g)
        else if (g.late) clues(g)
        else resolveNight(g)
      }
      break
    case 'Réveil':
      if (all) day(g)
      break
    case 'Discussion':
      if (g.ext) autoDay(g)
      if (mixed(g) && g.phase === 'Discussion') converse(g)
      if (g.phase === 'Discussion' && (all || late) && !g.players.some(p => p.extra?.publicChoice)) openNominations(g, true)
      break
    case 'Nominations':
      if (g.ext && a.some(p => p.extra.publicChoice)) {
        autoDay(g)
        if (a.some(p => p.extra.publicChoice) || g.phase !== 'Nominations') break
      }
      if (mixed(g)) {
        hurry(g)
        if (g.phase !== 'Nominations' || accuse(g, all)) break
      }
      if (all) {
        if (g.demo && g.botNoms === 0 && botAccuse(g)) return
        finishDay(g, a[g.block])
      }
      break
    case 'Défense':
      if (g.ext && a.some(p => p.extra.publicChoice)) {
        autoDay(g)
        if (a.some(p => p.extra.publicChoice) || g.phase !== 'Défense') break
      }
      if (mixed(g)) plead(g)
      if (all) vote(g)
      break
    case 'Vote':
      if (!g.demo) count(g)
  }
}

// Un smiley part sans nom et en retard : rien ne le relie au téléphone qu'on vient de toucher.
function fly(g: Game, i: number) {
  const t = Date.now()
  g.smileys = [...(g.smileys || []).filter(e => e.at > t - 6000), {n: (g.smileys?.at(-1)?.n || 0) + 1, i, at: t + 2000 + rand(3000)}]
}

// Les fantômes de l'hôtel : de temps en temps, un smiley de personne. Sans eux, un smiley que personne n'a l'air d'avoir envoyé
// trahirait quelqu'un qui relit sa carte en cachette. Plus la table est grande, plus ils sont fréquents : un par minute à cinq.
function haunt(g: Game) {
  if (!g.masked || g.lab || !isDay(g.phase)) {
    g.haunt = 0
    return
  }
  const t = Date.now(),
    next = () => t + Math.round((150000 + rand(300000)) / g.players.length)
  if (!g.haunt) g.haunt = next()
  else if (t >= g.haunt) {
    fly(g, rand(smileys.length))
    g.ghosts = (g.ghosts || 0) + 1
    g.haunt = next()
  }
}

export function run(g: Game, key: string, op: string, value: string, step: number) {
  const a = g.players
  for (const q of a) q.extra ??= {}
  let x = a.find(y => y.key === key)
  if (!x && op === 'join') {
    const name = value.trim()
    if (g.phase !== 'Salon' || a.length >= 15 || (g.demo && a.length)) throw Error('Table complète ou partie commencée.')
    if (!/^[\p{L}\p{N} .’_-]{1,12}$/u.test(name) || a.some(y => y.name.toLowerCase() === name.toLowerCase()))
      throw Error('Prénom invalide ou déjà pris.')
    x = seat(key, name)
    a.push(x)
    if (g.places) {
      g.places = Math.max(g.places, a.length)
      for (const q of a) q.ready = false
    }
    if (g.demo) for (const n of ['Iris', 'Basile', 'Lou', 'Sacha', 'Éloi', 'Maud']) a.push(seat(crypto.randomUUID(), n, true))
  }
  if (!x) throw Error('Place introuvable. Rejoins à nouveau la table.')
  if (op === 'leave' && g.phase === 'Salon') {
    g.players = a.filter(y => y.key !== key)
    if (g.places) for (const q of g.players) q.ready = false
    return {left: true}
  }
  if (!g.marks) g.marks = []
  if (g.phase === 'Vote') tick(g)
  const i = Number(value),
    y = a[i]
  // Ces deux gestes ne dépendent pas des actions des autres : ils passent même si la nuit a avancé entre-temps.
  if (g.masked && op === 'suspect' && scene(g) === `Nuit${g.turn}`) {
    const [turn, ...picks] = value.split(':').map(Number),
      seen = picks.map(j => a[j]),
      q = seen.find(p => p && demon(p)) || seen[0]
    if (turn !== g.turn || !seen.length || seen.some(p => !p || p === x)) throw Error('Choix invalide.')
    if (x.rode !== g.turn && !choices(g, x).length && !(g.ext && actions(g, x).length)) {
      x.rode = g.turn
      x.tally = [x.hunches || 0, x.hits || 0]
      hunch(g, x, q)
      trace(g, x, 'n', picks)
    }
  }
  if (op === 'undo' && value === scene(g) && canUndo(g, x)) takeBack(g, x)
  if (g.masked && op === 'armed' && value === scene(g)) x.armed = value
  if (op === 'smiley' && value.startsWith('auto:')) {
    // Carte refermée sans rien envoyer : un smiley part quand même. Lire sa carte et plaisanter se ressemblent, il y a toujours un alibi.
    const k = Number(value.slice(5))
    if (g.masked && isDay(g.phase) && Number.isInteger(k) && k >= 0 && k < smileys.length && (g.smileys || []).length < 40) {
      fly(g, k)
      g.ghosts = (g.ghosts || 0) + 1
    }
  } else if (op === 'smiley') {
    const t = Date.now(),
      sent = value.split(',').map(Number)
    if (
      !g.masked ||
      ['Salon', 'Épilogue'].includes(g.phase) ||
      !value ||
      sent.some(k => !Number.isInteger(k) || k < 0 || k >= smileys.length)
    )
      return view(g, x)
    if (t - (x.smiled || 0) >= 4500) {
      x.smiled = t
      x.burst = 0
    }
    if ((x.burst || 0) + sent.length > BURST) return view(g, x, BURST + ' smileys d’affilée, puis une petite pause.')
    x.burst = (x.burst || 0) + sent.length
    x.smiles = smileys.map((_, k) => (x!.smiles?.[k] || 0) + sent.filter(j => j === k).length)
    for (const k of sent) fly(g, k)
  }
  if (g.paper && op === 'page' && !['Salon', 'Épilogue'].includes(g.phase) && x.pages < 999) {
    x.pages = (x.pages || 0) + 1
    if (value === scene(g)) x.paged = value
  }
  if (step === g.step) {
    if (g.ext && op === 'action') act(g, x, value)
    if (g.phase === 'Salon' && g.places) {
      if (op === 'capacity' && x === a[0]) {
        if (!Number.isInteger(i) || i < Math.max(5, a.length) || i > 15) throw Error('Effectif invalide.')
        if (i !== g.places) {
          g.places = i
          for (const q of a) {
            if (q.place > i) q.place = 0
            q.ready = false
          }
        }
      }
      if (op === 'place') {
        if (!Number.isInteger(i) || String(i) !== value || i < 0 || i > g.places) throw Error('Place invalide.')
        if (i && a.some(q => q !== x && q.place === i)) throw Error('Cette place vient d’être prise.')
        if (x.place !== i) {
          x.place = i
          for (const q of a) q.ready = false
        }
      }
      if (op === 'ready' && (a.length !== g.places || a.some(p => !p.place) || value !== layout(g)))
        throw Error('Vérifie les places avant de confirmer.')
    }
    if (op === 'ready' && g.phase === 'Salon') x.ready = !x.ready
    if (op === 'bots' && g.phase === 'Salon' && x === a[0] && g.places > a.length) fill(g)
    if (op === 'extensions' && g.phase === 'Salon' && a[0] === x && String(i) === value && validMask(i) && g.mask !== i) {
      g.mask = i
      if (!available(i).includes(g.practice)) g.practice = -1
      for (const player of a) player.ready = player.bot
    }
    if (op === 'practice' && g.phase === 'Salon' && g.demo && Number.isInteger(i) && (i === -1 || available(g.mask).includes(i)))
      g.practice = i
    if (op === 'select') {
      const [picked, guess] = value.split('|'),
        targets = picked.split(',').map(Number)
      const eligible = choices(g, x)
      if (
        !value ||
        !eligible.length ||
        targets.length !== need(g, x) ||
        new Set(targets).size !== targets.length ||
        targets.some(t => !eligible.includes(t))
      )
        throw Error('Sélection invalide. Vérifie les cibles.')
      x.targets = targets
      x.pass = true
      x.rode = g.turn
      if (g.masked && guess) trace(g, x, 'n', guess.split(':').map(Number))
    }
    if (op === 'skip' && g.demo && g.phase === 'Nominations' && !x.bot) {
      g.botNoms = 1
      x.pass = true
    }
    if (op === 'pass' && ['Réveil', 'Discussion', 'Nominations', 'Défense'].includes(g.phase)) x.pass = value === 'yes'

    if (op === 'whisper' && g.masked && g.phase === 'Discussion') {
      if (!y || y === x) throw Error('Choix invalide.')
      x.whisper = i
      x.pass = true
    }
    if (op === 'nom' && g.phase === 'Nominations' && x.alive && !x.nominated && y && !y.accused) nominate(g, x, y)
    if (op === 'shot' && !g.ext?.delayed && ['Discussion', 'Nominations', 'Défense', 'Vote'].includes(g.phase) && x.alive && y && !x.shot) {
      shoot(g, x, y)
    }
    if (op === 'ballot' && g.demo && g.phase === 'Vote' && !x.bot && (value === 'yes' || value === 'no')) {
      if (!x.counted) {
        if (value === 'yes' && !x.alive && !x.ghost) return view(g, x, 'Tu as déjà utilisé ton vote de fantôme.')
        if (value === 'yes' && works(g, x, ROLE.porteClef) && !a[g.master]?.hand)
          return view(g, x, 'Ton maître ne vote pas. Tu dois t’abstenir.')
        x.hand = value === 'yes'
      }
      count(g)
    }
    if (op === 'hand' && !g.demo && g.phase === 'Vote' && !x.counted && (x.alive || x.ghost)) {
      if (!x.hand && works(g, x, ROLE.porteClef) && !a[g.master]?.hand) return view(g, x, 'Ton maître doit d’abord lever la main.')
      x.hand = !x.hand
      x.pass = false
      syncButler(g)
    }
    if (op === 'abstain' && !g.demo && g.phase === 'Vote' && !x.counted && (x.alive || x.ghost)) {
      x.hand = false
      x.pass = true
      syncButler(g)
    }
  }
  tick(g)
  // Resolve any automatic night steps in the same response, stopping for real choices.
  if (g.ext && g.phase === 'Nuit') playFullNight(g)
  for (let k = 0; !g.ext && k < 4 && ['Nuit', 'Dernier regard'].includes(g.phase); k++) {
    if (a.some(z => !z.bot && choices(g, z).length)) break
    const prev = g.step
    tick(g)
    if (prev === g.step) break
  }
  haunt(g)
  return view(g, x)
}
