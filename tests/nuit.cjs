// Nuit en un seul passage, bruits de couloir et smileys.
const test = require('node:test'),
  assert = require('node:assert/strict')
const {game, run, localViews, smileys} = require('../lib/game.ts')
let g
const N = ['Léa', 'Tom', 'Zoé', 'Max', 'Inès'],
  call = (i, op = '', v = '') => run(g, 'k' + i, op, v, g.step),
  view = i => localViews(g)[i]
function table(cast, mask = 0) {
  g = game(false, mask, 0)
  g.masked = true
  N.forEach((n, i) => call(i, 'join', n))
  N.forEach((_, i) => call(i, 'ready'))
  g.players.forEach((p, i) => {
    p.role = p.shown = cast[i]
    p.notes = []
    p.extra = {}
  })
}
const dawn = () => {
  while (g.phase !== 'Discussion') N.forEach((_, i) => call(i, 'pass', 'yes'))
}
const night2 = () => {
  dawn()
  while (g.phase !== 'Nuit')
    N.forEach((_, i) => (g.phase === 'Discussion' ? call(i, 'whisper', String((i + 1) % 5)) : call(i, 'pass', 'yes')))
}
const first = () => {
  call(0, 'select', '3,4')
  call(3, 'select', '2|4')
  for (const i of [1, 2, 4]) call(i, 'suspect', '1:' + ((i + 1) % 5))
}
test('Nuit : Sélénite et Dernier Témoin choisissent avec tout le monde, personne n’y revient', () => {
  table([5, 8, 9, 17, 21])
  first()
  assert.equal(g.phase, 'Réveil')
  night2()
  assert.equal(view(0).needed, 2)
  assert.equal(view(1).needed, 1)
  call(0, 'select', '2,4')
  call(1, 'select', '4|3')
  call(3, 'select', '2')
  call(2, 'suspect', '2:3')
  assert.equal(view(0).phase, 'Nuit', 'la nuit attend le dernier choix')
  call(4, 'select', '1')
  assert.equal(g.phase, 'Réveil')
  assert.equal(g.players[1].alive, false)
  assert.match(g.players[1].notes[0], /Inès : Masque cornu/)
  assert.match(g.players[0].notes[0], /Zoé et Inès · Démon \? Oui/)
})
test('Nuit : Dernier Témoin vivant, son choix ne lui apprend rien', () => {
  table([5, 8, 9, 17, 21])
  first()
  night2()
  call(0, 'select', '2,3')
  call(1, 'select', '4')
  call(3, 'select', '2')
  call(2, 'suspect', '2:3')
  call(4, 'select', '2')
  assert.equal(g.phase, 'Réveil')
  assert.equal(g.players[1].notes.length, 0)
})
test('Nuit : « Valider » attend que tout le monde soit prêt, et une durée minimale', () => {
  table([5, 8, 9, 17, 21])
  const s = view(0).me.scene
  for (const i of [0, 1, 2, 3]) call(i, 'armed', s)
  g.began = 0
  assert.equal(view(0).go, false)
  assert.equal(view(0).armed, 4)
  call(4, 'armed', s)
  assert.equal(view(2).go, true)
  g.began = Date.now()
  assert.equal(view(2).go, false, 'trop tôt')
  call(0, 'armed', 'Nuit9')
  assert.equal(view(0).me.armed, true)
})
function talk(votes) {
  table([5, 8, 9, 17, 21])
  first()
  dawn()
  votes.forEach((v, i) => call(i, 'whisper', String(v)))
  return g.news.at(-1)
}
test('Bruits de couloir : un nom qui sort du lot, aucun chiffre', () => {
  const t = talk([3, 3, 3, 0, 0])
  assert.equal(g.phase, 'Nominations')
  assert.doesNotMatch(t, /louche/)
  assert.match(
    talk([3, 3, 3, 2, 0]),
    /^Tout le monde revient à sa place\. Les nominations sont ouvertes\. Les bruits de couloir disent que Max est louche\.$/
  )
})
test('Bruits de couloir : égalité ou petit écart, on ne dit rien', () => {
  for (const v of [
    [3, 3, 4, 4, 0],
    [1, 2, 3, 4, 0],
    [3, 3, 4, 2, 0]
  ])
    assert.equal(talk(v), 'Tout le monde revient à sa place. Les nominations sont ouvertes.')
})
test('Bruits de couloir : pas sur soi, et rien ne fuit', () => {
  table([5, 8, 9, 17, 21])
  first()
  dawn()
  assert.throws(() => call(2, 'whisper', '2'))
  call(2, 'whisper', '3')
  assert(!JSON.stringify(view(0)).includes('whisper'))
})
test('Smileys : tout le temps, espacés, en retard et sans nom', () => {
  table([5, 8, 9, 17, 21])
  call(0, 'smiley', '1')
  assert.equal(g.smileys.length, 1, 'la nuit aussi')
  g.smileys = []
  first()
  dawn()
  const t = Date.now()
  call(2, 'smiley', '3')
  assert.equal(g.smileys.length, 1)
  const e = view(0).smileys[0]
  assert.equal(e.i, 3)
  assert(e.wait > 1500 && e.wait <= 5000)
  assert.deepEqual(Object.keys(e).sort(), ['i', 'n', 'wait'])
  assert(!JSON.stringify(localViews(g)).includes('"smiles":[0'), 'l’expéditeur reste secret')
  call(2, 'smiley', '3,1,1,0')
  assert.equal(g.smileys.length, 5, 'cinq d’affilée')
  assert.match(call(2, 'smiley', '3').notice, /petite pause/)
  assert.equal(g.smileys.length, 5)
  call(1, 'smiley', '9')
  call(1, 'smiley', 'x')
  call(1, 'smiley', '')
  assert.equal(g.smileys.length, 5)
  g.phase = 'Épilogue'
  assert.deepEqual(view(0).roster[2].smiles, [1, 2, 0, 2, 0, 0])
  assert.equal(smileys.length, 6)
})
test('Plaidoirie : le temps écoulé, seulement pendant la défense, sans rien déclencher', () => {
  talk([1, 2, 3, 4, 0])
  assert.equal(view(0).plea, -1)
  call(2, 'nom', '3')
  assert.equal(g.phase, 'Défense')
  assert(view(0).plea < 1000)
  g.began -= 150000
  assert(Math.abs(view(4).plea - 150000) < 500)
  g.began -= 900000
  assert(view(1).plea > 900000)
  call(0)
  assert.equal(g.phase, 'Défense', 'la parole n’est jamais coupée')
})
test('Bilan : soupçons gardés avec la vérité du moment, secrets jusqu’à la fin', () => {
  table([5, 8, 9, 17, 21])
  call(0, 'select', '3,4')
  call(3, 'select', '2|4')
  call(1, 'suspect', '1:4:3')
  call(2, 'suspect', '1:0:1')
  call(4, 'suspect', '1:0:2')
  dawn()
  assert.deepEqual(g.players[1].path, [{t: 1, k: 'n', w: [4, 3], d: true, e: true}])
  assert.deepEqual(g.players[3].path[0].w, [4])
  assert.equal(g.players[0].path.length, 0)
  ;[4, 4, 1, 0, 2].forEach((v, i) => call(i, 'whisper', String(v)))
  assert.equal(g.players[1].path.length, 2)
  assert.equal(view(2).roster[1].path.length, 0, 'rien avant la fin')
  g.phase = 'Épilogue'
  const {story} = require('../app/parts/Story.tsx'),
    r = view(0).roster,
    aw = story(r, [
      {day: 1, target: 4, voters: [0, 1]},
      {day: 1, target: 2, voters: [1]}
    ])
  assert.equal(aw[0].title, 'Raison depuis le départ')
  assert.match(aw[0].who, /Tom/)
  assert(aw.some(a => a.title === 'Main la plus juste' && a.who === 'Léa'))
})
test('Meilleur enquêteur : le Démon vaut plus qu’un Adepte, et le Mal ne gagne jamais ce titre', () => {
  const {detective} = require('../app/parts/Story.tsx')
  const pas = (d, e) => ({t: 1, k: 'n', w: [0], d, e})
  const table = [
    {name: 'Léa', role: 0, good: true, path: [pas(true, true), pas(true, true)]},
    {name: 'Tom', role: 5, good: true, path: [pas(false, true), pas(false, true)]},
    {name: 'Max', role: 21, good: false, path: [pas(true, true), pas(true, true), pas(true, true)]}
  ]
  assert.equal(detective(table, []).who, 'Léa')
  assert.match(detective(table, [{day: 1, target: 2, voters: [0]}]).why, /2 soupçons sur le Démon et 1 vote contre le Mal/)
  assert.equal(
    detective(table, [
      {day: 1, target: 1, voters: [0]},
      {day: 2, target: 2, voters: [1]}
    ]).who,
    'Léa et Tom'
  )
  assert.equal(
    detective(
      table.map(p => ({...p, path: []})),
      []
    ),
    null
  )
})
test('Titres : l’essentiel en grand, sans accorder les prénoms', () => {
  const {headline} = require('../app/parts/Headline.tsx')
  assert.deepEqual(headline('On exécute Éloi.'), {big: 'Éloi', under: 'Mort par exécution', dead: true})
  assert.equal(headline('La nuit a emporté Basile et Lou.').big, 'Basile et Lou')
  assert.equal(headline('La nuit n’a emporté personne.').rest, '')
  assert.deepEqual(headline('Zoé nomme Max. La défense a la parole.'), {over: 'Zoé accuse', big: 'Max'})
  assert.deepEqual(headline('Le Démon est mort. Victoire du Bien !'), {big: 'Victoire du Bien', under: 'Le Démon est mort.'})
  assert.equal(headline('Max : 3 voix (Léa, Tom, Zoé).').under, 'Léa, Tom, Zoé')
})
test('Discussion : à la moitié prête, une minute, puis les nominations s’ouvrent', () => {
  const {GATHER} = require('../lib/game.ts')
  table([5, 8, 9, 17, 21])
  first()
  dawn()
  assert.equal(view(0).call, -1)
  assert(view(0).plea >= 0, 'bougies de la discussion')
  call(0, 'whisper', '3')
  call(1, 'whisper', '3')
  assert.equal(view(4).call, -1)
  assert.equal(view(4).readyCount, 2)
  call(2, 'whisper', '3')
  assert(view(4).call > GATHER - 1000)
  call(2, 'pass', 'no')
  assert.equal(view(4).call, -1, 'on peut changer d’avis')
  call(2, 'whisper', '3')
  g.call -= GATHER - 500
  call(4)
  assert.equal(g.phase, 'Discussion')
  g.call -= 1000
  call(4)
  assert.equal(g.phase, 'Nominations')
  assert.match(g.news.at(-1), /Max est louche/)
  assert.equal(g.call, 0)
  for (let i = 0; i < 5; i++) assert(!JSON.stringify(view(i)).includes('whisper'))
})
test('Rappel : à 5 ou 6 le Mal ne se connaît pas, à partir de 7 il se connaît, comme dans le moteur', () => {
  const {alliesRule} = require('../app/card/Allies.tsx'),
    {presets} = require('../lib/script.ts')
  for (let n = 5; n <= 15; n++)
    for (const {mask} of presets) {
      const t = game(false, mask, 0)
      t.masked = true
      for (let i = 0; i < n; i++) run(t, 'k' + i, 'join', 'P' + i, t.step)
      for (let i = 0; i < n; i++) run(t, 'k' + i, 'ready', '', t.step)
      const demons = t.players.filter(p => p.role === 21 || (p.role >= 48 && p.role < 52) || (p.role >= 68 && p.role < 72)),
        told = demons.some(p => p.notes.some(z => /^Adeptes/.test(z)))
      assert.equal(told, n >= 7, n + ' joueurs')
      assert.equal(/ne se connaissent pas/.test(alliesRule(n)), !told)
    }
})

