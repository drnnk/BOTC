import {Prizes} from '../parts/Gazette'
import {Headline} from '../parts/Headline'
import {Revealed} from '../parts/Roster'
import {Detective, Story} from '../parts/Story'
import {useSession} from '../session'

// La fin : qui gagne, qui était qui, et le bilan des soupçons.
export function End() {
  const {s, panel, home} = useSession()
  return (
    <>
      <Headline text={s.news.at(-1) || ''} />
      {s.masked && (s.news.at(-1) || '').includes('Victoire du Bien') && <Detective people={s.roster} votes={s.votes} />}
      <h3>Grand salon</h3>
      <Revealed />
      {s.masked && (
        <>
          <Story people={s.roster} votes={s.votes} />
          <Prizes people={s.roster} paper={s.paper} ghosts={s.ghosts} />
        </>
      )}
      {!panel && (
        <button className="link" onClick={home}>
          Nouvelle partie
        </button>
      )}
    </>
  )
}
