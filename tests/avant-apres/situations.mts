// Fabrique des situations de jeu variées avec l'ANCIEN moteur : chaque écran sera ensuite affiché par l'ancienne et la nouvelle appli.
import {mkdirSync, writeFileSync} from 'node:fs'
let seed = 7,
  clock = 1.8e12
const next = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return (t ^ (t >>> 14)) >>> 0
}
let ids = 0
Object.defineProperty(globalThis, 'crypto', {
  value: {
    getRandomValues: (a: any) => {
      for (let i = 0; i < a.length; i++) a[i] = next()
      return a
    },
    randomUUID: () => 'uuid-' + ids++
  }
})
Date.now = () => clock
const G = (await import(process.env.AVANT + '/lib/game.ts')) as any,
  S = (await import(process.env.AVANT + '/lib/script.ts')) as any
const R = (n: number) => next() % n,
  pick = (a: any[]) => a[R(a.length)],
  mel = (a: any[]) => {
    const b = [...a]
    for (let i = b.length - 1; i > 0; i--) {
      const j = R(i + 1)
      ;[b[i], b[j]] = [b[j], b[i]]
    }
    return b
  }
const {game, run, localViews, testTable} = G,
  out: any[] = [],
  seen = new Map<string, number>()
const noms = ['Iris', 'Basile', 'Lou', 'Sacha', 'Éloi', 'Maud', 'Noé', 'Lise', 'Hugo', 'Emma', 'Jade', 'Paul', 'Zoé', 'Axel', 'Inès']
function garde(g: any, tag: string, max = 1) {
  const V = localViews(g)
  for (const i of mel(g.players.map((_: any, i: number) => i))) {
    if (g.players[i].bot) continue
    const v = V[i],
      me = v.me,
      suspense = v.choices.length || v.actions.length ? 'pouvoir' : 'sans'
    const key = [
      tag,
      v.phase,
      v.phase === 'Nuit' && v.turn === 1 ? 1 : 2,
      me.good ? 'bien' : 'mal',
      me.alive ? '' : 'mort',
      v.phase === 'Nuit' ? suspense + (me.rode ? 'fait' : '') : '',
      v.votes.length && v.phase === 'Nominations' ? 'vote' : '',
      v.actions.some((q: any) => q.id === 'last') ? 'last' : ''
    ].join('|')
    const n = seen.get(key) || 0
    if (n >= max) continue
    seen.set(key, n + 1)
    out.push({
      nom: key + '#' + n,
      n: g.players.length,
      view: structuredClone({...v, room: 'ABCDEF1'}),
      table: g.lab && n === 0 ? structuredClone(g) : undefined,
      seat: i
    })
  }
}
for (const [z, pr] of S.presets.entries())
  for (const [mode, sizes] of [
    ['masque', [5, 9]],
    ['labo', [5, 7, 13]],
    ['ancien', [7]],
    ['gazette', [6]],
    ['demo', [7]]
  ] as [string, number[]][])
    for (const n of sizes)
      for (let k = 0; k < (mode === 'masque' ? 3 : 2); k++) {
        clock = 1.8e12
        let g: any
        if (mode === 'labo') g = testTable(n, pr.mask)
        else {
          g = game(mode === 'demo', pr.mask, 0)
          g.masked = mode !== 'ancien'
          g.paper = mode === 'gazette'
          for (let i = 0; i < (mode === 'demo' ? 1 : n); i++) run(g, 'k' + i, 'join', mode === 'demo' ? 'Moi' : noms[i], g.step)
          for (const p of [...g.players]) if (!p.bot) run(g, p.key, 'ready', '', g.step)
        }
        const tag = mode + (mode === 'masque' || mode === 'labo' ? z + '-' + n : z)
        let guard = 0
        while (g.phase !== 'Épilogue' && guard++ < 700) {
          clock += 11000
          garde(g, tag)
          const V = localViews(g),
            h = g.players.map((_: any, i: number) => i).filter((i: number) => !g.players[i].bot),
            todo = h.filter(
              (i: number) =>
                V[i].choices.length ||
                V[i].actions.some((q: any) => q.id === 'last') ||
                (g.phase === 'Nuit' && (V[i].actions.length || (g.masked && !V[i].me.rode))) ||
                (g.phase !== 'Nuit' && !V[i].me.pass)
            ),
            i = pick(todo.length ? todo : h),
            v = V[i],
            p = g.players[i],
            o = (i + 1 + R(g.players.length - 1)) % g.players.length
          const send = (op: string, val = '') => {
            try {
              run(g, p.key, op, val, g.step)
            } catch {}
          }
          if (!R(12)) send('smiley', String(R(6)))
          if (v.choices.length) send('select', mel(v.choices).slice(0, v.needed).join(',') + '|' + o)
          else if (v.actions.length && (g.phase === 'Nuit' || v.actions[0].id === 'last' || !R(4))) {
            const q = pick(v.actions)
            send(
              'action',
              JSON.stringify({
                id: q.id,
                targets: mel(q.people).slice(0, q.count),
                option: q.options.length ? pick(q.options) : '',
                skip: q.optional && !R(3),
                guess: [o]
              })
            )
          } else if (g.phase === 'Nuit') {
            if (g.paper) send('page', v.me.scene)
            send('suspect', g.turn + ':' + o)
          } else if (g.phase === 'Vote') {
            if (mode === 'demo') send('ballot', pick(['yes', 'no']))
            else {
              send(pick(['hand', 'abstain']))
              if (!R(4)) {
                g.next = 0
                send('')
              }
            }
          } else if (g.phase === 'Nominations' && !R(3)) send('nom', String(R(g.players.length)))
          else if (g.phase === 'Discussion' && g.masked && !R(2)) send('whisper', String(o))
          else if (!R(9) && g.phase !== 'Réveil') send('shot', String(o))
          else {
            if (g.paper) send('page', v.me.scene)
            send('pass', 'yes')
          }
        }
        garde(g, tag)
      }
