'use client'
import {useEffect, useState, type CSSProperties} from 'react'
import {PLEA} from '../../lib/engine/settings'
// Discussion et plaidoirie : des bougies, une par minute, les mêmes sur tous les téléphones. On voit d'un coup d'œil combien ont brûlé.
// Purement indicatif : rien ne se lance quand elles s'éteignent.
export function Candles({elapsed, count, text}: {elapsed: number; count: number; text: string}) {
  const [start] = useState(elapsed),
    [ms, tick] = useState(elapsed)
  useEffect(() => {
    const zero = Date.now() - start,
      t = setInterval(() => tick(Date.now() - zero), 500)
    return () => clearInterval(t)
  }, [])
  const s = Math.floor(ms / 1000),
    burnt = Math.min(count, Math.floor(ms / PLEA))
  return (
    <div className="plea">
      <div
        className="candles"
        style={{'--n': Math.max(6, count)} as CSSProperties}
        role="img"
        aria-label={burnt + ' bougie' + (burnt > 1 ? 's' : '') + ' sur ' + count + ' consumée' + (burnt > 1 ? 's' : '')}
      >
        {Array.from({length: count}, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 40 112"
            className={i < burnt ? 'burnt' : i === burnt ? 'burning' : 'waiting'}
            style={
              {
                '--from': (i * PLEA - start) / 1000 + 's',
                '--burn': PLEA / 1000 + 's',
                '--part': Math.min(1, Math.max(0, ms / PLEA - i))
              } as CSSProperties
            }
          >
            <clipPath id={'wax' + i}>
              <rect x="0" y="0" width="40" height="101" />
            </clipPath>
            <ellipse className="halo" cx="20" cy="30" rx="20" ry="26" />
            <g clipPath={'url(#wax' + i + ')'}>
              <g className="melt">
                <path className="wax" d="M10 40c0-3 3-4 5-3s4 2 6 0 7-2 9 1v74H10Z" />
                <path className="shade" d="M25 39c2-2 4-1 5 1v72h-5Z" />
                <path className="drip" d="M12 40v11a2.5 2.5 0 0 0 5 0v-6" />
                <path className="drip late" d="M27 41v18a2 2 0 0 0 4 0V44" />
                <path className="wick" d="M20 39v-7" />
                <g className="flame">
                  <path className="outer" d="M20 8c7 9 9 14 6 20a7 7 0 0 1-12 0c-3-6-1-11 6-20Z" />
                  <path className="inner" d="M20 18c3 4 4 7 2 10a3 3 0 0 1-4 0c-2-3-1-6 2-10Z" />
                </g>
              </g>
            </g>
            <path className="smoke" d="M20 92c-6-9 6-14 0-23s6-14 0-23" />
            <path className="dish" d="M4 101H36L32 109H8Z" />
          </svg>
        ))}
      </div>
      <strong role="timer">{Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')}</strong>
      <p>{text}</p>
    </div>
  )
}
