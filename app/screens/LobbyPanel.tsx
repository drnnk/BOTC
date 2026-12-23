import {Guide} from '../parts/Guide'
import {Notices} from '../parts/Notices'
import {Rules} from '../parts/Rules'
import {useSession} from '../session'
import {Seating, TravellerSheet} from '../table/Seating'

// Test PC : une colonne par joueur, tout sur le même écran.
export function LobbyPanel() {
  const {s, p, send, pending} = useSession()
  return (
    <main className="play">
      <Notices />
      <section>
        <h2>{p.name}</h2>
        <Guide state={s} pc />
        <Seating name={p.name} people={s.roster} size={s.places} busy={pending} choose={n => send('place', String(n))} />
        <TravellerSheet size={s.places || Math.max(5, s.total)} />
        <button disabled={pending || s.total !== s.places || s.roster.some(q => !q.place)} onClick={() => send('ready', s.layout)}>
          {p.ready ? 'C’est noté ✓ · Annuler' : 'C’est bon pour moi'}
        </button>
        <Rules mask={s.mask} />
      </section>
    </main>
  )
}
