// Original vector artwork. Run with Node and sharp to rebuild the local illustrations.
const fs = require('node:fs'),
  sharp = require('sharp')
const seq = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('')
const path = (d, fill = 'none', stroke = 'currentColor', w = 1) =>
  '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + w + '" fill="' + fill + '"/>'
const circle = (x, y, r, f = 'none', stroke = 'currentColor', w = 1) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + stroke + '" stroke-width="' + w + '"/>'
const star = (x, y, s, c = '#ffdf98') =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  s / 10 +
  ')">' +
  path('M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11', c, 'none') +
  '</g>'
const g = (t, body) => '<g transform="' + t + '">' + body + '</g>'
const rays = (n, r, d, x = 0, y = 0) =>
  seq(n, i =>
    g(
      'translate(' + x + ' ' + y + ') rotate(' + (360 * i) / n + ')',
      path('M0 -' + r + 'v-' + d * (i % 2 ? 0.5 : 1), 'none', 'currentColor', 0.65)
    )
  )
const gold = '#ecc786',
  cream = '#ffebba',
  ink = '#1a1031',
  pink = '#eea491'
const svg = (w, h, body) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 ' +
  w +
  ' ' +
  h +
  '" color="' +
  gold +
  '" stroke-linecap="round" stroke-linejoin="round">' +
  body +
  '</svg>'
const defs =
  '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#160e2b"/><stop offset=".45" stop-color="#533277"/><stop offset=".74" stop-color="#c07590"/><stop offset="1" stop-color="#28153b"/></linearGradient><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#160e2b" stop-opacity="0"/><stop offset="1" stop-color="#160e2b"/></linearGradient><linearGradient id="foil" x2="1" y2="1"><stop stop-color="#aa7043"/><stop offset=".45" stop-color="#fff1bc"/><stop offset=".78" stop-color="#c68e56"/><stop offset="1" stop-color="#fff0b0"/></linearGradient></defs>'
let seed = 47
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const stars = (w, h, n) =>
  seq(n, i => (i % 12 === 0 ? star(rand() * w, rand() * h, 2 + rand() * 5) : circle(rand() * w, rand() * h, rand() * 1.05, cream, 'none')))
const moon = path('M7 -21A22 22 0 1 0 20 12A20 20 0 0 1 7 -21Z', 'url(#foil)') + star(12, -5, 6)
const eye = path('M-28 0Q0 -24 28 0Q0 24 -28 0Z', ink) + circle(0, 0, 9, gold) + circle(0, 0, 5, ink) + star(2, -2, 3)
const key = circle(0, -12, 10) + circle(0, -12, 6) + path('M-2 -2V24H2V21H8V17H5V14H9V10H2V-2Z', gold) + star(0, -12, 4)
const tower = (x, y, width, rows, cols) => {
  const w = width / 2
  return g(
    'translate(' + x + ' ' + y + ')',
    path('M-' + w + ' 405V0H' + w + 'V405', ink, gold, 1.3) +
      path('M-' + (w + 4) + ' 2h' + (width + 8) + 'v4h-' + (width + 8) + 'Z', '#693e65') +
      seq(cols, j =>
        g(
          'translate(' + (-w + ((j + 0.5) * width) / cols) + ' 12)',
          path('M-6 0v' + rows * 22 + 'm12 0V0', 'none', '#986585', 1.2) +
            seq(rows, k => path('M-3 ' + (k * 22 + 2) + 'h6v12h-6Z', rand() > 0.42 ? '#ffc383' : '#543560', 'none'))
        )
      ) +
      seq(rows, i => path('M-' + w + ' ' + (30 + i * 22) + 'h' + width, 'none', '#a77074', 0.8))
  )
}
const half =
  seq(3, i =>
    path(
      'M0 ' + (270 + i * 21) + 'L54 ' + (201 + i * 20) + 'L76 ' + (215 + i * 21) + 'L128 ' + (163 + i * 26) + 'L201 233L292 324V410H0Z',
      ['#764270', '#482859', '#321b48'][i],
      'none'
    )
  ) +
  tower(108, 271, 102, 4, 5) +
  tower(185, 227, 114, 6, 6) +
  tower(242, 179, 84, 8, 4) +
  seq(7, i => {
    let h = [195, 151, 108, 165, 90, 120, 81][i]
    return g(
      'translate(' + i * 19 + ' 375)',
      path(
        'M0 -' +
          h +
          'l-5 ' +
          h * 0.25 +
          'h3l-10 ' +
          h * 0.22 +
          'h5l-11 ' +
          h * 0.26 +
          'h8L-26 0H26L10 -' +
          h * 0.27 +
          'h8L7 -' +
          h * 0.53 +
          'h5L2 -' +
          h * 0.75 +
          'h3Z',
        '#150f2b',
        'none'
      )
    )
  })
