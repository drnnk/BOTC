import {category, roles} from '../../lib/script'
import {useSession, type View} from '../session'
import {Dead} from './Icon'
import {Coin, Power} from './RoleGuide'
type Guest = View['roster'][number]
// La liste des joueurs : qui est en vie, et qui vote.
export function Roster() {
  const {s, p} = useSession(),
    vote = s.phase === 'Vote'
  const state = (q: Guest) =>
    vote
      ? (q.hand ? 'Main levée' : q.abstained ? 'Abstention' : '—') + (q.counted ? ' ✓' : '')
      : q.alive
        ? 'En vie'
        : q.ghost
          ? 'Fantôme · 1 vote'
          : 'Fantôme · 0 vote'
  return (
    <>
      {s.roster.map((q, i) => (
        <div className="seat" key={i}>
          <span>
            {i + 1} · {q.name}
            {q.name === p.name ? ' (toi)' : q.bot ? ' · bot' : ''}
            {!q.alive && <Dead />}
          </span>
          <span>{state(q)}</span>
        </div>
      ))}
    </>
  )
}
// À la fin, chaque joueur se touche : sa carte s'ouvre et explique son pouvoir. C'est là qu'on apprend les rôles.
export function Revealed() {
  const {s, p} = useSession()
  return (
    <div className="revealed">
      <p>Touche un joueur pour découvrir son pouvoir.</p>
      {s.roster.map((q, i) => (
        <details key={i} name="revealed">
          <summary>
            <span>
              {q.name}
              {q.name === p.name ? ' (toi)' : q.bot ? ' · bot' : ''}
              {!q.alive && <Dead />}
            </span>
            <strong data-camp={q.good ? 'bien' : 'mal'}>{roles[q.role]}</strong>
          </summary>
          <div className="bio">
            <Coin i={q.role} />
            <div>
              <strong>{roles[q.role]}</strong>
              <small>
                {category(q.role)} · {q.good ? 'Bien' : 'Mal'}
              </small>
              <Power i={q.role} />
            </div>
          </div>
        </details>
      ))}
    </div>
  )
}
