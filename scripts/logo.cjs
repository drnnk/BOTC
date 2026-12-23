// Logo du Mystique : une sonnette de réception d'hôtel qui regarde. Lancer avec : node scripts/logo.cjs
const fs = require('fs'),
  sharp = require('sharp')
const star = (x, y, r, k = 0.2) =>
  `M${x} ${y - r}Q${x + r * k * 0.55} ${y - r * k * 0.55} ${x + r * 0.72} ${y}Q${x + r * k * 0.55} ${y + r * k * 0.55} ${x} ${y + r}Q${x - r * k * 0.55} ${y + r * k * 0.55} ${x - r * 0.72} ${y}Q${x - r * k * 0.55} ${y - r * k * 0.55} ${x} ${y - r}Z`
const ray = (deg, a, b) => {
  const t = (deg * Math.PI) / 180,
    p = r => (256 + r * Math.cos(t)).toFixed(1) + ' ' + (336 - r * Math.sin(t)).toFixed(1)
  return `M${p(a)}L${p(b)}`
}
const defs = `<defs>
<radialGradient id="nuit" cx=".5" cy=".42" r=".62"><stop stop-color="#5b3585"/><stop offset=".55" stop-color="#2f1a50"/><stop offset="1" stop-color="#160e2b"/></radialGradient>
<linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0c4"/><stop offset=".4" stop-color="#f0c883"/><stop offset="1" stop-color="#b8784a"/></linearGradient>
</defs>`
const bell = `<g fill="url(#or)">
<path d="${star(256, 122, 58)}"/>
<rect x="245" y="164" width="22" height="42" rx="6"/>
<path d="M112 336A144 144 0 0 1 400 336Z"/>
<rect x="88" y="352" width="336" height="36" rx="18"/>
</g>
<path d="M168 286Q256 206 344 286Q256 358 168 286Z" fill="#1c1035"/>
<circle cx="256" cy="284" r="31" fill="#f6d394"/>
<circle cx="256" cy="284" r="14" fill="#1c1035"/>
<path d="${[28, 50].flatMap(d => [ray(d, 172, 206), ray(180 - d, 172, 206)]).join('')}" stroke="#f0c883" stroke-width="11" stroke-linecap="round" fill="none"/>`
const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${defs}${inner}</svg>`
const medal = svg(
  `<circle cx="256" cy="256" r="256" fill="url(#nuit)"/><circle cx="256" cy="256" r="246" fill="none" stroke="url(#or)" stroke-width="9"/><g transform="translate(256 262) scale(.9) translate(-256 -248)">${bell}</g>`
)
// Les téléphones arrondissent eux-mêmes les coins : l'icône remplit tout le carré.
const square = svg(
  `<rect width="512" height="512" fill="url(#nuit)"/><g transform="translate(256 262) scale(1.14) translate(-256 -248)">${bell}</g>`
)
fs.writeFileSync('public/favicon.svg', medal)
Promise.all(
  [180, 192, 512].map(n =>
    sharp(Buffer.from(square), {density: 300})
      .resize(n, n)
      .png()
      .toFile('public/arcane-' + n + '.png')
  )
)