const hotel = svg(
  640,
  444,
  defs +
    '<path fill="url(#sky)" d="M0 0H640V444H0Z"/>' +
    stars(640, 235, 155) +
    circle(320, 218, 162, 'none', '#cd98aa', 0.7) +
    circle(320, 218, 154, 'none', '#e3b793', 1) +
    rays(92, 162, 20, 320, 218) +
    circle(320, 186, 101, '#ffd9a3', 'none') +
    circle(320, 186, 92, 'none', '#d89078') +
    seq(30, i => path('M' + (270 - i * 1.6) + ' ' + (105 + i * 3) + 'h' + (100 + 3.2 * i), 'none', '#ffcb86', 0.75)) +
    star(320, 38, 19) +
    star(128, 99, 10) +
    star(491, 122, 8) +
    star(528, 75, 5) +
    half +
    g('translate(640 0) scale(-1 1)', half) +
    tower(320, 153, 106, 9, 6) +
    tower(320, 130, 70, 10, 4) +
    tower(320, 113, 36, 9, 2) +
    path('M320 58V112M314 111V92H326V111M307 111V99H333V111', ink, gold, 2) +
    path('M295 351V169L320 139L345 169V351Z', '#2e1b45', gold, 2) +
    seq(5, i => path('M' + (303 + 8 * i) + ' 328V' + (160 + Math.abs(2 - i) * 9), 'none', '#d99683', 2)) +
    g('translate(320 205)', circle(0, 0, 30, ink) + circle(0, 0, 27) + g('scale(.82)', eye)) +
    path('M274 356V289L320 254L366 289V356Z', ink, gold, 2) +
    path('M295 356V314A25 25 0 0 1 345 314V356Z', '#ffba7a', gold, 2) +
    seq(5, i => path('M' + (300 + i * 10) + ' 355V309L320 290', 'none', '#742f48', 2)) +
    path('M248 352H392L411 367H229Z', '#462242') +
    seq(4, i => path('M' + (259 - i * 9) + ' ' + (355 + i * 4) + 'h' + (122 + i * 18))) +
    path('M0 369H640V444H0Z', '#1d1133', 'none') +
    seq(96, i =>
      path('M' + (320 + (rand() - 0.5) * 410) + ' ' + (370 + rand() * 72) + 'h' + rand() * 32, 'none', i % 3 ? '#74416c' : '#f8ae79', 1.2)
    ) +
    '<path fill="url(#fade)" d="M0 365H640V444H0Z"/>'
)
fs.writeFileSync('public/palace.svg', hotel)
const emblem = svg(
  180,
  180,
  defs +
    circle(90, 90, 89, ink, gold, 2) +
    circle(90, 90, 83, 'none', gold, 1) +
    rays(64, 58, 18, 90, 90) +
    g('translate(90 90)', path('M0 -69L44 0L0 69L-44 0Z', ink) + path('M0 -60L38 0L0 60L-38 0Z') + eye + star(0, -32, 7) + star(0, 32, 7))
)
// Backdrop: tiny quiet stars only, so that nothing competes with the table.
const dust = (w, h, n) => seq(n, () => circle(rand() * w, rand() * h, 0.3 + rand() * 0.6, cream, 'none'))
fs.writeFileSync('public/constellation.svg', svg(520, 680, '<g opacity=".7">' + dust(520, 680, 145) + '</g>'))

