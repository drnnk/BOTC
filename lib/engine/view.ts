// Ce qu'un téléphone a le droit de savoir. Rien de secret ne doit sortir d'ici avant la fin.
import {ROLE, isGood} from '../script'
import {good, nightNews, type Game, type Player} from './state'
import {botTargets, morning} from './day'
import {aboard, armed, naming, scene, slots, together} from './masked'
import {planned, roleNames} from './night-full'
import {choices, need} from './night-basic'
import {actions} from './day-powers'
import {passed, talk} from './bots'
import {GATHER} from './settings'
import {canUndo} from './undo'

export function layout(g: Game) {
  return JSON.stringify(g.players.map(p => [p.name, p.place]))
}

export function view(g: Game, x: Player, notice = '') {
  const a = g.players
  const end = g.phase === 'Épilogue',
    v = g.phase === 'Vote',
    nighttime = ['Nuit', 'Dernier regard'].includes(g.phase)
  const visible = (p: Player) => (nighttime && g.ext ? g.ext.before[a.indexOf(p)] : p.alive || (nighttime && a[g.dead] === p))
  return {
    // Comptes à rebours, en millisecondes. -1 : il n’y en a pas.
    call: g.call ? Math.max(0, g.call + GATHER - Date.now()) : -1,
    plea: ['Défense', 'Discussion'].includes(g.phase) ? Math.max(0, Date.now() - (g.began || Date.now())) : -1,
    // Ce qui rend les gestes identiques pour tous, voir masked.ts.
    go: !!g.masked && together(g),
    armed: a.filter(q => armed(g, q)).length,
    humans: a.filter(q => !q.bot).length,
    talk: talk(g),
    slots: slots(g),
    names: g.masked && nighttime && naming(g) ? roleNames(g) : [],
    smileys: (g.smileys || []).filter(e => e.at > Date.now() - 3000).map(e => ({n: e.n, i: e.i, wait: e.at - Date.now()})),
    places: g.places || 0,
    layout: g.places && g.phase === 'Salon' ? layout(g) : '',
    actions: g.ext ? actions(g, x) : [],
    host: a[0] === x,
    morning:
      g.ext && g.phase === 'Discussion' ? morning(g) : g.phase === 'Discussion' ? nightNews(g.dead >= 0 ? [a[g.dead].name] : []) : '',
    mask: g.mask ?? 0,
    votes: g.votes ?? [],
    botNom: g.demo && g.botNoms === 0 && botTargets(g).length > 0,
    readyCount: a.filter(p => passed(g, p)).length,
    notice,
    practice: g.practice ?? -1,
    needed: need(g, x),
    waiting: g.ext
      ? !g.masked && nighttime && g.ext.queue.indexOf(a.indexOf(x)) > 0
      : !g.masked &&
        nighttime &&
        !g.late &&
        g.turn > 1 &&
        g.phase === 'Nuit' &&
        x.alive &&
        [ROLE.selenite, ROLE.porteClef, ROLE.lecteur].includes(x.shown),
    phase: nighttime ? 'Nuit' : g.phase,
    turn: g.turn,
    news: g.news,
    step: g.step,
    remaining: 0, // attendu par les téléphones restés sur une version d’avant le 23 décembre 2026
    demo: g.demo,
    masked: !!g.masked,
    paper: !!g.paper,
    aboard: nighttime && g.masked ? a.filter(q => aboard(g, q)).length : 0,
    // Ce que tout le monde voit de chacun. Les rôles et les soupçons n’arrivent qu’à la fin.
    roster: a.map(q => ({
      hits: end ? q.hits || 0 : 0,
      hunches: end ? q.hunches || 0 : 0,
      pages: end ? q.pages || 0 : 0,
      smiles: end ? q.smiles || [] : [],
      path: end ? q.path || [] : [],
      good: end && good(q),
      place: q.place || 0,
      name: q.name,
      bot: q.bot && !g.demo,
      role: end ? q.role : -1,
      alive: visible(q),
      ready: q.ready,
      ghost: q.ghost,
      accused: q.accused,
      hand: v && q.hand,
      abstained: v && !g.demo && q.pass,
      counted: v && q.counted
    })),
    // Ce que ce joueur sait de lui-même. role : celui qu’il croit avoir.
    me: {
      name: x.name,
      undead: !!x.extra?.hidden,
      role: end ? x.role : x.shown,
      good: x.extra?.good ?? isGood(x.shown),
      alive: visible(x),
      notes: x.notes,
      ready: x.ready,
      pass: x.pass,
      hand: x.hand,
      ghost: x.ghost,
      counted: x.counted,
      nominated: x.nominated,
      shot: x.shot,
      rode: x.rode === g.turn,
      undo: canUndo(g, x),
      armed: armed(g, x),
      paged: x.paged === scene(g),
      pages: x.pages || 0,
      scene: scene(g),
      targets: nighttime ? (planned(g, x)?.targets || x.targets).map(j => a[j].name) : []
    },
    choices: choices(g, x),
    total: a.filter(visible).length,
    ghosts: end ? g.ghosts || 0 : 0,
    block: a[g.block]?.name || '',
    high: g.high,
    next: v ? a[(g.nom + 1 + g.cursor) % a.length].name : '',
    delay: v ? g.next - Date.now() : 0,
    started: v && g.cursor > 0,
    nom: a[g.nom]?.name || ''
  }
}

export type View = ReturnType<typeof view>