test('Smileys de jour : refermer sa carte en envoie toujours un, et des fantômes brouillent les comptes', () => {
  const vrai = Date.now
  let t = 5e12
  Date.now = () => t
  try {
    const p = game(false, 4, 0)
    p.masked = true
    for (let i = 0; i < 5; i++) run(p, 'k' + i, 'join', 'P' + i, p.step)
    for (let i = 0; i < 5; i++) run(p, 'k' + i, 'ready', '', p.step)
    run(p, 'k0', 'smiley', 'auto:2', p.step)
    assert.equal(p.smileys.length, 0, 'la nuit, tout le monde ouvre sa carte : rien à cacher')
    p.phase = 'Discussion'
    const r = run(p, 'k0', 'smiley', 'auto:2', p.step)
    assert.deepEqual([p.smileys.length, p.smileys[0].i, r.notice], [1, 2, ''])
    assert.deepEqual(Object.keys(r.smileys[0]), ['n', 'i', 'wait'], 'rien ne dit d’où il vient')
    assert.equal(r.ghosts, 0, 'le compte attend la fin')
    assert.deepEqual(p.players[0].smiles, [], 'ce n’est pas un envoi du joueur')
    run(p, 'k1', 'smiley', 'auto:9', p.step)
    run(p, 'k1', 'smiley', 'auto:x', p.step)
    assert.equal(p.ghosts, 1)
    // Dix minutes de discussion, cinq téléphones, personne ne touche à rien : des smileys partent quand même.
    for (let k = 0; k < 300; k++) {
      t += 2000
      run(p, 'k' + (k % 5), '', '', p.step)
    }
    const seuls = p.ghosts - 1
    assert.ok(seuls >= 5 && seuls <= 21, seuls + ' fantômes en dix minutes')
    p.phase = 'Réveil'
    run(p, 'k0', '', '', p.step)
    assert.equal(p.haunt, 0)
    p.phase = 'Épilogue'
    assert.equal(run(p, 'k0', '', '', p.step).ghosts, p.ghosts)
  } finally {
    Date.now = vrai
  }
})

