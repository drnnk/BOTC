import {Dead} from './Icon'
import {useSession, type View} from '../session'
import {roles} from '../../lib/script'
// La liste des joueurs : qui est en vie, qui vote, et les rôles une fois la partie finie.
export function Roster() {
  const {s, p} = useSession(),
    end = s.phase === 'Épilogue',
    vote = s.phase === 'Vote'
  const state = (q: View['roster'][number]) =>
    end
      ? roles[q.role]
      : vote
        ? (q.hand ? 'Main levée' : q.abstained ? 'Abstention' : '—') + (q.counted ? ' ✓' : '')
        : q.alive
          ? 'En vie'
          : q.ghost
            ? '1 voix'
            : '0 voix'
  return (
    <>
      {s.roster.map((q, i) => (
        <div className="seat" key={i}>
          <span>
            {i + 1} · {q.name}
            {q.name === p.name ? ' (toi)' : ''}
            {!q.alive && <Dead />}
          </span>
          <span>{state(q)}</span>
        </div>
      ))}
    </>
  )
}
