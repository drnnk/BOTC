// Un indice se lit d'un coup d'œil : la nuit, les noms, puis ce qu'on apprend.
const test = require('node:test'),
  assert = require('node:assert/strict')
const {readClue} = require('../app/card/Clue.tsx'),
  {sentences} = require('../app/parts/Lines.tsx'),
  P = ['Lou', 'Éloi', 'Max']
const is = (t, o) => assert.deepEqual(JSON.parse(JSON.stringify(readClue(t, P))), o)
test('Indices : chaque forme est mise en scène', () => {
  is('Lou ou Éloi : l’un des deux est Régent de la roue.', {
    names: ['Lou', 'Éloi'],
    join: 'ou',
    under: 'L’un des deux est',
    roles: ['Régent de la roue']
  })
  is('Voisins vivants maléfiques : 1', {over: 'Voisins vivants maléfiques', big: '1'})
  is('Lou et Max · Démon ? Oui', {names: ['Lou', 'Max'], join: 'et', under: 'Un Démon parmi eux ?', big: 'Oui'})
  is('Max : Masque cornu', {names: ['Max'], under: 'a pour rôle', roles: ['Masque cornu']})
  is('Max · Porte-Étoile ou Masque cornu', {names: ['Max'], under: 'a l’un de ces deux rôles', roles: ['Porte-Étoile', 'Masque cornu']})
  is('Cible : Lou', {over: 'Ta cible', names: ['Lou'], join: ','})
  is('Phrase inconnue, gardée telle quelle.', {text: 'Phrase inconnue, gardée telle quelle.'})
})
test('Descriptions : une phrase par ligne, sans rien perdre', () => {
  const {powers} = require('../lib/script.ts'),
    {examples} = require('../lib/examples.ts')
  for (const t of [...powers.map(p => p.fr), ...Object.values(examples)]) {
    const l = sentences(t)
    assert.equal(l.join(' '), t)
    for (const x of l) assert(/[.!?»]$/.test(x), x)
  }
  assert.equal(sentences(examples['Masque cornu'])[0], 'À la deuxième nuit, tu peux viser Lou pour la tuer.')
})
