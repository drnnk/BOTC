// Test PC : plusieurs joueurs sur un seul écran. Rien de tout ça n’est accessible par le réseau.
import {game, type Game} from './state'
import {count} from './day'
import {run} from './play'
import {view} from './view'

export function testTable(size: number, mask: number, placement = false) {
  if (!Number.isInteger(size) || size < 5 || size > 15) throw Error('Effectif invalide')
  const g = game(false, mask, placement ? size : 0)
  // Le Test PC suit les règles des vraies parties, sans la durée minimale : rien n'y redemande l'heure.
  g.masked = g.lab = true
  const names = ['Iris', 'Basile', 'Lou', 'Sacha', 'Éloi', 'Maud', 'Noé', 'Lise', 'Hugo', 'Emma', 'Jade', 'Paul', 'Zoé', 'Axel', 'Inès']
  for (let i = 0; i < size; i++) run(g, String(i), 'join', names[i], g.step)
  if (!placement) for (const p of g.players) run(g, p.key, 'ready', '', g.step)
  return g
}

export function localViews(g: Game) {
  return g.players.map(p => ({...view(g, p), room: 'TEST'}))
}

export function localMove(g: Game, i: number, op: string, value = '', step = g.step) {
  if (step !== g.step) return ''
  if (g.phase === 'Vote') {
    g.next = Number.MAX_SAFE_INTEGER
    if (op === 'countAll') {
      g.next = 0
      count(g)
      return ''
    }
  }
  const response = run(g, g.players[i].key, op, value, step)
  // No timer here: the last answer closes the vote.
  if (g.phase === 'Vote' && (op === 'hand' || op === 'abstain') && g.players.every(p => p.hand || p.pass || (!p.alive && !p.ghost))) {
    g.next = 0
    count(g)
  }
  if (g.phase === 'Vote') g.next = Number.MAX_SAFE_INTEGER
  return 'notice' in response ? response.notice : ''
}
