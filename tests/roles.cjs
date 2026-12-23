const {game, run} = require('../lib/game.ts'),
  {roles, distribution} = require('../lib/script.ts')
const assert = require('node:assert/strict'),
  {test} = require('node:test')
let now = 1000000
Date.now = () => now
let g, a
function call(i = 0, op = '', val = '') {
  return run(g, 'k' + i, op, String(val), g.step)
}
function board(rs, turn = 1) {
  g = game()
  rs.forEach((r, i) => call(i, 'join', 'P' + i))
  a = g.players
  a.forEach((p, i) => {
    p.role = p.shown = rs[i]
    p.ready = true
  })
  g.turn = turn
  g.step = 1
  g.phase = 'Nuit'
}
function resolve(plan = {}) {
  a.forEach((x, i) => (x.targets = plan[i] ?? []))
  return call()
}
function voteend() {
  now += 90000
  return call()
}
function pass() {
  const prev = g.step
  for (let i = 0; i < a.length && prev === g.step; i++) call(i, 'pass', 'yes')
}
function msg(i) {
  return a[i].notes.join(' ')
}
function role(i, fn) {
  test(roles[i], fn)
}
role(0, () => {
  board([0, 11, 13, 19, 21])
  resolve({2: [1]})
  assert.match(msg(0), /P1/)
  assert.match(msg(0), /Duelliste du seuil/)
})
role(1, () => {
  board([1, 0, 3, 19, 21])
  resolve()
  assert.match(msg(0), /Aucun Profane/)
  board([1, 0, 14, 19, 21])
  a[2].shown = 11
  resolve()
  assert.match(msg(0), /Égaré/)
})
role(2, () => {
  board([2, 0, 3, 19, 21])
  resolve()
  assert.match(msg(0), /Globe noir/)
  assert.match(msg(0), /P3/)
})
role(3, () => {
  board([21, 19, 3, 4, 0, 20])
  resolve()
  assert.match(msg(2), /: 2$/)
})
role(4, () => {
  board([4, 0, 19, 21, 6, 7], 2)
  a[5].alive = false
  resolve({3: [1]})
  assert.match(msg(0), /: 1$/)
})
role(5, () => {
  board([5, 3, 11, 19, 21])
  g.red = 2
  assert(call().choices.includes(0))
  for (const v of ['0', '0,0', '1,6', '1,2,3']) assert.throws(() => call(0, 'select', v))
  call(0, 'select', '0,1')
  assert.match(msg(0), /Non$/)
  board([5, 11, 3, 20, 21], 2)
  resolve({4: [4]})
  assert.equal(a[3].role, 21)
  call(0, 'select', '0,4')
  assert.match(msg(0), /Oui$/)
})
role(6, () => {
  board([6, 14, 11, 19, 21], 2)
  a[1].alive = false
  a[1].shown = 4
  g.executed = 1
  resolve({4: [2]})
  assert.match(msg(0), /Égaré/)
  board([6, 3, 11, 19, 21], 2)
  resolve({4: [1]})
  assert.equal(msg(0), '')
})
role(7, () => {
  board([7, 3, 11, 19, 21])
  assert.deepEqual(call().choices, [])
  board([7, 3, 11, 19, 21], 2)
  assert(!call().choices.includes(0))
  resolve({0: [4], 4: [4]})
  assert(a[4].alive)
})
role(8, () => {
  board([8, 3, 11, 19, 21], 2)
  a[1].alive = false
  resolve({4: [0]})
  assert.equal(g.phase, 'Dernier regard')
  call(0, 'select', 1)
  assert.match(msg(0), /Relieur des âmes/)
})
role(9, () => {
  board([9, 0, 3, 17, 21])
  g.phase = 'Nominations'
  call(1, 'nom', 0)
  assert(!a[1].alive)
  board([9, 0, 3, 17, 21])
  g.phase = 'Nominations'
  g.poison = 0
  call(1, 'nom', 0)
  assert(a[1].alive && a[0].virgin)
})
role(10, () => {
  board([10, 0, 3, 17, 21])
  g.phase = 'Nominations'
  call(1, 'nom', 3)
  pass()
  assert.equal(g.phase, 'Vote')
  call(0, 'shot', 4)
  assert(!a[4].alive)
  board([10, 0, 3, 17, 21])
  g.phase = 'Discussion'
  g.poison = 0
  call(0, 'shot', 4)
  g.poison = -1
  call(0, 'shot', 4)
  assert(a[4].alive && a[0].shot)
})
role(11, () => {
  board([11, 0, 3, 17, 21], 2)
  resolve({3: [1], 4: [0]})
  assert(a[0].alive)
  board([11, 0, 3, 17, 21], 2)
  resolve({3: [0], 4: [0]})
  assert(!a[0].alive)
})
role(12, () => {
  board([12, 11, 0, 19, 21])
  a[1].alive = a[2].alive = false
  g.phase = 'Nominations'
  pass()
  assert.match(g.news.at(-1), /Bien/)
  board([12, 11, 0, 17, 21])
  a[1].alive = a[2].alive = false
  g.poison = 0
  g.phase = 'Nominations'
  pass()
  assert.equal(g.phase, 'Nuit')
})
role(13, () => {
  board([13, 1, 3, 19, 21])
  assert(!call().choices.includes(0))
  resolve({0: [1]})
  g.phase = 'Nominations'
  call(2, 'nom', 0)
  pass()
  call(0, 'hand')
  assert(!a[0].hand)
  call(1, 'hand')
  call(0, 'hand')
  assert(a[0].hand)
  call(1, 'hand')
  assert(!a[0].hand)
  a[0].alive = false
  call(0, 'hand')
  voteend()
  assert(!a[0].ghost)
})
role(14, () => {
  board([14, 9, 3, 19, 21])
  a[0].shown = 10
  assert.equal(call().me.role, 10)
  g.phase = 'Nominations'
  call(0, 'shot', 4)
  assert(a[4].alive)
  call(0, 'nom', 1)
  assert(a[0].alive)
})
role(15, () => {
  board([10, 15, 6, 19, 21])
  g.phase = 'Discussion'
  let random = crypto.getRandomValues
  try {
    crypto.getRandomValues = x => x.fill(0)
    call(0, 'shot', 1)
    assert(!a[1].alive)
    assert.equal(g.phase, 'Discussion')
  } finally {
    crypto.getRandomValues = random
  }
})
role(16, () => {
  for (const bad of [false, true]) {
    board([16, 1, 3, 17, 21])
    g.phase = 'Nominations'
    g.block = 0
    if (bad) g.poison = 0
    pass()
    assert.equal(g.phase, bad ? 'Nuit' : 'Épilogue')
  }
})
role(17, () => {
  for (const target of [3, 4]) {
    board([4, 0, 3, 17, 21], 2)
    resolve({3: [0], 4: [target]})
    assert.equal(g.poison, -1)
  }
  board([4, 0, 3, 17, 21], 2)
  resolve({3: [4], 4: [0]})
  assert(a[0].alive)
})
role(18, () => {
  board([18, 9, 13, 3, 21])
  resolve({2: [3]})
  assert.match(msg(0), /P3 : Relieur des âmes .maître./)
})
role(19, () => {
  g = game(true)
  call(0, 'join', 'Moi')
  call(0, 'practice', 19)
  call(0, 'ready')
  assert.equal(g.players.filter(x => x.role >= 13 && x.role <= 16).length, 2)
})
role(20, () => {
  for (const [size, poison, heir] of [
    [5, false, true],
    [4, false, false],
    [5, true, false]
  ]) {
    board([10, 0, 3, 20, 21])
    if (size === 4) a[1].alive = false
    if (poison) g.poison = 3
    g.phase = 'Discussion'
    call(0, 'shot', 4)
    assert.equal(a[3].role === 21, heir)
  }
})
role(21, () => {
  board([0, 1, 3, 19, 21])
  assert(!call(4).choices.length)
  board([0, 1, 3, 19, 21], 2)
  a[1].alive = false
  resolve({4: [1]})
  assert.equal(g.dead, -1)
  board([0, 1, 3, 19, 21], 2)
  resolve({4: [4]})
  assert.equal(a[3].role, 21)
})
test('22 rôles en démo', () => {
  for (let i = 0; i < 22; i++) {
    g = game(true)
    call(0, 'join', 'Moi')
    call(0, 'practice', i)
    const v = call(0, 'ready')
    assert.equal(g.players[0].role, i)
    assert(v.roster.every(x => x.role === -1))
    assert(i !== 14 || v.me.role < 13)
  }
})
test('Passage collectif sans minuterie et annulation', () => {
  board([0, 1, 3, 19, 21])
  resolve()
  for (const phase of ['Réveil', 'Discussion', 'Nominations']) {
    assert.equal(g.phase, phase)
    for (let i = 0; i < 4; i++) call(i, 'pass', 'yes')
    now += 900000
    assert.equal(call().phase, phase)
    call(0, 'pass', 'no')
    call(4, 'pass', 'yes')
    assert.equal(call().phase, phase)
    call(0, 'pass', 'yes')
  }
  assert.equal(g.turn, 2)
})
test('440 simulations de 5 à 15 joueurs', () => {
  for (let n = 5; n <= 15; n++)
    for (let r = 0; r < 40; r++) {
      g = game()
      a = g.players
      for (let i = 0; i < n; i++) call(i, 'join', 'P' + i)
      for (let i = 0; i < n; i++) call(i, 'ready')
      a = g.players
      assert.equal(new Set(a.map(x => x.shown)).size, n)
      for (let j = 0; j < 250 && g.phase !== 'Épilogue'; j++) {
        if (g.phase === 'Nuit' || g.phase === 'Dernier regard') {
          for (let i = 0; i < n; i++) {
            let v = call(i)
            if (v.choices.length) call(i, 'select', v.choices.slice(0, v.needed).join(','))
          }
        } else if (g.phase === 'Nominations' && !a.some(x => x.accused)) {
          let i = a.findIndex(x => x.alive)
          call(i, 'nom', i)
        } else if (g.phase === 'Vote') {
          a.forEach((_, i) => call(i, 'hand'))
          voteend()
        } else pass()
      }
      assert.equal(g.phase, 'Épilogue')
    }
})

