import {useState} from 'react'

// Largeur approchée d'un prénom : on ne resserre que ceux qui déborderaient, jamais on n'étire.
const wide = (t: string) => [...t].reduce((w, c) => w + (/[MWÆŒ@]/i.test(c) ? 14 : /[ijlt.' ’]/i.test(c) ? 6 : 10), 0)
type Ballot = {day: number; target: number; voters: number[]}
export function VoteMap({votes, roster}: {votes: Ballot[]; roster: {name: string}[]}) {
  const [index, choose] = useState(-1)
  const i = index < 0 ? votes.length - 1 : index
  const {day, target, voters} = votes[i]
  const points = roster.map((p, j) => {
    const t = (2 * Math.PI * j) / roster.length
    return {x: Math.sin(t), y: -Math.cos(t), name: p.name}
  })
  const room = points.length >= 14 ? 56 : 66
  const dest = points[target],
    names = voters.map(j => points[j].name).join(', ')
  return (
    <figure className="voteMap">
      <div className="orn">
        Jour {day} · Vote {i + 1}
      </div>
      <figcaption>
        {voters.length} voix contre {dest.name}
      </figcaption>
      <svg viewBox="-222 -182 444 364" role="img" aria-label={'Contre ' + dest.name + ' · ' + (names || 'Aucune voix')}>
        <circle r="126" fill="#190c20" stroke="#996436" strokeWidth="2" />
        <circle r="120" fill="none" stroke="#825237" strokeDasharray="1 5" />
        <circle r="100" fill="none" stroke="#543046" />
        {voters.map(j => {
          const p = points[j]
          if (j === target)
            return (
              <g key={j} transform={'rotate(' + (360 * j) / points.length + ')'} fill="none" stroke="#ffdc84" strokeWidth="3">
                <path d="M-10 -109 C-43 -54 43 -54 10 -109" />
                <path d="M8 -96 L10 -109 22 -103" />
              </g>
            )
          const angle = (Math.atan2(dest.y - p.y, dest.x - p.x) * 180) / Math.PI
          const length = 126 * Math.hypot(dest.x - p.x, dest.y - p.y) - 22
          return (
            <g key={j} transform={'translate(' + 126 * p.x + ' ' + 126 * p.y + ') rotate(' + angle + ')'}>
              <path d={'M19 0 H' + (length - 6)} stroke="#ffdc84" strokeWidth="2.6" />
              <path transform={'translate(' + length + ' 0)'} d="M0 0 -12 -5 -10 0 -12 5Z" fill="#ffdc84" />
            </g>
          )
        })}
        {points.map(({x, y, name}, j) => {
          const yes = voters.includes(j),
            accused = j === target
          const label = Array.from(name)
          const side = Math.abs(x) > 0.46
          const tx = side ? 126 * x + Math.sign(x) * 26 : 144 * x
          const ty = side ? 135 * y : 126 * y + Math.sign(y) * 36
          const short = label.length > 6 ? label.slice(0, 5).join('') + '…' : name
          return (
            <g key={j} textAnchor="middle">
              <title>{name}</title>
              <circle
                cx={126 * x}
                cy={126 * y}
                r="18"
                stroke={accused ? '#ff8b89' : yes ? '#ffe9a8' : '#997b87'}
                strokeWidth={accused ? 3 : 1.5}
                fill={accused ? '#961932' : yes ? '#ffdb8d' : '#2e1b31'}
              />
              <text x={126 * x} y={126 * y + 6} fontSize="18" fontWeight="bold" fill={yes && !accused ? '#341224' : '#fff4df'}>
                {j + 1}
              </text>
              <text
                x={tx}
                y={ty + 6}
                textAnchor={side ? (x < 0 ? 'end' : 'start') : 'middle'}
                fontSize="17"
                {...(wide(short) > room ? {textLength: room, lengthAdjust: 'spacingAndGlyphs' as const} : {})}
                fill={accused ? '#ffa4a3' : yes ? '#ffe6a5' : '#d7c3d4'}
              >
                {short}
              </text>
            </g>
          )
        })}
      </svg>
      <div>{names ? 'Votes contre · ' + names : 'Personne n’a voté contre.'}</div>
      {votes.length > 1 && (
        <div className="voteNav">
          <button className="dark" disabled={!i} onClick={() => choose(i - 1)}>
            ‹ Précédent
          </button>
          <button className="dark" disabled={i === votes.length - 1} onClick={() => choose(i + 1)}>
            Suivant ›
          </button>
        </div>
      )}
    </figure>
  )
}
