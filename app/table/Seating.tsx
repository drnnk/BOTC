import {withRoles} from '../parts/RoleLink'
import {Dead, Skull} from '../parts/Icon'
import {distribution} from '../../lib/script'
function seatAngle(size: number, height: number, i: number) {
  // Approximate equal arc lengths, so the end seats don't bunch together.
  const arc = [0],
    x = 122,
    y = (height - 58) / 2
  for (let j = 1; j <= 360; j++) {
    const t = ((j - 0.5) * Math.PI) / 180
    arc.push(arc[j - 1] + Math.hypot(x * Math.cos(t), y * Math.sin(t)))
  }
  return (arc.findIndex(a => a >= (arc[360] * i) / size) * Math.PI) / 180
}
type Person = {name: string; place: number; ready: boolean}
export function Seating({
  people,
  name,
  size,
  busy,
  choose,
  slim = false
}: {
  slim?: boolean
  people: Person[]
  name: string
  size: number
  busy: boolean
  choose: (n: number) => void
}) {
  const seats = Array.from({length: size}, (_, i) => people.find(p => p.place === i + 1))
  const mine = seats.findIndex(p => p?.name === name)
  const count = seats.filter(Boolean).length
  const dense = size > 10
  const height = Math.max(350, size * 36)
  const y = (height - 58) / 2
  return (
    <div className="placement">
      {!slim && (
        <>
          <h3>Le grand salon</h3>
          <p>Choisissez un repère pour la place 1. Touchez votre place dans le sens des aiguilles d’une montre.</p>
        </>
      )}
      <div className="oval" style={{aspectRatio: '320 / ' + height}}>
        <div className="felt">
          <span>↻</span>
          <strong>{mine < 0 ? 'Ta place ?' : 'Place ' + (mine + 1)}</strong>
          <small>
            {count} / {size} places prises
          </small>
          {mine >= 0 && (
            <div className="adjacent">
              À ta gauche<b>{seats[(mine + 1) % size]?.name || 'Libre'}</b>À ta droite
              <b>{seats[(mine + size - 1) % size]?.name || 'Libre'}</b>
            </div>
          )}
        </div>
        {seats.map((p, i) => {
          const t = seatAngle(size, height, i)
          const label = p ? (i === mine ? 'Toi' : p.name) : 'Libre'
          return (
            <button
              type="button"
              className={'chair ' + (p ? 'occupied ' : '') + (mine === i ? 'mine' : '')}
              key={i}
              style={{left: 50 + 38 * Math.sin(t) + '%', top: 50 - ((100 * y) / height) * Math.cos(t) + '%', width: dense ? '19%' : '22%'}}
              aria-label={'Place ' + (i + 1) + ' · ' + label}
              aria-pressed={i === mine}
              disabled={busy || !!p}
              onClick={() => choose(i + 1)}
            >
              <b>
                {i + 1}
                {p?.ready ? ' ✓' : ''}
              </b>
              <span>{label}</span>
            </button>
          )
        })}
      </div>
      {mine >= 0 && (
        <button className="link" disabled={busy} onClick={() => choose(0)}>
          Libérer ma place
        </button>
      )}
      {!slim && (
        <>
          <div className="rosterPlaces">
            {seats.map((p, i) => (
              <div key={i} className="seat">
                <span>
                  {i + 1} · {p?.name || 'Libre'}
                  {i === mine ? ' (toi)' : ''}
                </span>
                <span>{p?.ready ? 'OK ✓' : ''}</span>
              </div>
            ))}
          </div>
          {count < people.length && (
            <p>
              À placer ·{' '}
              {people
                .filter(p => !p.place)
                .map(p => p.name)
                .join(', ')}
            </p>
          )}
          <small>Si le placement change, chacun devra confirmer à nouveau.</small>
        </>
      )}
    </div>
  )
}

const types = ['Médium', 'Profanes', 'Adeptes', 'Démons']
const sizes = Array.from({length: 11}, (_, i) => i + 5)
export function TravellerSheet({size}: {size: number}) {
  return (
    <details className="travellers">
      <summary>Fiche des Passagers · {size} joueurs</summary>
      <div className="parchment">
        <strong>Composition de départ</strong>
        <p>
          {distribution(size)
            .map((count, i) => count + ' ' + (count === 1 ? ['Médium', 'Profane', 'Adepte', 'Démon'][i] : types[i]))
            .join(' · ')}
        </p>
        <div className="scrollSheet">
          <table aria-label="Répartition de base selon le nombre de joueurs">
            <thead>
              <tr>
                <th scope="col">Joueurs</th>
                {sizes.map(n => (
                  <th key={n} scope="col" className={n === size ? 'current' : ''}>
                    {n === 15 ? '15+' : n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map((label, j) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {sizes.map(n => (
                    <td className={n === size ? 'current' : ''} key={n}>
                      {distribution(n)[j]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          Les morts comptent dans l’effectif initial. Les Passagers sont exclus du calcul. Certains pouvoirs, comme celui du{' '}
          {withRoles('Globe noir')}, modifient cette répartition.
        </small>
      </div>
    </details>
  )
}

export function TownSquare({people, name}: {people: {name: string; alive: boolean; ghost: boolean}[]; name: string}) {
  const size = people.length,
    height = Math.max(350, size * 36)
  const alive = people.filter(p => p.alive).length
  return (
    <details className="square">
      <summary>Registre des invités · {alive} en vie</summary>
      <div className="placement">
        <div className="oval" style={{aspectRatio: '320 / ' + height}}>
          <div className="felt">
            <span>✦</span>
            <strong>
              {alive} / {size}
            </strong>
            <small>en vie</small>
            <div className="adjacent">
              Votes de fantômes<b>{people.filter(p => !p.alive && p.ghost).length} restantes</b>
            </div>
          </div>
          {people.map((p, i) => {
            const t = seatAngle(size, height, i)
            const status = p.alive ? 'En vie' : p.ghost ? 'Fantôme, un vote' : 'Fantôme, plus de vote'
            return (
              <div
                key={i}
                className={'life ' + (p.alive ? 'living' : p.ghost ? 'voteLeft' : 'spent')}
                aria-label={p.name + ' · ' + status}
                style={{left: 50 + 38 * Math.sin(t) + '%', top: 50 - ((100 * (height - 58)) / 2 / height) * Math.cos(t) + '%'}}
              >
                <b>{p.alive ? i + 1 : <Skull />}</b>
                <span>{p.name === name ? 'Toi' : p.name}</span>
              </div>
            )
          })}
        </div>
        <div className="lifeKey">
          <span>
            <i className="living" />
            En vie
          </span>
          <span>
            <i className="voteLeft" />
            Mort · 1 voix
          </span>
          <span>
            <i className="spent" />
            Mort · 0 voix
          </span>
        </div>
        {people.map((p, i) => (
          <div className="seat" key={i}>
            <span>
              {i + 1} · {p.name}
              {p.name === name ? ' (toi)' : ''}
            </span>
            <span>
              {p.alive ? 'En vie' : p.ghost ? '1 vote' : '0 vote'}
              {!p.alive && <Dead />}
            </span>
          </div>
        ))}
      </div>
    </details>
  )
}
