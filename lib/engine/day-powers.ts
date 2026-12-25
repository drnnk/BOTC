// Pouvoirs utilisés en plein jour (niveaux supérieurs), et tout ce qui arrive par le bouton « action ».
import {ROLE, available, roles} from '../script'
import {demon, good, note, outsider, power, minion, shownPower, townie, win, type Game, type Player} from './state'
import {finger, mixed} from './bots'
import {ids, shuffle, pick} from './random'
import {endFullDay, trace} from './day'
import {night} from './night'
import {actNight, early, nightPrompt, prompt, roleNames, waiting, type Prompt} from './night-full'
import {healthy, works} from './life'

export function actions(g: Game, p: Player): Prompt[] {
  if (g.phase === 'Nuit') {
    const q = waiting(g) ? early(g, p) : nightPrompt(g, p)
    return q ? [q] : []
  }
  if (!['Discussion', 'Nominations', 'Défense'].includes(g.phase)) return []
  const a = g.players,
    r = shownPower(p),
    all = ids(a.length),
    out: Prompt[] = []
  if (p.extra.publicChoice)
    return [
      prompt(
        g,
        p,
        'last',
        'Désigne un joueur vivant devant tout le monde',
        1,
        all.filter(j => a[j].alive)
      )
    ]
  if (!p.alive || g.ext!.delayed) return []
  const facts = ['est du Mal', 'est le Démon', 'est un Adepte', 'est un Profane', 'est un Médium']
  if (r === ROLE.doubleVerre && p.extra.seen !== g.turn) out.push(prompt(g, p, 'savant', 'Lire mes deux informations du jour'))
  if (r === ROLE.puitsDesReponses && !p.extra.used) out.push(prompt(g, p, 'artist', 'Ma question secrète : ce joueur…', 1, all, facts))
  if (available(g.mask).includes(ROLE.porteParoleDesMorts) && p.extra.acted !== g.turn)
    out.push(prompt(g, p, 'gossip', 'Porte-Parole des morts · affirme quelque chose devant tout le monde, ou bluffe', 1, all, facts))
  if (available(g.mask).includes(ROLE.devineurDeNoms) && g.turn === 1 && (p.extra.guessCount || 0) < 5)
    out.push(prompt(g, p, 'guess', 'Devineur de noms · devine un rôle devant tout le monde, ou bluffe', 1, all, roleNames(g)))
  if ((r === ROLE.secretVivant || p.extra.insane !== undefined) && p.extra.notice !== g.turn)
    out.push(prompt(g, p, 'mad', r === ROLE.secretVivant ? 'J’ai fait croire que j’étais Profane' : 'Je n’ai pas joué le rôle imposé'))
  return out
}

export function act(g: Game, p: Player, value: string) {
  const a = g.players,
    e = g.ext!,
    data = JSON.parse(value),
    pr = actions(g, p).find(q => q.id === data.id)
  if (!pr) throw Error('Cette action n’est plus disponible.')
  const t: number[] = data.targets,
    option: string = data.option,
    skip = data.skip === true
  if (
    skip
      ? !pr.optional
      : !Array.isArray(t) ||
        t.length !== pr.count ||
        new Set(t).size !== t.length ||
        !t.every(j => pr.people.includes(j)) ||
        !(pr.options.length ? pr.options.includes(option) : option === '')
  )
    throw Error('Choix invalide.')
  if (waiting(g)) {
    const i = a.indexOf(p)
    // Le Voleur de dons joue en premier et ne touche que lui : il peut enchaîner tout de suite avec le pouvoir emprunté.
    if (shownPower(p) === ROLE.voleurDeDons && e.queue[0] === i && !skip) actNight(g, p, pr, [], option, false)
    else e.plan![i] = {id: pr.id, targets: skip ? [] : t, option: skip ? '' : option, skip}
    if (!early(g, p)) {
      p.rode = g.turn
      if (Array.isArray(data.guess)) trace(g, p, 'n', data.guess.map(Number))
    }
    return
  }
  if (g.phase === 'Nuit') {
    actNight(g, p, pr, t, option, skip)
    p.rode = g.turn
    g.step++
    return
  }
  const y = a[t[0]],
    ok = healthy(g, p),
    r = power(p),
    vort = a.some(q => works(g, q, ROLE.caliceDuMensonge))
  const fact = y && [!good(y), demon(y), minion(y), outsider(y), townie(y)][pr.options.indexOf(option)]
  switch (pr.id) {
    case 'last':
      g.news.push(p.name + ' désigne ' + y.name + '.')
      if (p.extra.publicChoice === ROLE.voeuFatal && !good(y)) win(g, good(p), 'Le Vœu fatal a choisi le Mal.')
      if (p.extra.publicChoice === ROLE.caliceFunebre && good(y)) e.moon.push(t[0])
      delete p.extra.publicChoice
      break
    case 'artist':
      p.extra.used = true
      note(g, p, y.name + ' ' + option + ' ? ' + ((ok && !vort ? fact : !fact) ? 'Oui' : 'Non'))
      break
    case 'savant': {
      const pair = shuffle(a).slice(0, 2)
      note(
        g,
        p,
        'Double Verre · ' +
          shuffle(pair.map((q, j) => q.name + (good(q) === (ok && !vort && j === 0) ? ' est du Bien' : ' est du Mal'))).join(' / ')
      )
      p.extra.seen = g.turn
      break
    }
    case 'gossip':
      p.extra.acted = g.turn
      g.news.push(p.name + ' déclare que ' + y.name + ' ' + option + '.')
      if (r === ROLE.porteParoleDesMorts && ok && fact) e.gossip = true
      break
    case 'guess':
      p.extra.guessCount = (p.extra.guessCount || 0) + 1
      g.news.push(p.name + ' prédit · ' + y.name + ' — ' + option)
      if (r === ROLE.devineurDeNoms) p.extra.guesses = (p.extra.guesses || 0) + Number(y.role === roles.indexOf(option))
      break
    case 'mad':
      p.extra.notice = g.turn
      if ((r === ROLE.secretVivant && ok) || p.extra.insane !== undefined) endFullDay(g, p)
      break
  }
}

export function autoDay(g: Game) {
  for (const p of g.players)
    if (p.bot && p.extra.publicChoice && ['Discussion', 'Nominations', 'Défense'].includes(g.phase)) {
      const pr = actions(g, p)[0]
      if (pr?.people.length)
        act(g, p, JSON.stringify({id: 'last', targets: [mixed(g) ? finger(g, p, pr.people) : pick(pr.people)], option: ''}))
    }
  if (g.phase === 'Discussion' && g.ext!.delayed && !g.players.some(q => q.extra.publicChoice)) night(g)
}