function demoVote(dead = false) {
  g = game(true)
  call(0, 'join', 'Moi')
  a = g.players
  a.forEach((p, i) => (p.role = p.shown = i === 6 ? 21 : 1))
  a[0].alive = !dead
  g.turn = 1
  g.phase = 'Nominations'
  assert(call().botNom)
  if (dead) call(0, 'pass', 'yes')
  else call(0, 'nom', 6)
  assert.equal(g.phase, 'Défense')
  call(0, 'pass', 'yes')
  assert.equal(g.phase, 'Vote')
}
test('Démo : le vote attend même après rechargement', () => {
  demoVote()
  const step = g.step
  now += 90000
  g = JSON.parse(JSON.stringify(g))
  a = g.players
  assert.equal(call().phase, 'Vote')
  assert.equal(call(0, 'ballot', 'yes').phase, 'Nominations')
  assert(a[0].hand && a[0].counted)
  run(g, 'k0', 'ballot', 'no', step)
  assert(a[0].hand)
})
test('Démo : abstention et dernière voix', () => {
  demoVote(true)
  call(0, 'ballot', 'no')
  assert(a[0].ghost && !a[0].hand)
  demoVote(true)
  call(0, 'ballot', 'yes')
  assert(!a[0].ghost && a[0].hand)
  demoVote(true)
  a[0].ghost = false
  assert(call(0, 'ballot', 'yes').notice)
  assert.equal(call(0, 'ballot', 'no').phase, 'Nominations')
  assert(!a[0].hand)
})
test('Démo : le Porte-Clef doit suivre son maître', () => {
  demoVote()
  a[0].role = a[0].shown = 13
  g.master = 1
  a[1].hand = false
  assert(call(0, 'ballot', 'yes').notice)
  assert.equal(g.phase, 'Vote')
  assert.equal(call(0, 'ballot', 'no').phase, 'Nominations')
})
test('Table multijoueur : décompte chronométré', () => {
  board([1, 0, 3, 17, 21])
  g.phase = 'Nominations'
  call(0, 'nom', 4)
  pass()
  call(0, 'ballot', 'yes')
  assert(!a[0].hand)
  call(0, 'hand')
  now += 7000
  call()
  assert(a[0].hand && a[0].counted)
  assert.equal(voteend().phase, 'Nominations')
})

test('Historique public : voix contre un mort, vote contre soi et abstention', () => {
  board([1, 0, 3, 17, 21])
  a[1].alive = false
  g.phase = 'Nominations'
  delete g.votes
  call(0, 'nom', 1)
  pass()
  call(0, 'hand')
  call(1, 'hand')
  assert.deepEqual(call().votes, [])
  voteend()
  assert.deepEqual(call().votes, [{day: 1, target: 1, voters: [0, 1]}])
  call(2, 'nom', 2)
  pass()
  voteend()
  assert.deepEqual(call().votes, [
    {day: 1, target: 1, voters: [0, 1]},
    {day: 1, target: 2, voters: []}
  ])
})

test('Choix des éditions, répartition, rôles absents privés', () => {
  const {available} = require('../lib/script.ts')
  for (let mask = 0; mask < 4; mask++) {
    for (let i = 22; i < 30; i++) {
      g = game(true, mask)
      call(0, 'join', 'Moi')
      const allowed = available(mask)
      assert.equal(call(0, 'practice', i).practice, allowed.includes(i) ? i : -1)
      call(0, 'ready')
      a = g.players
      if (allowed.includes(i)) assert.equal(a[0].role, i)
      assert(a.every(p => allowed.includes(p.role) && allowed.includes(p.shown)))
      const imp = a.findIndex(p => p.role === 21)
      const bluffs = msg(imp).split('Rôles absents de la partie : ')[1].split('.')[0].split(', ')
      assert.equal(new Set(bluffs).size, 3)
      for (const name of bluffs)
        assert(allowed.includes(roles.indexOf(name)) && !a.some(p => roles[p.role] === name || roles[p.shown] === name))
      assert(a.every((p, j) => j === imp || !msg(j).includes('Rôles absents')))
    }
  }
})
test('Miraculé, Gardien du cordon et Médaillon de grâce', () => {
  board([22, 23, 2, 19, 21], 2)
  g.mask = 1
  resolve({4: [0]})
  assert(a[0].alive && !g.foolUsed)
  a[1].alive = false
  g.phase = 'Nuit'
  g.late = false
  resolve({4: [0]})
  assert(a[0].alive && g.foolUsed)
  g.phase = 'Nuit'
  g.late = false
  resolve({4: [0]})
  assert(!a[0].alive)
  board([24, 2, 3, 19, 21])
  g.phase = 'Nominations'
  g.block = 4
  pass()
  assert(!a[4].alive)
})
test('Pendule vivant, Lecteur de reflets, Compteur de tombes, Jeton témoin et Bâton des suffrages', () => {
  board([25, 26, 27, 28, 29, 19, 21])
  g.mask = 2
  assert(!call(1).choices.includes(1))
  resolve({1: [6]})
  assert(msg(0).endsWith('1'))
  assert(msg(1).includes('Masque cornu'))
  g.phase = 'Nominations'
  call(5, 'nom', 5)
  pass()
  for (let i = 0; i < 7; i++) call(i, 'hand')
  voteend()
  pass()
  resolve({6: [0]})
  call(1, 'select', 2)
  assert(msg(2).endsWith('1'))
  assert(msg(3).endsWith('Oui'))
  assert(msg(4).endsWith('Oui'))
})

test('Carte des votes de 5 à 15 places, étiquettes hors des jetons', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {VoteMap} = require('../app/table/VoteMap.tsx')
  for (let n = 5; n <= 15; n++) {
    const roster = Array.from({length: n}, (_, i) => ({name: 'Passager' + i}))
    const html = renderToStaticMarkup(React.createElement(VoteMap, {roster, votes: [{day: 1, target: 0, voters: roster.map((_, j) => j)}]}))
    const dots = [...html.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
    const boxes = []
    for (const [, x, y, side, rest] of html.matchAll(/<text x="([^"]+)" y="([^"]+)" text-anchor="([^"]+)"([^>]*)/g)) {
      // Un prénom court garde sa largeur naturelle : au pire, toute la place prévue.
      const width = rest.match(/textLength="([^"]+)"/)?.[1] ?? (n >= 14 ? 56 : 66)
      const l = Number(x) - (side === 'end' ? +width : side === 'middle' ? +width / 2 : 0),
        r = l + Number(width),
        mid = Number(y) - 6
      for (const [, a, b] of dots) assert(Math.hypot(Math.max(l - a, 0, a - r), Math.max(0, Math.abs(b - mid) - 11)) >= 21)
      for (const [left, right, h] of boxes) assert(left >= r || right <= l || Math.abs(h - mid) >= 23)
      boxes.push([l, r, mid])
    }
    assert.equal(boxes.length, n)
    assert.equal(dots.length, n)
  }
})

test('Annonce du matin publique, cible du Masque cornu privée', () => {
  for (const r of [0, 11]) {
    board([r, 1, 3, 19, 21], 2)
    resolve({4: [0]})
    assert.equal(call().morning, '')
    assert(msg(4).includes('Cible : P0'))
    pass()
    for (let i = 0; i < 5; i++) assert.equal(call(i).morning, r ? 'La nuit n’a emporté personne.' : 'La nuit a emporté P0.')
  }
})

