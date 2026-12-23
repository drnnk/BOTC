// La trame graphique : aucune feuille de style ne peut sortir de l'échelle commune (voir le haut de app/styles/base.css).
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  postcss = require('postcss'),
  styles = path.join(__dirname, '..', 'app', 'styles')
const textes = [12, 14, 16, 20, 24, 32, 48],
  espaces = [0, 4, 8, 12, 16, 24, 32, 48, 64],
  arrondis = [0, 4, 8, 16, 24]
// Les objets dessinés (téléphone, hôtel, cadran, grille, pièces) ont leurs propres proportions.
const dessin =
  /phoneShell|phoneNotch|phoneHome|phoneGlass|palacePrint|\.fan|\.year i|liftDial|liftGate|musicToggle\.off|dialKey|lifeKey i|sheetGrip span|\.coin|\.oval:|\.oval \.felt|chair b|::backdrop|\.life b/
const px = v => [...v.matchAll(/(?<![\w.#-])-?(\d*\.?\d+)px/g)].map(m => Number(m[1]))
function ecarts(fichier) {
  const out = []
  postcss.parse(fs.readFileSync(path.join(styles, fichier), 'utf8')).walkDecls(d => {
    const ou = d.parent.selector || '',
      mini = /\.lab/.test(ou)
    if (dessin.test(ou) || /clamp|calc|min\(|max\(/.test(d.value)) return
    const hors = (echelle, valeurs) =>
      valeurs.filter(v => !echelle.includes(v)).forEach(v => out.push(ou.slice(0, 60) + ' { ' + d.prop + ': ' + v + 'px }'))
    // Dans le simulateur PC, cinq petits téléphones côte à côte : deux tailles de plus.
    const t = mini ? [10, 11, ...textes] : textes
    if (d.prop === 'font-size') hors(t, px(d.value))
    if (d.prop === 'font') hors(t, px(d.value).slice(0, 1))
    if (/^(padding|margin|gap|row-gap|column-gap)/.test(d.prop)) hors(espaces, px(d.value))
    if (d.prop === 'border-radius' && !/99px/.test(d.value)) hors(arrondis, px(d.value))
  })
  return out
}
for (const fichier of fs.readdirSync(styles)) test('Trame respectée · ' + fichier, () => assert.deepEqual(ecarts(fichier), []))
