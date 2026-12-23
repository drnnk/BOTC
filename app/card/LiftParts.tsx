// Les pièces dessinées de l’ascenseur : cadran, grille, flèche.
import {liftAngle} from './motion'

const floors = ['R', '1', '2', '3', '4', '★']

export const Dial = ({needle, at}: {needle?: React.Ref<SVGGElement>; at?: number}) => (
  <svg className="liftDial" viewBox="0 0 120 46" width="120" height="46" aria-hidden="true">
    <path d="M6 44A54 42 0 0 1 114 44Z" className="plate" />
    {floors.map((f, i) => {
      const t = ((liftAngle(i / 5) - 90) * Math.PI) / 180
      return (
        <text key={f} x={(60 + 44 * Math.cos(t)).toFixed(1)} y={(43 + 33 * Math.sin(t)).toFixed(1)}>
          {f}
        </text>
      )
    })}
    <g ref={needle} className="needle" style={at === undefined ? undefined : {transform: 'rotate(' + liftAngle(at) + 'deg)'}}>
      <path d="M58.4 43L60 18L61.6 43Z" />
    </g>
    <circle cx="60" cy="43" r="4.5" className="lamp" />
  </svg>
)

// The folding gate is geometry, not a picture: bars, lattice and rivets keep their thickness while the panels close up.
// One half is 4 panels wide, drawn in px downwards. Folded, its bars stand 3 px apart along the edge of the card.
export const panels = 4,
  pitch = 80,
  tall = 1200,
  bar = 3

const rows = Array.from({length: tall / pitch + panels + 1}, (_, i) => (i - panels) * pitch)

const lattice = rows.map(y => `M0 ${y}L${panels} ${y + panels * pitch}M${panels} ${y}L0 ${y + panels * pitch}`).join('')

const bars = Array.from({length: panels + 1}, (_, i) => `M${i} 0V${tall}`).join('')

const rivets = rows
  .slice(panels)
  .flatMap(y => Array.from({length: panels + 1}, (_, i) => `M${i} ${y}h0`))
  .join('')

export const HalfGate = () => (
  <svg viewBox={`0 0 ${panels} ${tall}`} height={tall} preserveAspectRatio="none">
    <g className="fold">
      <rect width={panels} height={tall} />
      <g className="mesh">
        <path d={lattice} className="edge" />
        <path d={lattice} className="brass" />
      </g>
      <path d={bars} className="edge" />
      <path d={bars} className="shine" />
      <path d={rivets} className="mesh rivet" />
    </g>
  </svg>
)

export const Up = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 8"
    width="16"
    height="8"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 7L8 2L14 7" />
  </svg>
)
