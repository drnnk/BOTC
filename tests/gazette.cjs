// La gazette de l'hôtel : des histoires de longueur semblable, sans rien qui ressemble à un indice.
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path')
const {pages} = require('../scripts/gazette.cjs'),
  {roles} = require('../lib/script.ts')
const all = pages(),
  words = t => t.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length
test('Gazette : le fichier servi est à jour', () =>
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(__dirname, '../public/gazette.json'), 'utf8')), all))
test('Gazette : chaque page a une histoire, une question et trois réponses distinctes', () => {
  assert(all.length >= 50)
  for (const p of all) {
    assert.equal(p.length, 6, p[0])
    assert(p.every(Boolean), p[0])
    assert.equal(new Set(p.slice(3)).size, 3, p[0])
    assert(p[2].endsWith('?'), p[0])
    assert(!p.join('').includes('—'), p[0])
  }
  assert.equal(new Set(all.map(p => p[0])).size, all.length)
  assert.equal(new Set(all.map(p => p[1])).size, all.length)
})
test('Gazette : longueurs semblables, pour que tout le monde lise autant', () => {
  for (const p of all) assert(words(p[1]) >= 22 && words(p[1]) <= 42, p[0] + ' · ' + words(p[1]) + ' mots')
})
test('Gazette : aucun nom de rôle, aucun mot du jeu, aucun prénom des joueurs simulés', () => {
  const taboo = [
    ...roles,
    'démon',
    'adepte',
    'médium',
    'profane',
    'accus',
    'exécut',
    'coupable',
    'suspect',
    'menteur',
    'poison',
    'assassin',
    'meurtr',
    'voter',
    'le mal',
    'le bien',
    'Iris',
    'Basile',
    'Lou',
    'Sacha',
    'Éloi',
    'Maud'
  ].map(t => new RegExp('(?<![\\p{L}])' + t + (t.length < 5 ? '(?![\\p{L}])' : ''), 'iu'))
  for (const p of all) for (const t of taboo) assert(!t.test(p.join(' ')), p[0] + ' · ' + t)
})
test('Gazette : on ne relit pas une page avant d’avoir fait le tour', () => {
  const {nextPage} = require('../app/parts/Gazette.tsx'),
    seen = []
  for (let i = 0; i < 50; i++) {
    const n = nextPage(50, seen)
    assert(!seen.includes(n))
    seen.push(n)
  }
  assert(nextPage(50, seen) < 50)
})