const sword = path('M0 -29L4 -16L2 12H-2L-4 -16Z', 'url(#foil)') + path('M-14 8Q0 17 14 8M0 13V25', 'none', gold, 3) + star(0, 26, 4)
const chalice =
  path('M-16 -18Q-16 2 0 7Q16 2 16 -18Z M0 7V20L-12 24H12L0 20', 'url(#foil)') +
  path('M-10 -15Q-10 -2 0 2M0 1V-15M10 -15Q10 -2 1 2', 'none', ink) +
  star(0, -24, 5)
const baton = g(
  'rotate(28)',
  path('M-2 26V-21L0 -29L2 -21V26Z', 'url(#foil)') +
    path('M-3 -8Q-15 -9 -12 -20Q-2 -18 -3 -8M3 9Q14 7 12 -5Q2 -1 3 9', gold) +
    star(7, -14, 5)
)
const coin = circle(0, 0, 22, 'url(#foil)') + circle(0, 0, 18, ink) + path('M0 -16L9 13L-15 -5H15L-9 13Z')
const sun = circle(0, 0, 15, 'url(#foil)') + rays(32, 18, 12) + path('M-10 -2L-4 -1M4 -1L10 -2M-3 7Q0 9 3 7', 'none', ink)
const crown =
  path('M-18 10L-24 -12L-9 -4L0 -22L9 -4L24 -12L18 10Z M-18 14H18V19H-18Z', 'url(#foil)') + path('M-8 7L0 -9L8 7Z', ink) + star(0, 2, 4)
const wheel =
  circle(0, 0, 23) +
  circle(0, 0, 18) +
  seq(8, i => g('rotate(' + 45 * i + ')', path('M0 0V-26') + circle(0, -25, 3, cream))) +
  circle(0, 0, 7, ink) +
  star(0, 0, 6)
const scales =
  path('M0 24V-23M-22 -13H22M-18 -13L-27 4H-9L-18 -13M18 -13L9 4H27L18 -13M-10 24H10') +
  path('M-27 4Q-18 20 -9 4M9 4Q18 20 27 4', gold) +
  star(0, -19, 8)
