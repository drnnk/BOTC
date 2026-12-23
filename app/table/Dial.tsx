// La grande table, avec les prénoms autour.
import {useEffect, useId, useRef} from 'react'
import {skull} from '../parts/Icon'

export type Seat = {name: string; alive: boolean; ghost: boolean; hand: boolean; counted: boolean}

export function Salon({
  people,
  name,
  title,
  nom,
  vote,
  day,
  open = true,
  close
}: {
  people: Seat[]
  name: string
  title: string
  nom: string
  vote: boolean
  day: boolean
  open?: boolean
  close?: () => void
}) {
  const root = useRef<HTMLDivElement>(null),
    dismiss = useRef(close)
  useEffect(() => {
    dismiss.current = close
  })
  // Any gesture elsewhere folds the table back. The badge keeps its own toggle.
  useEffect(() => {
    if (!open || !dismiss.current) return
    const mine = root.current?.parentElement?.querySelector('.miniTable')
    const away = (e: Event) => {
      const t = e.target as Node
      if (!root.current?.contains(t) && !mine?.contains(t)) dismiss.current?.()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss.current?.()
    }
    const events = ['pointerdown', 'wheel', 'focusin'] as const
    for (const name of events) document.addEventListener(name, away, {capture: true, passive: true})
    document.addEventListener('keydown', key)
    return () => {
      for (const name of events) document.removeEventListener(name, away, {capture: true})
      document.removeEventListener('keydown', key)
    }
  }, [open])
  const id = 'foil' + useId().replace(/:/g, '')
  const n = people.length,
    alive = people.filter(p => p.alive).length
  const dense = n > 10,
    h = dense ? 446 : n > 7 ? 378 : 324,
    cy = h / 2
  const radius = 128,
    ry = cy - 34
  return (
    <div ref={root} className={'salon' + (open ? '' : ' tucked')}>
      <button
        type="button"
        className="dialToggle"
        aria-label={'Réduire la table · ' + title + ' · ' + alive + ' en vie sur ' + n}
        onClick={close}
      >
        <svg
          className="dial"
          viewBox={'0 0 360 ' + h}
          role="img"
          aria-label={'Grand salon · ' + title + ' · ' + alive + ' en vie sur ' + n}
        >
          <defs>
            <linearGradient id={id} x2="1" y2="1">
              <stop stopColor="#b47e57" />
              <stop offset=".34" stopColor="#ffedba" />
              <stop offset=".69" stopColor="#b78357" />
              <stop offset="1" stopColor="#ffe7b0" />
            </linearGradient>
            <radialGradient id={id + 'sky'}>
              <stop stopColor={day ? '#79485f' : '#593778'} />
              <stop offset="1" stopColor="#1c1035" />
            </radialGradient>
          </defs>
          <g transform={'translate(180 ' + cy + ')'} stroke={'url(#' + id + ')'} fill="none">
            <ellipse rx={radius} ry={ry} fill={'url(#' + id + 'sky)'} />
            {[-9, -5, 6, 13].map((r, j) => (
              <ellipse
                key={r}
                rx={radius + r}
                ry={ry + r}
                strokeWidth={j === 2 ? 1.5 : 0.6}
                strokeDasharray={j === 3 ? '1 5' : undefined}
              />
            ))}
            {Array.from({length: 96}, (_, j) => {
              const t = (j * Math.PI) / 48,
                d = j % 8 ? 5 : 12
              return (
                <path
                  key={j}
                  strokeWidth={j % 8 ? 0.55 : 1.2}
                  d={'M' + Math.sin(t) * 110 + ' ' + Math.cos(t) * (ry - 18) + 'l' + Math.sin(t) * d + ' ' + Math.cos(t) * d}
                />
              )
            })}
            <g opacity=".36" strokeWidth=".7">
              {[0, 45, 90, 135].map(d => (
                <rect key={d} transform={'rotate(' + d + ')'} x="-70" y="-70" width="140" height="140" />
              ))}
              <circle r="91" />
              <circle r="87" />
              <circle r="77" strokeDasharray="1 4" />
            </g>
            <path d="M-78 -29H-30L-22 -37H22L30 -29H78M-78 30H-30L-22 38H22L30 30H78" />
            <path d="M-6 55L0 47L6 55L0 63Z" fill="#edc58b" />
            <g transform="translate(0 -58)" fill="#ffdfa4" stroke="none">
              {day ? (
                <>
                  <circle r="9" />
                  {Array.from({length: 12}, (_, i) => (
                    <path key={i} transform={'rotate(' + 30 * i + ')'} d="M-1 -11L0 -18L1 -11Z" />
                  ))}
                </>
              ) : (
                <path d="M4 -15A15 15 0 1 0 15 7A14 14 0 0 1 4 -15M9 -10L10 -6L14 -5L10 -4L9 0L8 -4L4 -5L8 -6Z" />
              )}
            </g>
          </g>
          <text x="180" y={cy - 1} fill="#ffedbe" textAnchor="middle" fontSize={title.length > 9 ? 19 : 26} letterSpacing="1.2">
            {title.toUpperCase()}
          </text>
          <text x="180" y={cy + 20} fill="#f3d9bd" textAnchor="middle" fontSize="12" letterSpacing="1.6">
            {alive} / {n} EN VIE
          </text>
          {people.map((p, i) => {
            const t = (2 * Math.PI * i) / n,
              x = 180 + radius * Math.sin(t),
              y = cy - ry * Math.cos(t)
            const self = p.name === name,
              candidate = p.name === nom,
              hand = vote && p.hand
            const color = p.alive ? 'url(#' + id + ')' : p.ghost ? '#dcc9f4' : '#231731'
            const label = self ? 'Toi' : p.name
            const w = Math.min(dense ? 55 : 82, Math.max(34, label.length * 7 + 14))
            return (
              <g key={i} transform={'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')'}>
                <title>
                  {p.name} · {p.alive ? 'En vie' : p.ghost ? 'Parmi les morts, une voix' : 'Parmi les morts, plus de voix'}
                </title>
                {(self || candidate) && <path d="M0 -25L23 -4L0 17L-23 -4Z" fill={candidate ? '#bf526d' : '#ac85ef'} stroke="#ffedbc" />}
                <circle cy="-4" r="17" stroke={hand ? '#88efd4' : '#d5a774'} strokeWidth={hand ? 4 : 1} fill="#170e2a" />
                <circle cy="-4" r="14" fill={color} />
                {p.alive ? (
                  <text x="0" y="1" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#291536">
                    {i + 1}
                  </text>
                ) : (
                  <path
                    d={skull}
                    fill={p.ghost ? '#291536' : '#d2badf'}
                    fillRule="evenodd"
                    transform="translate(0 -4) scale(.92) translate(-12 -11.5)"
                  />
                )}
                <rect x={-w / 2} y="14" width={w} height="18" rx="4" fill="#170e2a" />
                <text y="27" textAnchor="middle" fill={self ? '#ffde98' : '#fff1df'} fontSize="13">
                  {label.length > (dense ? 6 : 9) ? label.slice(0, dense ? 5 : 8) + '…' : label}
                </text>
              </g>
            )
          })}
        </svg>
      </button>
      {nom && (
        <div className="dialKey voteKey">
          {vote && <span className="hand">Main levée</span>}
          <span className="accused">Accusé</span>
          <span className="self">Toi</span>
        </div>
      )}
      <div className="dialKey">
        <span>En vie</span>
        <span>Mort · 1 voix</span>
        <span>Mort · 0 voix</span>
      </div>
    </div>
  )
}