test('Se tromper : chacun peut refaire son choix tant que la nuit n’est pas jouée', () => {
  const {presets} = require('../lib/script.ts')
  let annules = 0
  for (const {mask} of presets)
    for (let essai = 0; essai < 12; essai++) {
      const n = 5 + (essai % 5),
        p = game(false, mask, 0)
      p.masked = true
      for (let i = 0; i < n; i++) run(p, 'k' + i, 'join', 'P' + i, p.step)
      for (let i = 0; i < n; i++) run(p, 'k' + i, 'ready', '', p.step)
      const vue = i => localViews(p)[i]
      const choisir = (i, d) => {
        const v = vue(i),
          autre = (i + d) % n
        if (v.choices.length)
          return run(
            p,
            'k' + i,
            'select',
            [...v.choices]
              .slice(d === 1 ? 0 : -v.needed)
              .slice(0, v.needed)
              .join(',') +
              '|' +
              autre,
            p.step
          )
        const q = v.actions[0]
        if (!q) return run(p, 'k' + i, 'suspect', p.turn + ':' + autre, p.step)
        const noms = d === 1 ? q.people.slice(0, q.count) : q.count ? q.people.slice(-q.count) : []
        return run(
          p,
          'k' + i,
          'action',
          JSON.stringify({id: q.id, targets: noms, option: q.options[0] || '', skip: false, guess: [autre]}),
          p.step
        )
      }
      const finir = (i, d) => {
        for (let k = 0; k < 3 && !vue(i).me.rode && p.phase === 'Nuit'; k++) choisir(i, d)
      }
      for (let i = 0; i < n - 1; i++) {
        finir(i, 1)
        assert.ok(vue(i).me.rode && vue(i).me.undo, 'annulable')
        const avant = [p.players[i].hunches, p.players[i].hits]
        run(p, 'k' + i, 'undo', vue(i).me.scene, p.step)
        annules++
        assert.ok(!vue(i).me.rode && !vue(i).me.undo && vue(i).me.armed, 'à refaire, sans faire attendre les autres')
        assert.equal(p.players[i].path.filter(s => s.t === p.turn).length, 0, 'le bilan oublie')
        assert.ok(p.players[i].hunches <= avant[0] && p.players[i].hits <= avant[1])
        finir(i, 2)
        assert.equal(p.players[i].path.filter(s => s.t === p.turn).length, 1, 'un seul soupçon gardé')
        assert.ok(p.players[i].hunches <= 1)
      }
      finir(n - 1, 1)
      // Un rôle changé en pleine nuit (Usurpateur) peut encore poser une question : la nuit a quand même commencé.
      assert.ok(p.phase !== 'Nuit' || p.ext?.open, 'la nuit se joue dès que le dernier a choisi')
      const etape = p.step
      run(p, 'k0', 'undo', 'Nuit' + p.turn, p.step)
      assert.equal(p.step, etape, 'trop tard pour annuler')
    }
  assert.ok(annules > 200)
})
test('Anciens noms : une partie ouverte avant les reconnaît', () => {
  const {modern, renamed} = require('../lib/names.ts'),
    {roles} = require('../lib/script.ts')
  assert.equal(modern('Nuit 1 · Lou ou Éloi : l’un des deux est Régent de la roue.'), 'Nuit 1 · Lou ou Éloi : l’un des deux est Héritier.')
  for (const [old, name] of Object.entries(renamed)) assert.ok(roles.includes(name) && !roles.includes(old), old)
  assert.equal(new Set(roles).size, roles.length, 'deux rôles ne portent jamais le même nom')
})