test('Passer sans nomination en solo, vivant ou mort', () => {
  for (const dead of [true, false]) {
    g = game(true)
    call(0, 'join', 'Moi')
    a = g.players
    a.forEach((p, i) => (p.role = p.shown = i === 6 ? 21 : 1))
    a[0].alive = !dead
    g.turn = 1
    g.phase = 'Nominations'
    call(0, 'skip')
    assert.equal(g.turn, 2)
    assert.equal(g.votes.length, 0)
    assert(g.news.includes('Aucune exécution.'))
  }
})
test('Salon sans limite : places, ordre et confirmation conservés', () => {
  g = game()
  for (let i = 0; i < 5; i++) call(i, 'join', 'P' + i)
  call(1, 'ready')
  now += 365 * 86400000
  call(0)
  g = JSON.parse(JSON.stringify(g))
  const v = call(1)
  assert.equal(v.me.ready, true)
  assert.deepEqual(
    v.roster.map(x => x.name),
    ['P0', 'P1', 'P2', 'P3', 'P4']
  )
  for (const i of [0, 2, 3, 4]) call(i, 'ready')
  assert.notEqual(g.phase, 'Salon')
})
test('Salon : seul un départ volontaire libère la place', () => {
  g = game()
  call(0, 'join', 'DT')
  call(1, 'join', 'Gvv')
  now += 31 * 86400000
  assert.equal(call(0).roster.length, 2)
  call(1, 'leave')
  assert.equal(call(0).roster.length, 1)
  assert.equal(call(1, 'join', 'Gvv').roster.length, 2)
})
test('Extensions partagées : seul le créateur peut modifier le salon', () => {
  g = game()
  call(0, 'join', 'DT')
  call(1, 'join', 'Gvv')
  assert(call().host)
  assert(!call(1).host)
  call(1, 'ready')
  call(1, 'extensions', 3)
  assert.equal(call().mask, 0)
  for (const i of [1, 3, 2, 0]) {
    call(0, 'extensions', i)
    assert.equal(call(1).mask, i)
  }
  assert(!call(1).me.ready)
  call(0, 'leave')
  assert(call(1).host)
})
test('Extensions solo : rôle retiré et verrouillage après lancement', () => {
  g = game(true)
  call(0, 'join', 'Moi')
  call(0, 'extensions', 3)
  call(0, 'practice', 26)
  assert.equal(call(0, 'extensions', 1).practice, -1)
  call(0, 'practice', 22)
  call(0, 'ready')
  assert.equal(g.players[0].role, 22)
  assert.equal(call(0, 'extensions', 0).mask, 1)
})
test('Toutes les combinaisons de rôles supplémentaires et compatibilité des salons', () => {
  const {available} = require('../lib/script.ts')
  for (const [old, bits] of [
    [0, 0],
    [1, 7],
    [2, 248],
    [3, 255]
  ])
    assert.deepEqual(available(old), available(256 + bits))
  for (let bits = 0; bits < 256; bits++) {
    const mask = 256 + bits,
      allowed = available(mask)
    for (let i = 0; i < 8; i++) assert.equal(allowed.includes(i + 22), !!(bits & (1 << i)))
    g = game(true, mask)
    call(0, 'join', 'Moi')
    call(0, 'ready')
    assert(g.players.every(p => allowed.includes(p.role) && allowed.includes(p.shown)))
  }
  g = game()
  call(0, 'join', 'DT')
  call(1, 'join', 'Gvv')
  call(0, 'extensions', 289)
  assert.equal(call(1).mask, 289)
  for (const i of [5, 255, 512, -1]) assert.equal(call(0, 'extensions', i).mask, 289)
  assert.equal(call(1, 'extensions', 511).mask, 289)
})
// Le texte tel qu'on le lit : chaque phrase est sur sa ligne, donc dans sa balise.
const seen = html =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
test('Guide public : seuls les pouvoirs activés sont affichés, indépendamment du tirage', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {RoleGuide} = require('../app/parts/RoleGuide.tsx'),
    {available, tasks} = require('../lib/script.ts')
  for (const mask of [0, 1, 2, 3, 289, 511])
    for (const compact of [false, true]) {
      const html = renderToStaticMarkup(React.createElement(RoleGuide, {mask, compact}))
      for (let i = 0; i < roles.length; i++) {
        assert.equal(html.includes('<strong>' + roles[i] + '</strong>'), available(mask).includes(i))
        if (available(mask).includes(i)) assert(seen(html).includes(tasks[i]), roles[i])
      }
    }
})

const mixed = require('../lib/script.ts'),
  full = 2 * mixed.flag - 1
function stepMix(i, opt = false) {
  const v = call(i),
    pr = v.actions[0]
  if (!pr) return
  return call(
    i,
    'action',
    JSON.stringify({id: pr.id, targets: pr.people.slice(0, pr.count), option: pr.options[0] || '', skip: opt && pr.optional})
  )
}
test('72 rôles : tirage individuel, choix et déroulement en solo', () => {
  assert.equal(mixed.available(full).length, 72)
  for (let r = 0; r < 72; r++) {
    g = game(true, full)
    call(0, 'join', 'Moi')
    call(0, 'practice', r)
    call(0, 'ready')
    a = g.players
    assert.equal(a[0].role, r, roles[r])
    for (let k = 0; k < 36 && g.phase !== 'Épilogue'; k++) {
      const v = call()
      if (v.actions.some(q => q.id === 'last') || g.phase === 'Nuit') {
        assert(v.actions.length, roles[r] + g.phase)
        stepMix(0)
      } else if (g.phase === 'Nominations') call(0, 'skip')
      else call(0, 'pass', 'yes')
    }
  }
})
test('Parties mixtes de 5 à 15 joueurs', () => {
  for (let n = 5; n <= 15; n++)
    for (let sample = 0; sample < 60; sample++) {
      g = game(false, full)
      a = g.players
      for (let i = 0; i < n; i++) call(i, 'join', 'P' + i)
      for (let i = 0; i < n; i++) call(i, 'ready')
      for (let k = 0; k < 55 && g.phase !== 'Épilogue'; k++) {
        const before = g.step
        if (['Défense', 'Nominations'].includes(g.phase) && a.some(p => p.extra.publicChoice)) {
          for (let i = 0; i < n && before === g.step; i++) if (a[i].extra.publicChoice) stepMix(i)
          if (before === g.step) pass()
        } else if (g.phase === 'Nuit' || g.phase === 'Discussion') {
          for (let i = 0; i < n && before === g.step; i++) {
            const v = call(i)
            if (v.actions.length && (g.phase === 'Nuit' || v.actions[0].id === 'last')) stepMix(i, sample % 2 === 0)
          }
          if (g.phase === 'Discussion') pass()
        } else if (g.phase === 'Nominations' && !a.some(p => p.accused)) {
          const i = a.findIndex(p => p.alive)
          call(i, 'nom', i)
        } else if (g.phase === 'Vote') {
          a.forEach((_, i) => call(i, 'hand'))
          voteend()
        } else pass()
        assert(g.step !== before || g.phase === 'Discussion', 'Blocage ' + g.phase + ' ' + a.map(p => p.role))
      }
    }
})