const majors = [
  path('M-24 19Q-20 -17 -4 -6Q8 -40 25 -15Q10 -13 7 2L21 8Q0 9 -4 17L-19 18M-26 27Q-15 9 14 -11', 'url(#foil)') + star(18, 16, 5),
  baton + star(-17, -18, 8) + star(20, -26, 5),
  moon + g('translate(0 19) scale(.65)', eye),
  crown + star(0, 27, 5),
  g('scale(.8)', crown) + g('translate(0 16) scale(.62)', sword),
  g('rotate(38)', key) + g('rotate(-38)', key),
  circle(-10, 0, 15) + circle(10, 0, 15) + star(0, 0, 9) + star(0, -25, 6),
  wheel + g('translate(0 -23) scale(.55)', crown),
  g('rotate(45)', sword) + g('rotate(-45)', sword),
  path('M-15 -10L0 -24L15 -10V17H-15ZM-19 -10H19M-19 21H19M-10 -10V17M10 -10V17', ink) + star(0, 4, 10) + circle(0, -25, 4),
  wheel,
  scales,
  g('rotate(180)', key) + path('M-20 -27H20M0 -27V-20'),
  path('M-10 19L-12 10Q-29 -2 -15 -19Q0 -30 15 -19Q29 -2 12 10L10 19Z', cream) +
    circle(-8, 0, 5, ink) +
    circle(8, 0, 5, ink) +
    path('M0 5L-3 10H3Z M-6 15V20M0 15V20M6 15V20', ink, ink),
  g('translate(-11 -12) rotate(45) scale(.55)', chalice) + g('translate(11 14) scale(.55)', chalice) + path('M-4 -19Q19 -12 12 3'),
  path('M-24 -22Q-27 1 -11 0L0 23L11 0Q27 1 24 -22Q15 -4 0 -12Q-15 -4 -24 -22Z', 'url(#foil)') + g('scale(.5)', eye),
  path('M-18 24H18L12 -7H-12Z M-14 -12L-18 -22L0 -18L14 -28L12 -15Z', gold) + path('M-3 24V13H3V24M-4 0H4', 'none', ink, 3),
  star(0, 0, 26) + g('rotate(45)', star(0, 0, 17)) + circle(0, 0, 4, ink),
  moon,
  sun,
  g('rotate(45)', chalice) + star(15, -13, 7),
  circle(0, 0, 23) + path('M-23 0H23M0 -23Q-23 0 0 23Q23 0 0 -23M-19 -12H19M-19 12H19') + star(0, 0, 9)
]
const roman = [
  '0',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
  'XVI',
  'XVII',
  'XVIII',
  'XIX',
  'XX',
  'XXI'
]
const cards = seq(78, i => {
  const suit = Math.floor((i - 22) / 14),
    rank = ((i - 22) % 14) + 1
  const face = i < 22 ? majors[i] : [chalice, sword, coin, baton][suit]
  const accent = ['#452568', '#492852', '#173c4e', '#523047', '#352858'][suit + 1] || '#452568'
  const motif =
    i < 22
      ? face
      : rank <= 10
        ? seq(rank, j => {
            const odd = rank % 2 === 1 && j === rank - 1,
              rows = Math.floor(rank / 2)
            return g(
              'translate(' +
                (odd ? 0 : j % 2 ? 17 : -17) +
                ' ' +
                (odd ? 0 : (Math.floor(j / 2) - (rows - 1) / 2) * Math.min(32, 70 / Math.max(1, rows - 1))) +
                ') scale(' +
                (rank === 1 ? 1 : rank < 5 ? 0.45 : rank < 9 ? 0.34 : 0.27) +
                ')',
              face
            )
          })
        : g('translate(0 7) scale(.8)', face) + g('translate(0 -28) scale(.44)', [key, wheel, moon, crown][rank - 11])
  const top = i < 22 ? roman[i] : rank < 11 ? String(rank) : ['V', 'C', 'D', 'R'][rank - 11]
  const frame =
    path('M14 4H86Q86 14 96 14V151Q86 151 86 161H14Q14 151 4 151V14Q14 14 14 4Z', accent, 'url(#foil)', 1.3) +
    path('M18 8H82L92 18V147L82 157H18L8 147V18Z', 'none', gold, 0.6)
  return (
    '<symbol id="t' +
    i +
    '" viewBox="0 0 100 165" color="' +
    gold +
    '"><rect width="100" height="165" rx="8" fill="' +
    ink +
    '"/>' +
    frame +
    stars(76, 0, 0) +
    g(
      'translate(50 81)',
      circle(0, 0, 38, 'none', '#a27c82', 0.6) +
        rays(48, 33, 5) +
        path('M0 -57L40 0L0 57L-40 0Z', 'none', '#b88e81', 0.8) +
        circle(0, 0, 31, ink, gold, 0.7) +
        motif
    ) +
    [17, 83].map(x => star(x, 24, 5) + star(x, 141, 5)).join('') +
    star(50, 146, 6) +
    path('M16 40H26L40 26M84 40H74L60 26M16 125H26L40 139M84 125H74L60 139') +
    '<text x="50" y="21" fill="' +
    cream +
    '" font-size="12" font-family="Georgia,serif" text-anchor="middle">' +
    top +
    '</text></symbol>'
  )
})
fs.writeFileSync(
  'public/tirage.svg',
  svg(100, 165, defs + cards).replace(/\d+\.\d{4,}/g, v => String(+Number(v).toFixed(2)))
)
