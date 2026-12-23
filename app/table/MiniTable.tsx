import {skull} from '../parts/Icon'
import type {Seat} from './Dial'

const sun = (r: number) => (
  <>
    <circle r={r} />
    {Array.from({length: 8}, (_, i) => (
      <path key={i} transform={'rotate(' + 45 * i + ')'} d={'M-2 -' + (r + 4) + 'L0 -' + (r + 13) + 'L2 -' + (r + 4) + 'Z'} />
    ))}
  </>
)

// The whole table as one small badge for the top bar: who lives, who is me, who is accused, who votes.
export function MiniTable({
  people,
  name,
  nom,
  vote,
  day,
  open,
  toggle
}: {
  people: Seat[]
  name: string
  nom: string
  vote: boolean
  day: boolean
  open: boolean
  toggle: () => void
}) {
  const label = (open ? 'Réduire' : 'Agrandir') + ' la table'
  return (
    <button type="button" className="miniTable" aria-expanded={open} aria-label={label} title={label} onClick={toggle}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="80" fill={day ? '#6a3c58' : '#41265f'} stroke="#d5a774" strokeWidth="3" />
        <circle r="58" fill="none" stroke="#d5a77466" strokeWidth="2" />
        <g fill="#ffdfa4">{day ? sun(13) : <path d="M7 -26A26 26 0 1 0 26 12A24 24 0 0 1 7 -26Z" />}</g>
        {people.map((p, i) => {
          const t = (2 * Math.PI * i) / people.length,
            hand = vote && p.hand,
            self = p.name === name,
            accused = p.name === nom
          return (
            <g key={i} transform={'translate(' + (80 * Math.sin(t)).toFixed(1) + ' ' + (-80 * Math.cos(t)).toFixed(1) + ')'}>
              {(self || accused) && <path d="M0 -23L23 0L0 23L-23 0Z" fill={accused ? '#e0607f' : '#b592f5'} />}
              {p.alive ? (
                <circle r={people.length > 10 ? 11 : 14} fill="#f4d28d" stroke={hand ? '#88efd4' : '#170e2a'} strokeWidth={hand ? 7 : 4} />
              ) : (
                <>
                  <circle r={people.length > 10 ? 16 : 21} fill="#170e2a" stroke={hand ? '#88efd4' : 'none'} strokeWidth="6" />
                  <path
                    d={skull}
                    fill={p.ghost ? '#f1ebff' : '#8c80a6'}
                    fillRule="evenodd"
                    transform={'scale(' + (people.length > 10 ? 1.2 : 1.6) + ') translate(-12 -11.5)'}
                  />
                </>
              )}
            </g>
          )
        })}
      </svg>
    </button>
  )
}