function setupMix(rs) {
  g = game(false, full)
  a = g.players
  rs.forEach((_, i) => call(i, 'join', 'P' + i))
  rs.forEach((_, i) => call(i, 'ready'))
  Object.assign(g, {phase: 'Nominations', turn: 1, block: -1, high: 0, poison: -1, guard: -1, executed: -1})
  Object.assign(g.ext, {goon: false, poison: -1, dayDeath: false, barber: false, moon: [], gossip: false, final: 0})
  a.forEach((p, i) =>
    Object.assign(p, {role: rs[i], shown: rs[i], extra: {}, alive: true, ghost: true, pass: false, notes: [], bot: false})
  )
}
function act(i, targets = [], option = '', skip = false) {
  const v = call(i),
    pr = v.actions[0]
  assert(pr, roles[a[i].role] + ' ' + g.phase)
  call(i, 'action', JSON.stringify({id: pr.id, targets, option, skip}))
}
test('Puits des trois soifs : charge, trois victimes et protection du Duelliste du seuil', () => {
  setupMix([50, 11, 0, 1, 2, 3, 19])
  pass()
  act(0, [], '', true)
  pass()
  pass()
  pass()
  assert.equal(call(0).actions[0].count, 3)
  act(0, [1, 2, 3])
  assert(a[1].alive && !a[2].alive && !a[3].alive)
  pass()
  assert(call().morning.includes('P2 et P3'))
})
test('Créancier des morts : poison puis mort différée', () => {
  setupMix([48, 11, 0, 1, 2, 3, 19])
  pass()
  act(0, [1])
  assert(a[1].alive)
  pass()
  pass()
  pass()
  act(0, [2])
  assert(!a[1].alive && a[2].alive)
})
test('Sceau du silence : le Démon ne joue pas et apprend la cible', () => {
  setupMix([21, 32, 0, 1, 19])
  pass()
  act(1, [0])
  assert.equal(g.phase, 'Réveil')
  assert(msg(0).includes('Sceau du silence'))
  pass()
  pass()
  pass()
  assert(!call(1).actions[0].people.includes(0))
})
test('Possesseur : saut sur un Profane', () => {
  setupMix([69, 16, 0, 1, 19])
  pass()
  act(0, [1])
  assert(!a[0].alive && a[1].alive && a[1].role === 69)
  assert(!call(1).me.good)
})
test('Faux défunt : survit à la première exécution puis meurt à la seconde', () => {
  setupMix([49, 0, 1, 2, 19])
  g.block = 0
  pass()
  assert(!a[0].alive && a[0].extra.hidden)
  pass()
  pass()
  g.block = 0
  pass()
  assert.equal(g.phase, 'Épilogue')
})
test('Calice du mensonge et Dernier recours : victoires différées', () => {
  setupMix([70, 0, 1, 2, 19])
  pass()
  assert.equal(g.phase, 'Épilogue')
  setupMix([21, 0, 1, 2, 47])
  g.block = 0
  pass()
  assert.equal(g.phase, 'Réveil')
  pass()
  pass()
  g.block = 2
  pass()
  assert.equal(g.phase, 'Épilogue')
  assert(g.news.at(-1).includes('Mal'))
})
test('Frère de sang et Miroir brisé : conséquences de l’attaque du Démon', () => {
  setupMix([21, 31, 59, 1, 19, 3, 4])
  a[1].extra.child = 2
  pass()
  act(0, [2])
  assert(!a[1].alive && !a[2].alive)
  assert(msg(2).includes('P0'))
})
test('Venin absolu traverse une protection, Rappelé ressuscite', () => {
  setupMix([21, 46, 39, 11, 0, 1, 2])
  pass()
  act(0, [3])
  act(1, [3])
  assert(!a[3].alive)
  act(2, [3])
  assert(a[3].alive)
})
test('Jeteur de sorts et nomination', () => {
  setupMix([21, 65, 11, 0, 1])
  pass()
  act(1, [3])
  act(0, [2])
  pass()
  pass()
  call(3, 'nom', 4)
  assert(!a[3].alive)
})

test('Charmeur prend le rôle et le camp du Démon', () => {
  setupMix([21, 53, 11, 0, 19])
  pass()
  act(1, [0])
  assert.equal(a[1].role, 21)
  assert(!call(1).me.good && call(0).me.good && a[0].extra.permanent)
  act(1, [2])
})
test('Façonneur de visages : rôle absent seulement, camp conservé', () => {
  setupMix([21, 66, 2, 0, 19])
  pass()
  act(1, [2], roles[44])
  assert.equal(a[2].role, 44)
  assert(call(2).me.good)
})
test('Médaillon maudit garde un Adepte actif et empoisonne un voisin', () => {
  setupMix([68, 65, 2, 0, 1])
  pass()
  act(1, [3])
  act(0, [1])
  assert(!a[1].alive && a[1].extra.kept)
  assert([2, 4].includes(a[1].extra.source))
  pass()
  pass()
  pass()
  assert.equal(call(1).actions[0].id, 'n65')
})
test('Faux revenant croit être Démon, véritable Démon averti', () => {
  setupMix([21, 41, 11, 0, 19])
  a[1].shown = 21
  pass()
  act(1, [3])
  assert(msg(0).includes('Faux revenant'))
  assert(a[3].alive)
  act(0, [2])
})
test('Réceptacle : seule la première cible change son camp', () => {
  setupMix([21, 40, 0, 1, 19])
  pass()
  act(0, [1])
  assert(!call(1).me.good && a[1].alive)
})
test('Parieur des limbes et Guetteur des transes : réveils, mort et deux choix distincts', () => {
  setupMix([21, 34, 33, 11, 19])
  pass()
  act(1, [0], roles[11])
  act(0, [3])
  assert(!a[1].alive)
  assert(!call(2).actions[0].people.includes(1))
  act(2, [0, 3])
  assert(msg(2).includes('Réveils · 1'))
})
test('Avocat et Coupe du deuil à l’exécution', () => {
  setupMix([21, 44, 38, 11, 19])
  pass()
  act(1, [0])
  act(0, [3])
  pass()
  pass()
  g.block = 0
  pass()
  assert(a[0].alive)
  act(1, [3])
  act(0, [3])
  pass()
  pass()
  g.block = 4
  pass()
  assert.equal(a[0].extra.drunk, g.turn)
})
test('Permutateur et Dévoreur de liens : deux attaques puis échange', () => {
  setupMix([51, 61, 3, 11, 19, 0, 1])
  pass()
  act(0, [1, 2])
  assert.equal(call(0).actions[0].count, 2)
  act(0, [5, 6])
  assert.equal(a[5].role, 1)
  assert(!a[1].alive && !a[2].alive)
})
test('Double hostile : victoire du Bien suspendue', () => {
  setupMix([21, 67, 0, 1, 2])
  a[1].extra.twin = 2
  g.block = 0
  pass()
  assert.equal(g.phase, 'Réveil')
  pass()
  pass()
  g.block = 2
  pass()
  assert(g.news.at(-1).includes('Mal'))
})
test('Calice funèbre et Vœu fatal : désignation après exécution', () => {
  for (const r of [42, 62]) {
    setupMix([21, r, 0, 1, 2, 19])
    g.block = 1
    pass()
    assert.equal(call(1).actions[0].id, 'last')
    act(1, [r === 42 ? 2 : 0])
    if (r === 42) {
      act(0, [3])
      assert(!a[2].alive)
    } else assert.equal(g.phase, 'Épilogue')
  }
})

test('Difficulté : 72 pouvoirs classés, 4 niveaux et tirages de 5 à 15', () => {
  assert.equal(mixed.difficulty.length, 72)
  for (let i = 0; i < 72; i++) assert(mixed.levelName(i))
  for (const [index, {mask}] of mixed.presets.entries()) {
    assert.equal(mixed.presetIndex(mask), index)
    const pool = mixed.available(mask)
    if (index === 2) assert(pool.every(i => mixed.difficulty[i] <= 3))
    for (let n = 5; n <= 15; n++)
      for (let sample = 0; sample < 12; sample++) {
        g = game()
        a = g.players
        for (let i = 0; i < n; i++) call(i, 'join', 'P' + i)
        call(0, 'extensions', mask)
        assert.equal(call(1).mask, mask)
        for (let i = 0; i < n; i++) call(i, 'ready')
        assert.equal(new Set(a.map(p => p.role)).size, n)
        assert(a.every(p => pool.includes(p.role) && pool.includes(p.shown)))
        assert.equal(a.filter(p => mixed.category(p.role) === 'Démon').length, 1)
        if (index === 1) {
          assert.equal(pool.length, 32)
          assert(a.some(p => mixed.intermediate.includes(p.role)))
        }
        if (index > 0) {
          assert(a.some(p => [0, 2, 3, 4, 5, 25, 26].includes(p.role)))
          if (n < 7) assert(!a.some(p => [19, 45, 46, 50, 51, 69].includes(p.role)))
        }
        if (index === 0) {
          for (const group of [
            [0, 2, 3],
            [4, 5],
            [7, 10, 11]
          ])
            assert(a.some(p => group.includes(p.role)))
          if (a.some(p => p.role === 14)) assert(n === 15 && !a.some(p => p.role === 18))
        }
      }
  }
})

test('Progression : niveaux emboîtés et deux notes pour chaque personnage', () => {
  const packs = mixed.presets.map(p => mixed.available(p.mask))
  assert.equal(packs[3].length, 72)
  for (let i = 0; i < 72; i++) {
    for (const ratings of [mixed.difficulty, mixed.impact]) assert([1, 2, 3, 4].includes(ratings[i]))
    if (mixed.impact[i] === 4) assert(!packs[2].includes(i))
  }
  for (let i = 1; i < 4; i++) assert(packs[i - 1].every(id => packs[i].includes(id)))
  assert.deepEqual(
    packs[1].slice(22).sort((a, b) => a - b),
    [22, 23, 25, 27, 28, 29, 31, 46, 56, 65]
  )
})
test('Test PC : 5 à 15 sièges humains indépendants et vote manuel', () => {
  const {testTable, localMove, localViews} = require('../lib/game.ts')
  for (let n = 5; n <= 15; n++) {
    const t = testTable(n, 4)
    assert.equal(t.players.length, n)
    assert(t.players.every(p => !p.bot))
    const each = () => localViews(t)
    assert.equal(new Set(each().map(v => v.me.name)).size, n)
    assert(each().every(v => v.roster.every(p => p.role === -1)))
    for (let j = 0; j < 20 && t.phase === 'Nuit'; j++) {
      // Tout le monde a le même panneau : une cible pour certains, un soupçon pour les autres.
      const i = each().findIndex(v => !v.me.rode)
      assert(i >= 0)
      const v = each()[i]
      if (v.choices.length) localMove(t, i, 'select', v.choices.slice(0, v.needed).join(','))
      else localMove(t, i, 'suspect', v.turn + ':' + ((i + 1) % n))
    }
    const advance = () => {
      const step = t.step
      for (let i = 0; i < n; i++) localMove(t, i, 'pass', 'yes', step)
    }
    assert.equal(t.phase, 'Réveil')
    localMove(t, 0, 'pass', 'yes')
    assert(each()[0].me.pass && !each()[1].me.pass)
    localMove(t, 0, 'pass', 'no')
    advance()
    advance()
    assert.equal(t.phase, 'Nominations')
    localMove(t, 0, 'nom', String(t.players.findIndex((p, i) => i > 0 && p.role !== 9)))
    advance()
    assert.equal(t.phase, 'Vote')
    now += 600000
    const i = t.players.findIndex(p => p.role !== 13)
    localMove(t, i, 'hand')
    assert.equal(t.phase, 'Vote')
    assert.equal(each().filter(v => v.me.hand).length, 1)
    localMove(t, 0, 'countAll')
    assert.deepEqual(t.votes[0].voters, [i])
    assert.equal(t.phase, 'Nominations')
  }
})

