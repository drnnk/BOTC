// Assemble la gazette de l'hôtel : gazette/*.txt → public/gazette.json
// Une ligne par page : Titre|Histoire|Question|Bonne réponse|Fausse|Fausse
const fs = require('node:fs'),
  path = require('node:path'),
  root = path.join(__dirname, '..')
const typo = t =>
  t
    .trim()
    .replace(/'/g, '’')
    .replace(/« /g, '«\u00a0')
    .replace(/ ([:;?!»])/g, '\u00a0$1')
const pages = () =>
  fs
    .readdirSync(path.join(root, 'gazette'))
    .filter(f => f.endsWith('.txt'))
    .sort()
    .flatMap(f =>
      fs
        .readFileSync(path.join(root, 'gazette', f), 'utf8')
        .split('\n')
        .filter(l => l.trim())
        .map(l => l.split('|').map(typo))
    )
module.exports = {pages}
if (require.main === module) {
  const all = pages()
  fs.writeFileSync(path.join(root, 'public/gazette.json'), JSON.stringify(all))
  console.log(all.length + ' pages')
}
