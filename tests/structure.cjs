// Ce qui doit rester vrai quand on range le code.
const {test} = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path')
const racine = path.join(__dirname, '..')

test('ROLE et la liste des rôles s’accordent', () => {
  const {ROLE, roles} = require('../lib/script.ts')
  const nom = s =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/œ/g, 'oe')
      .toLowerCase()
      .replace(/[^a-z]+(.)/g, (_, c) => c.toUpperCase())
  assert.deepEqual(
    Object.entries(ROLE),
    roles.map((r, i) => [nom(r), i])
  )
})

test('Une partie ouverte avant une mise en ligne continue après', () => {
  // Ces champs sont enregistrés dans la base. En ajouter est permis, en retirer ou en renommer un casse les parties en cours.
  const {game, seat} = require('../lib/engine/state.ts')
  const partie =
    'places ext demo mask foolUsed minionNom demonVote votes players phase step turn news poison guard master red executed dead block high nom cursor next masked botNoms botHistory practice late paper began call smileys haunt ghosts marks'
  const joueur =
    'place extra key name bot ready role shown alive ghost notes targets shot virgin accused nominated hand counted pass rode paged pages hunches hits whisper armed smiled smiles path'
  for (const [objet, champs] of [
    [game(), partie],
    [seat('k', 'A'), joueur]
  ])
    for (const c of champs.split(' ')) assert.ok(c in objet, c)
})

test('Avant la fin, aucun téléphone ne reçoit le rôle ou les soupçons des autres', () => {
  const {testTable, localViews, localMove} = require('../lib/game.ts'),
    {presets} = require('../lib/script.ts')
  for (const {mask} of presets)
    for (const n of [5, 9, 15]) {
      const g = testTable(n, mask)
      for (let k = 0; k < 400 && g.phase !== 'Épilogue'; k++) {
        const vues = localViews(g)
        for (const v of vues)
          for (const q of v.roster) assert.deepEqual([q.role, q.good, q.hits, q.hunches, q.smiles, q.path], [-1, false, 0, 0, [], []])
        const i = k % n,
          v = vues[i],
          autre = (i + 1) % n
        if (v.choices.length) localMove(g, i, 'select', v.choices.slice(0, v.needed).join(','))
        else if (v.actions.length && (v.phase === 'Nuit' || v.actions[0].id === 'last')) {
          const q = v.actions[0]
          localMove(
            g,
            i,
            'action',
            JSON.stringify({id: q.id, targets: q.people.slice(0, q.count), option: q.options[0] || '', skip: false})
          )
        } else if (v.phase === 'Nuit') !v.me.rode && localMove(g, i, 'suspect', g.turn + ':' + autre)
        else if (v.phase === 'Vote') localMove(g, i, 'hand')
        else if (v.phase === 'Nominations' && v.me.alive && !v.me.nominated && !v.roster[autre].accused)
          localMove(g, i, 'nom', String(autre))
        else if (!v.me.pass) localMove(g, i, 'pass', 'yes')
      }
    }
})

test('Le moteur ne dépend d’aucun écran, et le téléphone ne télécharge pas le moteur', () => {
  const lire = d =>
    fs.readdirSync(d, {withFileTypes: true}).flatMap(f => (f.isDirectory() ? lire(path.join(d, f.name)) : [path.join(d, f.name)]))
  for (const f of lire(path.join(racine, 'lib'))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /from '.*\/app\//, f)
  // Seul le Test PC joue sans serveur. Ailleurs, on n'importe du moteur que ses types et ses réglages.
  for (const f of lire(path.join(racine, 'app')))
    if (/\.tsx?$/.test(f) && !/Simulator|route/.test(f))
      for (const [, type, de] of fs.readFileSync(f, 'utf8').matchAll(/^import (type )?.* from '(.*lib\/(?:game|engine)[^']*)'/gm))
        assert.ok(type || de.endsWith('engine/settings'), f + ' importe ' + de)
})

test('Le ciel : étoiles la nuit, bleu sans étoile le jour', () => {
  const css = fs.readFileSync(path.join(racine, 'app/styles/stage.css'), 'utf8')
  const ciel = nom => css.match(new RegExp('\\n\\.' + nom.replace('.', '\\.') + ' \\{[^}]*--sky:([^;]*);'))[1]
  assert.match(ciel('stage'), /constellation/)
  for (const jour of ['stage.sun', 'stage.dawn']) assert.doesNotMatch(ciel(jour), /constellation/)
})
