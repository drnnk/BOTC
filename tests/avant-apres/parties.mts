// Rejoue les mêmes parties, avec le même hasard et la même horloge, et résume chaque instant par une empreinte.
// usage : tsx parties.mts <dossier du code> <part> <parts> <parties par réglage>. SANS=a,b ignore des champs retirés exprès.
import {createHash} from 'node:crypto'
const [dir, part, parts, N] = [process.argv[2], ...process.argv.slice(3).map(Number)]
let seed = 1,
  clock = 1.8e12
const next = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return (t ^ (t >>> 14)) >>> 0
}
let mine = 1
const R = (n: number) => {
  mine = (Math.imul(mine, 1103515245) + 12345) >>> 0
  return Math.floor((mine / 4294967296) * n)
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
Math.random = () => next() / 4294967296
const G = (await import(dir + '/lib/game.ts')) as any,
  S = (await import(dir + '/lib/script.ts')) as any
const {game, run, localViews, localMove, testTable} = G
const SANS = (process.env.SANS || '').split(',')
const canon = (v: any): any =>
  Array.isArray(v)
    ? v.map(canon)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.keys(v)
            .filter(k => !SANS.includes(k))
            .sort()
            .map(k => [k, canon(v[k])])
        )
      : v
const J = (v: any) => JSON.stringify(canon(v))
const pick = (a: any[]) => a[R(a.length)],
  mel = (a: any[]) => {
    const b = [...a]
    for (let i = b.length - 1; i > 0; i--) {
      const j = R(i + 1)
      ;[b[i], b[j]] = [b[j], b[i]]
    }
    return b
  }
let job = 0,
  total = 0,
  ops = 0,
  fin = 0,
  errs: Record<string, number> = {},
  vus = new Set<string>(),
  roles = new Set<number>()
const modes = ['masque', 'ancien', 'gazette', 'demo', 'labo', 'places']
const masks = [...S.presets.map((p: any) => p.mask), 'x', 'y', 'z']
for (const mode of modes)
  for (const m0 of masks)
    for (let n = 5; n <= 15; n++)
      for (let k = 0; k < N; k++) {
        if (job++ % parts !== part) continue
        seed = job * 7919
        mine = job * 104729
        clock = 1.8e12 + job * 1e6
        ids = 0
        // Un masque au hasard : n'importe quel mélange de rôles.
        const mask = typeof m0 === 'number' ? m0 : S.flag + Math.floor(Math.random() * S.flag)
        const h = createHash('sha256'),
          demo = mode === 'demo'
        let g: any
        const mix = (x: any) => h.update(typeof x === 'string' ? x : J(x))
        const go = (f: () => any) => {
          ops++
          clock += R(4) ? R(4000) : R(70000)
          try {
            mix(f() ?? '')
          } catch (e: any) {
            mix('!' + e.message)
            errs[e.message] = (errs[e.message] || 0) + 1
          }
          mix(g)
        }
        if (mode === 'labo' || (mode === 'places' && k % 2)) g = testTable(n, mask, mode === 'places')
        else {
          g = game(demo, mask, mode === 'places' ? 5 : 0)
          g.masked = mode !== 'ancien' && !(demo && k % 2)
          g.paper = mode === 'gazette'
          for (let i = 0; i < (demo ? 1 : n); i++) go(() => run(g, 'k' + i, 'join', 'P' + i, g.step))
          if (demo && R(2)) go(() => run(g, 'k0', 'practice', String(R(74) - 1), g.step))
        }
        const lab = !!g.lab
        if (mode === 'places') {
          for (const [i, p] of g.players.entries()) go(() => run(g, p.key, 'place', String(i + 1), g.step))
          if (!lab) go(() => run(g, 'k0', 'capacity', String(n), g.step))
          for (const [i, p] of g.players.entries()) go(() => run(g, p.key, 'place', String(i + 1), g.step))
        }
        if (g.phase === 'Salon')
          for (const p of [...g.players]) if (!p.bot) go(() => run(g, p.key, 'ready', localViews(g)[0].layout, g.step))
        let guard = 0
        const send = (i: number, op: string, v = '') =>
          go(() => (lab ? localMove(g, i, op, v) : run(g, g.players[i].key, op, v, R(40) ? g.step : g.step - 1)))
        while (g.phase !== 'Épilogue' && guard++ < 900) {
          const V = localViews(g)
          if (guard % 4 === 0) mix(V)
          vus.add(g.phase)
          const humans = g.players.map((_: any, i: number) => i).filter((i: number) => !g.players[i].bot),
            i = pick(humans),
            v = V[i],
            p = g.players[i],
            r = R(100)
          if (r < 3) {
            send(
              i,
              pick([
                'shot',
                'nom',
                'whisper',
                'suspect',
                'action',
                'select',
                'ballot',
                'pass',
                'ready',
                'leave',
                'bidon',
                'capacity',
                'place',
                'extensions'
              ]),
              pick(['', '0', '1', '-1', '99', '1,2', '{"id":"n5"}', 'yes', '1:2'])
            )
            continue
          }
          if (r < 6 && ['Discussion', 'Nominations', 'Défense'].includes(g.phase) && p.alive) {
            send(i, 'shot', String(R(n)))
            continue
          }
          if (r < 9) {
            send(i, 'smiley', String(R(6)))
            continue
          }
          if (r < 12) {
            send(i, 'armed', v.me.scene)
            continue
          }
          if (r < 16 && g.paper) {
            send(i, 'page', v.me.scene)
            continue
          }
          const other = () => (i + 1 + R(g.players.length - 1)) % g.players.length
          if (v.choices.length) send(i, 'select', mel(v.choices).slice(0, v.needed).join(',') + (R(2) ? '|' + other() : ''))
          else if (v.actions.length && (g.phase === 'Nuit' || R(3) === 0 || v.actions[0].id === 'last')) {
            const q = pick(v.actions)
            send(
              i,
              'action',
              JSON.stringify({
                id: q.id,
                targets: mel(q.people).slice(0, q.count),
                option: q.options.length ? pick(q.options) : '',
                skip: q.optional && !R(2),
                ...(R(2) ? {guess: [other()]} : {})
              })
            )
          } else if (v.phase === 'Nuit') {
            if (g.masked && !v.me.rode) send(i, 'suspect', g.turn + ':' + other())
            else if (g.paper && !v.me.paged) send(i, 'page', v.me.scene)
            else send(i, '')
          } else if (g.phase === 'Vote') {
            if (demo) send(i, 'ballot', pick(['yes', 'no']))
            else if (lab && !R(6)) send(i, 'countAll')
            else send(i, pick(['hand', 'hand', 'abstain', '']))
          } else if (g.phase === 'Nominations' && R(6) === 0) send(i, 'nom', String(R(g.players.length)))
          else if (g.phase === 'Nominations' && demo && !R(3)) send(i, 'skip')
          else if (g.phase === 'Discussion' && g.masked && !R(2)) send(i, 'whisper', String(other()))
          else if (!v.me.pass) send(i, 'pass', 'yes')
          else if (!R(20)) send(i, 'pass', 'no')
          else send(i, '')
        }
        mix(localViews(g))
        for (const p of g.players) roles.add(p.role)
        if (g.phase === 'Épilogue') fin++
        total++
        console.log(job, mode, String(m0).slice(0, 18), n, g.phase, guard, h.digest('hex').slice(0, 24))
      }
console.error(
  'parties',
  total,
  'finies',
  fin,
  'gestes',
  ops,
  'phases',
  [...vus].join(),
  'rôles',
  roles.size,
  'erreurs',
  Object.keys(errs).length
)
if (part === 0) console.error(errs)