test('Les 72 pouvoirs proposent une identité unique dans le cercle', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {Power} = require('../app/parts/RoleGuide.tsx'),
    {powers} = require('../lib/script.ts')
  assert.equal(powers.length, 72)
  assert.equal(new Set(powers.map(x => x.name)).size, 72)

  for (const [i, p] of powers.entries()) {
    const html = renderToStaticMarkup(React.createElement(Power, {i}))
    assert(seen(html).includes(p.fr), roles[i])
  }
})

test('Placement sur le plateau : ordre choisi avant la distribution de 5 à 15', () => {
  const {testTable, localViews, localMove} = require('../lib/game.ts')
  for (let n = 5; n <= 15; n++) {
    const t = testTable(n, n % 2 ? 0 : full, true)
    assert.equal(t.phase, 'Salon')
    for (let i = 0; i < n; i++) localMove(t, i, 'place', String(n - i))
    const before = localViews(t)[0]
    assert(before.roster.every(p => p.role === -1))
    assert.throws(() => localMove(t, 0, 'place', '1'), /prise/)
    for (let i = 0; i < n; i++) localMove(t, i, 'ready', before.layout)
    assert.notEqual(t.phase, 'Salon')
    assert.deepEqual(
      t.players.map(p => p.name),
      before.roster.map(p => p.name).reverse()
    )
    assert.deepEqual(
      t.players.map(p => p.place),
      Array.from({length: n}, (_, i) => i + 1)
    )
  }
})
test('Salon : libération, concurrence, confirmations et taille de la table', () => {
  const {testTable, localViews, localMove} = require('../lib/game.ts')
  const t = testTable(5, 0, true)
  const move = (i, op, v) => localMove(t, i, op, String(v))
  for (let i = 0; i < 5; i++) move(i, 'place', i + 1)
  const old = localViews(t)[0].layout
  move(1, 'ready', old)
  move(2, 'place', 0)
  assert(t.players.every(p => !p.ready))
  assert.throws(() => move(1, 'ready', old), /Vérifie/)
  move(1, 'place', 3)
  move(2, 'place', 2)
  assert.throws(() => move(1, 'ready', old), /Vérifie/)
  move(2, 'capacity', 7)
  assert.equal(t.places, 5)
  move(0, 'capacity', 7)
  move(1, 'place', 7)
  move(0, 'capacity', 5)
  assert.equal(t.players[1].place, 0)
  assert.throws(() => move(1, 'place', 6), /invalide/)
  move(1, 'leave', '')
  assert.equal(t.players.length, 4)
})

test('Fiche des Passagers et jetons de vie publics', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {TravellerSheet, TownSquare} = require('../app/table/Seating.tsx')
  const expected = ['3011', '3111', '5011', '5111', '5211', '7021', '7121', '7221', '9031', '9131', '9231']
  for (let n = 5; n <= 15; n++) {
    const html = renderToStaticMarkup(React.createElement(TravellerSheet, {size: n}))
    const cells = [...html.matchAll(/<td class="current">(\d+)<\/td>/g)].map(m => Number(m[1]))
    assert.deepEqual(cells, distribution(n))
    assert.equal(cells.join(''), expected[n - 5])
  }
  const people = [0, 1, 2, 3, 4].map(i => ({name: 'P' + i, alive: i > 1, ghost: i !== 0, role: 'secret'}))
  const html = renderToStaticMarkup(React.createElement(TownSquare, {people, name: 'P0'}))
  assert(!html.includes('secret'))
  assert(
    html.includes('P0 · Parmi les morts, plus de voix') && html.includes('P1 · Parmi les morts, une voix') && html.includes('P2 · En vie')
  )
})
test('Chaque carte présente son propre texte sans lien externe', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {Power} = require('../app/parts/RoleGuide.tsx')
  for (let i = 0; i < 72; i++) assert.doesNotMatch(renderToStaticMarkup(React.createElement(Power, {i})), /href=|lang="en"/)
})
test('Guide de première partie : parcours, confidentialité et modes de vote', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {Guide, PrivateGuide, lesson} = require('../app/parts/Guide.tsx')
  const {testTable, localViews} = require('../lib/game.ts')
  const s = localViews(testTable(7, 0, true))[0]
  for (const mode of ['', 'join', 'create']) assert(lesson(mode).length >= 3)
  for (const phase of ['Salon', 'Nuit', 'Réveil', 'Discussion', 'Nominations', 'Défense', 'Vote', 'Épilogue']) {
    s.phase = phase
    const steps = lesson('', s)
    assert(steps.filter(Boolean).length >= 4, phase)
    const html = renderToStaticMarkup(React.createElement(Guide, {state: s}))
    assert(html.includes('Comment faire ?'))
    s.me.notes = ['INDICE_PRIVÉ']
    s.me.role = 2
    assert.deepEqual(lesson('', s), steps)
    assert(!html.includes('INDICE_PRIVÉ'))
  }
  s.phase = 'Vote'
  assert(lesson('', s).join(' ').includes('4 voix'))
  assert(lesson('', s, true).join(' ').includes('Compter les voix'))
  s.demo = true
  assert(lesson('', s).join(' ').includes('abstenir'))
  s.me.alive = false
  s.me.ghost = false
  assert(lesson('', s)[0].includes('Voir le résultat'))
  assert(renderToStaticMarkup(React.createElement(PrivateGuide, {state: s})).includes('Comment jouer ma carte'))
  const {Power} = require('../app/parts/RoleGuide.tsx')
  assert(renderToStaticMarkup(React.createElement(Power, {i: s.me.role, privateCard: true})).includes('Distillateur de brume'))
})
test('Les 72 exemples sont fictifs, accessibles dans les fiches et les cartes', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {Power} = require('../app/parts/RoleGuide.tsx'),
    {examples} = require('../lib/examples.ts')
  assert.deepEqual(Object.keys(examples).sort(), [...roles].sort())
  for (const [i, name] of roles.entries())
    for (const privateCard of [true, false]) {
      const html = renderToStaticMarkup(React.createElement(Power, {i, privateCard}))
      assert(html.includes('Exemple fictif') && seen(html).includes(seen(examples[name])), name)
    }
  const {situations} = require('../lib/situations.ts')
  for (const id of ['accueil', 'create', 'join', 'Salon', 'Nuit', 'Réveil', 'Discussion', 'Nominations', 'Défense', 'Vote', 'Épilogue'])
    assert(situations[id]?.length > 70, id)
})
test('Tiroir : suit les allers-retours et reste dans les limites', () => {
  const {drawerPosition: p} = require('../app/card/motion.ts')
  assert.deepEqual(
    [0, 630, 160, 590, 990, -20].map(y => p(0, y, 800)),
    [0, 0.7875, 0.2, 0.7375, 1, 0]
  )
  assert.equal(p(1, -600, 800), 0.25)
})
test('Tiroir : sans élan, un tiers du chemin suffit dans les deux sens', () => {
  const {drawerOpens: open} = require('../app/card/motion.ts')
  assert.equal(open(0.32), false)
  assert.equal(open(0.34), true)
  assert.equal(open(0.68, 1), true)
  assert.equal(open(0.65, 1), false)
})
test('Tiroir : un coup de pouce décide seul, même court', () => {
  const {drawerOpens: open, flickSpeed} = require('../app/card/motion.ts')
  const swipe = (from, to, ms) => {
    const n = 8
    return Array.from({length: n + 1}, (_, i) => ({t: (i * ms) / n, y: from + ((to - from) * i) / n}))
  }
  const up = flickSpeed(swipe(760, 700, 80), 80),
    down = flickSpeed(swipe(60, 120, 80), 80)
  assert(Math.abs(up - 0.75) < 0.01 && Math.abs(down + 0.75) < 0.01)
  assert.equal(open(0.08, 0, up), true)
  assert.equal(open(0.92, 1, down), false)
  // Monté presque en haut, puis rejeté vers le bas : le dernier geste compte.
  assert.equal(open(0.6, 0, down), false)
  assert.equal(open(0.4, 1, up), true)
  // Geste mou, qui ralentit avant de lâcher : relevé sur un écran tactile.
  const soft = [
    [0, 770],
    [13, 756],
    [47, 742],
    [98, 728],
    [133, 714],
    [167, 700],
    [197, 700]
  ].map(([t, y]) => ({t, y}))
  assert.equal(open(0.09, 0, flickSpeed(soft, 197)), true)
  // Doigt arrêté avant de lâcher, glissé lent ou simple frôlement : pas d'élan.
  assert.equal(flickSpeed(swipe(760, 700, 80), 400), 0)
  assert.equal(open(0.08, 0, flickSpeed(swipe(760, 700, 600), 600)), false)
  assert.equal(flickSpeed(swipe(760, 750, 10), 10), 0)
})
test('Même bouton et même aide publique avec ou sans action secrète', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {lesson} = require('../app/parts/Guide.tsx'),
    {HoldCard} = require('../app/card/HoldCard.tsx')
  const {localViews, testTable} = require('../lib/game.ts')
  const v = localViews(testTable(7, 0, true))[0]
  for (const phase of ['Nuit', 'Discussion', 'Nominations', 'Défense']) {
    const base = {...v, phase, actions: [], choices: [], waiting: false}
    assert.deepEqual(lesson('', base), lesson('', {...base, actions: [{id: 'last'}], choices: [1], waiting: true}))
  }
  const render = onChoose => renderToStaticMarkup(React.createElement(HoldCard, {onChoose, onRead: () => {}}, 'secret'))
  assert.equal(
    render(undefined),
    render(() => {})
  )
  assert(!render(() => {}).includes('secret'))
  assert(render(() => {}).includes('<span>Glisse vers le haut pour voir ta carte</span>'))
})
test('Salon : 72 lames distinctes dans un seul fichier, aucun rôle sur le plateau', () => {
  const React = (global.React = require('react')),
    {renderToStaticMarkup} = require('react-dom/server')
  const {Arcane, cardName, arcana} = require('../app/parts/Tarot.tsx'),
    {Salon} = require('../app/table/Dial.tsx')
  const sprite = require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/tirage.svg'), 'utf8')
  assert.equal(new Set(roles.map((_, i) => cardName(i))).size, 72)
  assert.equal((sprite.match(/<symbol /g) || []).length, 78)
  for (let i = 0; i < 72; i++) {
    assert(sprite.includes('id="t' + arcana(i) + '"'))
    assert(renderToStaticMarkup(React.createElement(Arcane, {i})).includes('tirage.svg#t' + arcana(i)))
  }
  for (let n = 5; n <= 15; n++) {
    const people = Array.from({length: n}, (_, i) => ({name: 'P' + i, alive: i > 1, ghost: i === 0, role: 'PRIVÉ', hand: false}))
    const html = renderToStaticMarkup(React.createElement(Salon, {people, name: 'P0', title: 'Nuit 1', nom: '', vote: false, day: false}))
    assert(!html.includes('PRIVÉ') && !html.includes('NaN'))
    assert.equal((html.match(/<title>/g) || []).length, n)
  }
})