// Le salon : hôte, invité, place prise ou non, démo.
for (const [q, n, places] of [
  [0, 1, 7],
  [1, 4, 7],
  [2, 7, 7],
  [3, 5, 5]
]) {
  const g = game(false, S.presets[q].mask, places)
  g.masked = true
  for (let i = 0; i < n; i++) run(g, 'k' + i, 'join', noms[i], g.step)
  if (q > 1) for (let i = 0; i < n; i++) run(g, 'k' + i, 'place', String(i + 1), g.step)
  if (q === 3) run(g, 'k0', 'ready', localViews(g)[0].layout, g.step)
  if (q === 1) run(g, 'k1', 'place', '3', g.step)
  for (const i of n > 1 ? [0, 1] : [0])
    out.push({nom: 'salon' + q + (i ? 'invité' : 'hôte'), n, seat: i, view: {...localViews(g)[i], room: 'ABCDEF1'}})
}
{
  const g = game(true, 4, 0)
  g.masked = true
  run(g, 'k0', 'join', 'Moi', g.step)
  out.push({nom: 'salon-demo', n: 7, seat: 0, view: {...localViews(g)[0], room: 'ABCDEF1'}})
}
{
  const g = testTable(8, S.presets[2].mask, true)
  out.push({nom: 'salon-labo', n: 8, seat: 0, view: {}, table: structuredClone(g)})
}
mkdirSync('/tmp/mystique', {recursive: true})
writeFileSync('/tmp/mystique/situations.json', JSON.stringify(out))
const par: Record<string, number> = {}
for (const x of out) {
  const k = x.nom.split('|')[1] || 'salon'
  par[k] = (par[k] || 0) + 1
}
console.log(out.length, 'situations', par, 'tables labo', out.filter(x => x.table).length)
