// Bêta : une table à plusieurs, complétée par des bots.
const {test} = require('node:test'),
  assert = require('node:assert/strict')
const {game, run} = require('../lib/game.ts'),
  {presets, roles} = require('../lib/script.ts')
const rand = n => Math.floor(Math.random() * n),
  pick = a => a[rand(a.length)]

test('Deux humains, trois bots : la partie se lance, se joue et se termine à tous les niveaux', () => {
  const vraie = Date.now
  let heure = vraie()
  Date.now = () => heure
  let finies = 0,
    annonces = 0,
    accusations = 0,
    voix = 0
  try {
    for (const {mask} of presets)
      for (let essai = 0; essai < 12; essai++) {
        const n = 5 + (essai % 4),
          g = game(false, mask, n)
        g.masked = true
        run(g, 'a', 'join', 'Iris', 0)
        run(g, 'b', 'join', 'David', 0)
        run(g, 'a', 'place', '2', 0)
        // Seul l'hôte lance. Le deuxième n'a pas choisi de place : il en reçoit une.
        run(g, 'b', 'bots', '', 0)
        assert.equal(g.phase, 'Salon')
        run(g, 'a', 'bots', '', 0)
        assert.equal(g.phase, 'Nuit')
        assert.equal(g.players.length, n)
        assert.equal(
          g.players.findIndex(p => p.key === 'a'),
          1,
          'chacun garde sa place'
        )
        assert.equal(new Set(g.players.map(p => p.name)).size, n, 'pas deux fois le même prénom')
        assert.equal(g.players.filter(p => p.bot).length, n - 2)
        for (let garde = 0; garde < 9000 && g.phase !== 'Épilogue'; garde++) {
          heure += 1000
          for (const k of ['a', 'b']) {
            const v = run(g, k, '', '', g.step),
              me = v.me,
              i = g.players.findIndex(p => p.key === k),
              autres = g.players.map((_, j) => j).filter(j => j !== i)
            if (garde % 40 === 0 && v.phase !== 'Épilogue') {
              const vu = JSON.stringify(v)
              assert.ok(!/"base"|"lies"|"want"|"key"/.test(vu), 'rien de ce que pense un bot ne sort')
              assert.ok(v.roster.every(q => q.role === -1))
              assert.equal(v.humans, 2)
            }
            for (const t of v.talk) {
              assert.ok(g.players[t.i].bot)
              if (t.role >= 0) annonces++
              if (t.role >= 0 && g.players[t.i].alive) assert.ok(roles[t.role])
            }
            if (rand(4)) continue
            if (v.phase === 'Nuit') {
              if (!me.armed) run(g, k, 'armed', me.scene, g.step)
              if (!v.go) continue
              const q = v.actions[0]
              if (v.choices.length) run(g, k, 'select', v.choices.slice(0, v.needed).join(',') + '|' + pick(autres), g.step)
              else if (q)
                run(
                  g,
                  k,
                  'action',
                  JSON.stringify({
                    id: q.id,
                    targets: q.people.slice(-q.count || 99).slice(0, q.count),
                    option: pick(q.options) || '',
                    skip: false,
                    guess: [pick(autres)]
                  }),
                  g.step
                )
              else if (!me.rode) run(g, k, 'suspect', g.turn + ':' + pick(autres), g.step)
            } else if (v.phase === 'Réveil') {
              if (!me.armed) run(g, k, 'armed', me.scene, g.step)
              if (v.go && !me.pass) run(g, k, 'pass', 'yes', g.step)
            } else if (v.actions.some(q => q.id === 'last'))
              run(g, k, 'action', JSON.stringify({id: 'last', targets: [pick(v.actions[0].people)], option: '', skip: false}), g.step)
            else if (v.phase === 'Discussion' && !me.pass && !rand(20)) run(g, k, 'whisper', String(pick(autres)), g.step)
            else if (['Nominations', 'Défense'].includes(v.phase) && !me.pass) run(g, k, 'pass', 'yes', g.step)
            else if (v.phase === 'Vote' && !me.counted && !me.hand && !me.pass && (me.alive || me.ghost))
              run(g, k, rand(2) ? 'hand' : 'abstain', '', g.step)
          }
        }
        if (g.phase === 'Épilogue') finies++
        accusations += g.votes.length
        voix += g.votes.reduce((s, v) => s + v.voters.filter(j => g.players[j].bot).length, 0)
      }
  } finally {
    Date.now = vraie
  }
  // Au niveau Maître, une partie sur plusieurs centaines peut s'éterniser quand les humains jouent au hasard.
  assert.ok(finies >= presets.length * 12 - 1, finies + ' parties finies')
  assert.ok(annonces > 100 && accusations > 40 && voix > 40, [annonces, accusations, voix].join())
})

test('Les bots prennent le temps d’un humain', () => {
  const vraie = Date.now
  let heure = vraie()
  Date.now = () => heure
  try {
    const g = game(false, 4, 5)
    g.masked = true
    run(g, 'a', 'join', 'Eva', 0)
    run(g, 'b', 'join', 'Tom', 0)
    run(g, 'a', 'bots', '', 0)
    const debut = heure
    for (const k of ['a', 'b']) run(g, k, 'armed', 'Nuit1', g.step)
    const v = run(g, 'a', '', '', g.step)
    assert.equal(v.armed, 2, 'personne n’est prêt à la seconde près')
    assert.equal(v.go, false)
    while (!run(g, 'a', '', '', g.step).go) heure += 500
    const attente = (heure - debut) / 1000
    assert.ok(attente >= 10 && attente <= 25, 'nuit : ' + attente + ' s')
  } finally {
    Date.now = vraie
  }
})

test('La partie solo et les tables sans bot ne changent pas', () => {
  const solo = game(true, 4, 0)
  solo.masked = true
  run(solo, 'k', 'join', 'Moi', 0)
  const v = run(solo, 'k', 'ready', '', 0)
  assert.deepEqual(v.talk, [])
  assert.equal(v.readyCount, 6, 'en solo, les bots sont prêts tout de suite')
  const g = game(false, 4, 5)
  g.masked = true
  for (let i = 0; i < 5; i++) run(g, 'k' + i, 'join', 'P' + i, 0)
  run(g, 'k0', 'bots', '', 0)
  assert.equal(g.players.length, 5)
  assert.equal(g.phase, 'Salon', 'table pleine : chacun confirme comme avant')
})