test('Démo : les bots varient leurs cibles, même après rechargement', () => {
  for (let trial = 0; trial < 100; trial++) {
    g = game(true)
    call(0, 'join', 'Moi')
    g.players.forEach((p, i) => (p.role = p.shown = i === 6 ? 21 : 1))
    const seen = []
    for (let turn = 1; turn <= 14; turn++) {
      g = JSON.parse(JSON.stringify(g))
      a = g.players
      g.phase = 'Nominations'
      g.turn = turn
      g.botNoms = 0
      a.forEach(p => {
        p.pass = p.accused = p.nominated = false
      })
      call(0, 'pass', 'yes')
      assert.equal(g.phase, 'Défense')
      assert(!a[g.nom].nominated)
      if (turn === 1) assert.notEqual(g.nom, 0)
      seen.push(g.nom)
    }
    for (let i = 0; i <= 7; i++) assert.equal(new Set(seen.slice(i, i + 7)).size, 7)
  }
})

test('Simulateur : cinq tiroirs, départs, vitesses et rebonds distincts', () => {
  const {drawerMotion} = require('../app/card/motion.ts')
  const timings = Array.from({length: 5}, (_, i) => drawerMotion(i))
  for (const k of ['pace', 'delay', 'bounce']) assert.equal(new Set(timings.map(m => m[k])).size, 5)
  assert(timings.every(m => m.delay < 250 && m.bounce < 60))
})
test('Tiroir : chute balistique droite, trois rebonds décroissants', () => {
  const {drawerFall} = require('../app/card/motion.ts')
  for (const from of [0, 400, 520, 552]) {
    const {frames, duration} = drawerFall(from, 552, 46),
      y = frames.map(k => Number(k.transform.match(/-?[\d.]+/)[0]))
    assert(frames.every(k => /^translateY\([^)]*\)$/.test(k.transform)))
    assert.equal(y[0], from)
    assert.equal(y.at(-1), 552)
    assert(Math.max(...y) <= 552)
    assert(duration < 1300)
    const h = [2, 4, 6].map(i => 552 - y[i])
    assert(h[0] >= 25 && Math.abs(h[1] / h[0] - 0.5) < 0.01 && h[2] > 3 && h[2] < h[1] / 2)
    // Same gravity for every hop: height / time² is constant.
    const g = [2, 4, 6].map((i, j) => h[j] / ((frames[i].offset - frames[i - 1].offset) * duration) ** 2)
    assert(Math.max(...g) / Math.min(...g) < 1.05)
    const thrown = drawerFall(from, 552, 46, 1, 1.5)
    assert(thrown.duration <= duration && thrown.frames.at(-1).transform === 'translateY(552.0px)')
  }
})
test('Tiroir : clic net en haut, sans dépassement', () => {
  const {drawerRise} = require('../app/card/motion.ts')
  for (const from of [600, 150, 40, 5, 0]) {
    const {frames, duration} = drawerRise(from),
      y = frames.map(k => Number(k.transform.match(/-?[\d.]+/)[0]))
    assert.equal(y[0], from)
    assert.equal(y.at(-1), 0)
    assert(Math.min(...y) >= 0)
    assert(y.at(-2) <= 5)
    assert(duration < 700)
    assert(drawerRise(from, 1, 1).duration < 700)
  }
})

test('Abstention : le vote local se clôt à la dernière réponse', () => {
  const {testTable, localMove, localViews} = require('../lib/game.ts')
  const open = () => {
    const t = testTable(5, 0)
    t.phase = 'Nominations'
    for (const p of t.players) p.role = p.shown = 3
    t.players[4].role = t.players[4].shown = 21
    localMove(t, 0, 'nom', '1')
    for (let i = 0; i < 5; i++) localMove(t, i, 'pass', 'yes')
    assert.equal(t.phase, 'Vote')
    return t
  }
  let t = open()
  for (let i = 0; i < 4; i++) localMove(t, i, 'abstain')
  assert.equal(t.phase, 'Vote')
  assert(localViews(t)[0].me.pass)
  assert(localViews(t)[4].roster[0].abstained)
  localMove(t, 4, 'abstain')
  assert.equal(t.phase, 'Nominations')
  assert.deepEqual(t.votes.at(-1).voters, [])
  t = open()
  localMove(t, 0, 'abstain')
  localMove(t, 0, 'hand')
  assert(t.players[0].hand && !t.players[0].pass)
  localMove(t, 0, 'hand')
  assert(!t.players[0].hand && !t.players[0].pass)
  t.players[3].alive = t.players[3].ghost = false
  for (const i of [0, 1, 2]) localMove(t, i, 'hand')
  assert.equal(t.phase, 'Vote')
  localMove(t, 4, 'abstain')
  assert.equal(t.phase, 'Nominations')
  assert.deepEqual(t.votes.at(-1).voters, [0, 1, 2])
})
test('Abstention : baisser la main du maître redemande une réponse au serviteur', () => {
  const {testTable, localMove} = require('../lib/game.ts')
  const t = testTable(5, 0)
  for (const p of t.players) p.role = p.shown = 3
  t.players[4].role = t.players[4].shown = 21
  t.players[0].role = t.players[0].shown = 13
  t.master = 1
  t.phase = 'Nominations'
  localMove(t, 2, 'nom', '3')
  for (let i = 0; i < 5; i++) localMove(t, i, 'pass', 'yes')
  localMove(t, 1, 'hand')
  localMove(t, 0, 'hand')
  assert(t.players[0].hand)
  localMove(t, 1, 'abstain')
  assert(!t.players[0].hand && !t.players[0].pass)
  for (const i of [2, 3, 4]) localMove(t, i, 'abstain')
  assert.equal(t.phase, 'Vote')
  localMove(t, 0, 'abstain')
  assert.equal(t.phase, 'Nominations')
})
test('Table : pastille dans la barre, plan complet replié par défaut', () => {
  const React = require('react'),
    {renderToStaticMarkup: html} = require('react-dom/server'),
    {Salon} = require('../app/table/Dial.tsx'),
    {MiniTable} = require('../app/table/MiniTable.tsx')
  for (let n = 5; n <= 15; n++) {
    const people = Array.from({length: n}, (_, i) => ({
      name: 'P' + i,
      alive: i > 1,
      ghost: i === 0,
      hand: i === 2,
      counted: false,
      role: 'PRIVÉ'
    }))
    const props = {people, name: 'P0', nom: 'P3', vote: true, day: false}
    const mini = html(React.createElement(MiniTable, {...props, open: false, toggle() {}}))
    assert(mini.includes('aria-expanded="false"') && !mini.includes('PRIVÉ') && !mini.includes('NaN'))
    assert.equal((mini.match(/<g transform/g) || []).length, n)
    assert.equal((mini.match(/#88efd4/g) || []).length, 1)
    assert(html(React.createElement(Salon, {...props, title: 'Vote', open: false})).includes('salon tucked'))
  }
})

test('Simulateur : personne ne change de siège, chacun voit sa propre carte', () => {
  const {testTable, localViews, localMove} = require('../lib/game.ts'),
    R = n => Math.floor(Math.random() * n)
  for (let trial = 0; trial < 60; trial++) {
    const n = 5 + (trial % 6),
      t = testTable(n, [4, 0, 1, 3][trial % 4]),
      keys = t.players.map(p => p.key).join()
    for (let k = 0; k < 150 && t.phase !== 'Épilogue'; k++) {
      const v = localViews(t),
        i = R(n),
        x = v[i],
        q = x.actions[0]
      v.forEach((w, j) => {
        assert.equal(w.me.name, t.players[j].name)
        assert.equal(w.me.role, t.phase === 'Épilogue' ? t.players[j].role : t.players[j].shown)
      })
      if (q)
        localMove(t, i, 'action', JSON.stringify({id: q.id, targets: q.people.slice(0, q.count), option: q.options[0] || '', skip: false}))
      else if (x.choices.length) localMove(t, i, 'select', x.choices.slice(0, x.needed).join(','))
      else localMove(t, i, t.phase === 'Vote' ? (R(2) ? 'hand' : 'abstain') : 'pass', 'yes')
      assert.equal(t.players.map(p => p.key).join(), keys)
    }
  }
})

test('Musique : chaque phase a son morceau, rien ne trahit la nuit', () => {
  const {MOMENTS, momentOf, FORM} = require('../lib/music.ts'),
    fs = require('node:fs'),
    path = require('node:path')
  for (const phase of ['Salon', 'Nuit', 'Réveil', 'Discussion', 'Nominations', 'Défense', 'Vote', 'Épilogue'])
    assert(MOMENTS[momentOf(phase)], phase)
  assert.equal(momentOf('Dernier regard'), momentOf('Nuit'))
  assert.equal(momentOf('Défense'), momentOf('Nominations'))
  assert.equal(momentOf('Épilogue', 'X. Victoire du Mal !'), 'mal')
  assert.equal(momentOf('Épilogue', 'X. Victoire du Bien !'), 'bien')
  for (const [id, m] of Object.entries(MOMENTS)) {
    assert.equal(m.bars % FORM, 0)
    assert(fs.existsSync(path.join(__dirname, '../public/musique/' + id + '.mp3')), id)
  }
  assert(Object.values(MOMENTS).every(m => m === MOMENTS.discussion || m.level > MOMENTS.discussion.level * 1.5))
})
test('Musique : fondu sans creux, repris sur la même note du thème', () => {
  const {entry, nextBeat, BEAT, FORM, fadeIn, fadeOut, fadeTime} = require('../lib/music.ts')
  for (const t of [0, 0.01, 1.7, 29.3, 200.123]) {
    const b = nextBeat(t)
    assert(b * BEAT >= t - 1e-5 && b * BEAT - t < BEAT + 1e-5)
  }
  assert.equal(entry(7), entry(7 + FORM * 3))
  assert(Math.abs(entry(5) - entry(4) - BEAT) < 1e-9)
  for (let x = 0; x <= 1; x += 0.05) assert(Math.abs(fadeIn(x) ** 2 + fadeOut(x) ** 2 - 1) < 1e-9)
  assert(fadeTime('nuit', 'reveil') > fadeTime('salon', 'nuit'))
})
test('Aucune phrase publique n’accorde un prénom', () => {
  const {testTable, localViews, localMove} = require('../lib/game.ts'),
    R = n => Math.floor(Math.random() * n)
  let dead = 0
  for (let trial = 0; trial < 80; trial++) {
    const n = 5 + (trial % 6),
      t = testTable(n, [4, 0, 1, 3][trial % 4]),
      names = t.players.map(p => p.name).join('|')
    for (let k = 0; k < 200 && t.phase !== 'Épilogue'; k++) {
      const v = localViews(t),
        i = R(n),
        x = v[i],
        q = x.actions[0]
      if (q)
        localMove(t, i, 'action', JSON.stringify({id: q.id, targets: q.people.slice(0, q.count), option: q.options[0] || '', skip: false}))
      else if (x.choices.length) localMove(t, i, 'select', x.choices.slice(-x.needed).join(','))
      else if (t.phase === 'Nuit') localMove(t, i, 'suspect', x.turn + ':' + ((i + 1) % n))
      else if (t.phase === 'Vote') localMove(t, i, R(3) ? 'hand' : 'abstain')
      else if (t.phase === 'Discussion') localMove(t, i, 'whisper', String(i ? 0 : 1))
      else if (t.phase === 'Nominations' && R(2)) localMove(t, i, 'nom', String(R(n)))
      else localMove(t, i, 'pass', 'yes')
    }
    for (const s of [...t.news, ...localViews(t).map(v => v.morning)]) {
      assert(!new RegExp('(' + names + ') (est(?! louche)|sont|a été|ont été) ').test(s), s)
      if (s.includes('emporté ')) dead++
    }
  }
  assert(dead > 0)
})

// Scénarios issus de la campagne de vérification : un par interaction qui avait cassé ou n'était pas couverte.
const inPlay = p => p.alive || p.extra.hidden,
  demons = () => a.filter(p => mixed.category(p.role) === 'Démon' && inPlay(p))
function toNight() {
  while (g.phase !== 'Nuit') {
    const s = g.step
    pass()
    if (g.step === s) throw Error('bloqué ' + g.phase)
  }
}
function finish() {
  for (let k = 0; k < 60 && g.phase === 'Nuit'; k++) {
    const i = a.findIndex((p, j) => call(j).actions.length)
    if (i < 0) break
    const pr = call(i).actions[0]
    act(i, pr.people.slice(0, pr.count), pr.options[0] || '', pr.optional)
  }
}
test('QA · Voleur de dons prend Porte-Étoile en nuit 2 : reçoit l’indice', () => {
  setupMix([55, 3, 11, 4, 19, 20, 21])
  toNight()
  act(0, [], roles[0])
  act(5 + 1, [2])
  assert.match(msg(0), /l’un des deux est/)
})
test('QA · Double hostile : Démon mort, 2 vivants → le Mal gagne', () => {
  setupMix([3, 4, 11, 67, 21])
  a[3].extra.twin = 0
  a[4].alive = a[1].alive = false
  a[4].ghost = a[1].ghost = false
  g.block = 2
  g.high = 3
  pass()
  assert.equal(g.phase, 'Épilogue')
  assert.match(g.news.at(-1), /Mal/)
})
test('QA · Possesseur saute + Régent de la roue : un seul Démon', () => {
  setupMix([13, 3, 11, 4, 20, 69, 0])
  toNight()
  while (!call(5).actions.length) {
    const i = a.findIndex((p, j) => call(j).actions.length)
    const pr = call(i).actions[0]
    act(i, pr.people.slice(0, pr.count))
  }
  act(5, [0])
  assert.equal(demons().length, 1)
})
test('QA · Façonneur crée un Démon + Régent : un seul Démon', () => {
  setupMix([3, 4, 11, 66, 20, 21, 0])
  toNight()
  act(3, [0], roles[70])
  assert.equal(demons().length, 1)
})
test('QA · Façonneur crée une Sélénite : elle joue cette nuit', () => {
  setupMix([3, 4, 11, 66, 12, 21, 0])
  toNight()
  act(3, [0], roles[5])
  let woke = false
  for (let k = 0; k < 20 && g.phase === 'Nuit'; k++) {
    const i = a.findIndex((p, j) => call(j).actions.length)
    if (i === 0) woke = true
    const pr = call(i).actions[0]
    act(i, pr.people.slice(-pr.count))
  }
  assert(woke)
})
test('QA · Puits des trois soifs empoisonné pendant la triple attaque : charge consommée', () => {
  setupMix([50, 3, 0, 1, 2, 17, 4])
  a[0].extra.charged = true
  toNight()
  act(5, [0])
  act(0, [1, 2, 3])
  assert(!a[0].extra.charged)
})
test('QA · Miroir brisé tué sous Calice du mensonge : indice faux', () => {
  setupMix([59, 3, 0, 1, 2, 17, 70])
  g.block = 4
  g.high = 5
  pass()
  while (!call(6).actions.length) {
    const i = a.findIndex((p, j) => call(j).actions.length)
    act(i, [i])
  }
  act(6, [0])
  assert(!msg(0).includes('P6'))
})
test('QA · Miroir brisé empoisonné : reçoit quand même deux noms', () => {
  setupMix([59, 3, 0, 1, 2, 17, 21])
  toNight()
  act(5, [0])
  act(6, [0])
  assert.match(msg(0), /Démon · /)
})
test('QA · Dernier Témoin tué par le Calice funèbre : regarde', () => {
  setupMix([8, 42, 11, 1, 2, 17, 21])
  toNight()
  g.ext.moon = [0]
  act(5, [3])
  act(6, [2])
  const c = call(0).actions
  assert.equal(g.phase, 'Nuit')
  assert.equal(c[0]?.title, 'Dernier regard')
})
test('QA · Dernier Témoin emporté par le Frère… tué par le Porte-Parole : regarde', () => {
  setupMix([8, 11, 17, 21, 3])
  toNight()
  g.ext.gossip = true
  a[1].alive = true
  for (const j of [1, 2, 3, 4]) a[j].extra.x = 1
  act(2, [4])
  act(3, [1])
  if (!a[0].alive) assert.equal(call(0).actions[0]?.title, 'Dernier regard')
})
test('QA · Faux défunt : prévenu qu’il joue encore', () => {
  setupMix([49, 3, 0, 1, 2, 17, 4])
  g.block = 0
  g.high = 5
  pass()
  assert(a[0].extra.hidden)
  assert.match(msg(0), /toujours en jeu/)
})
test('QA · Sceau du silence, Traceur, Venin…: nuit complète sans blocage', () => {
  setupMix([32, 35, 39, 46, 45, 71, 30, 33, 34])
  toNight()
  finish()
  assert.equal(g.phase === 'Nuit', false)
})
test('QA · Prince des oubliés : victime après un Profane mort de jour', () => {
  setupMix([45, 13, 0, 1, 2, 4, 21])
  g.block = 1
  g.high = 5
  pass()
  assert(!a[1].alive)
  while (!call(0).actions.length) finish1()
  assert.match(call(0).actions[0].title, /Venger/)
})
function finish1() {
  const i = a.findIndex((p, j) => j && call(j).actions.length)
  const pr = call(i).actions[0]
  act(i, [2], pr.options[0] || '')
}
test('QA · Rappelé : Médium mort revient, une seule fois', () => {
  setupMix([39, 3, 0, 1, 2, 17, 11])
  a[1].alive = false
  a[6].role = a[6].shown = 21
  toNight()
  act(5, [2])
  act(6, [2])
  act(0, [1])
  assert(a[1].alive && a[0].extra.used)
})
test('QA · Traceur de cercle : les deux abrités ne meurent pas', () => {
  setupMix([35, 3, 0, 1, 2, 20, 21])
  toNight()
  act(0, [1, 2])
  act(6, [1])
  assert(a[1].alive)
})
test('QA · Notaire des âmes : exécution sans mort', () => {
  setupMix([44, 3, 0, 1, 2, 4, 21])
  toNight()
  act(0, [1])
  act(6, [2])
  pass()
  pass()
  call(3, 'nom', 1)
  pass()
  for (const j of [0, 1, 3, 4, 5, 6]) call(j, 'hand')
  voteend()
  assert(g.high > 0)
  pass()
  assert(a[1].alive)
  assert.match(g.news.join(' '), /sans effet/)
})
test('QA · Miroir des alliances et Voleur de dons : une seule fois', () => {
  setupMix([56, 3, 0, 1, 2, 17, 21])
  toNight()
  act(5, [2])
  act(6, [2])
  act(0, [5, 6])
  assert.match(msg(0), /Même camp · Oui/)
  assert(a[0].extra.used)
})
test('QA · Cercle : Gardien du cordon protège ses deux voisins du Bien', () => {
  setupMix([23, 3, 20, 19, 21, 0, 4])
  toNight()
  act(4, [1])
  assert(a[1].alive)
})
test('QA · Chagrin sans fin : une personne ivre pour toujours', () => {
  setupMix([63, 3, 0, 1, 2, 17, 21])
  g.block = 0
  g.high = 5
  pass()
  assert.equal(a.filter(p => p.extra.permanent).length, 1)
})
test('QA · Scelleur de noms : trois nuits et trois jours', () => {
  setupMix([36, 3, 0, 1, 2, 20, 21])
  toNight()
  act(0, [], roles[21])
  act(6, [1])
  assert(a[1].alive)
  assert.equal(a[6].extra.drunk, g.turn + 2)
})
test('QA · Créancier des morts qui se vise lui-même : il en meurt, la partie avance', () => {
  setupMix([48, 3, 0, 1, 2, 17, 4])
  toNight()
  act(5, [1])
  act(0, [0])
  pass()
  pass()
  pass()
  act(5, [1])
  act(0, [2])
  assert(!a[0].alive)
  assert.equal(g.phase, 'Épilogue')
})
test('QA · Dévoreur de liens ne ramène jamais un ancien Démon', () => {
  for (let k = 0; k < 60; k++) {
    setupMix([51, 3, 0, 1, 2, 17, 69, 4, 5])
    a[6].alive = false
    a[0].extra.previous = [6, 6]
    toNight()
    act(5, [1])
    act(0, [6, 6].length ? [2, 3] : [])
    assert(!a[6].alive)
  }
})
test('QA · Victoire en pleine nuit : la séance s’arrête tout de suite', () => {
  setupMix([3, 33, 17, 21, 4])
  a[4].alive = false
  toNight()
  act(2, [1])
  act(3, [3])
  assert(['Nuit', 'Épilogue', 'Réveil'].includes(g.phase))
  setupMix([3, 33, 21, 4, 19])
  a[3].alive = false
  a[4].alive = false
  toNight()
  act(2, [0])
  assert.equal(g.phase, 'Épilogue')
})

test('Prénom : douze lettres au plus, aucun symbole', () => {
  const g = game(false, 4, 5),
    id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0')
  run(g, id(1), 'join', 'Jean-Pierre', 0)
  for (const bad of ['Jean-Christophe', '😀', '', '<b>x</b>', 'jean-pierre'])
    assert.throws(() => run(g, id(2), 'join', bad, 0), /Prénom invalide/)
  run(g, id(2), 'join', 'Maximilienne', 0)
  assert.equal(g.players.length, 2)
})

test('Ascenseur : l’aiguille va du rez-de-chaussée au dernier étage, au même rythme que la cabine', () => {
  const {drawerRise, drawerFall, needleFrames, liftAngle} = require('../app/card/motion.ts')
  const deg = f => Number(f.transform.match(/-?[\d.]+/)[0])
  for (const {frames} of [drawerRise(752), drawerFall(0, 752, 46)]) {
    const n = needleFrames(frames, 752)
    assert.deepEqual(
      n.map(f => [f.offset, f.easing]),
      frames.map(f => [f.offset, f.easing])
    )
    assert(n.every(f => deg(f) >= liftAngle(0) - 0.01 && deg(f) <= liftAngle(1) + 0.01))
  }
  assert.equal(deg(needleFrames(drawerRise(752).frames, 752).at(-1)), liftAngle(1))
  assert.equal(deg(needleFrames(drawerFall(0, 752, 46).frames, 752).at(-1)), liftAngle(0))
})
test('Salon : dit simplement ce qui manque, sans accord de genre', () => {
  const {waitingFor: w} = require('../app/parts/LobbyParts.tsx')
  const p = (name, place, ready = false) => ({name, place, ready})
  assert.equal(w([p('Dav', 0)], 7, 'Dav'), 'Touche ta place sur la table.')
  assert.equal(w([p('Dav', 1)], 7, 'Dav'), 'Il manque encore 6 personnes.')
  assert.equal(w([p('Dav', 1), p('Lou', 0), p('Noé', 0)], 3, 'Dav'), 'On attend que Lou et Noé choisissent une place.')
  assert.equal(w([p('Dav', 1), p('Lou', 2)], 2, 'Dav'), '')
  assert.equal(w([p('Dav', 1, true), p('Lou', 2)], 2, 'Dav'), 'On attend Lou.')
})
