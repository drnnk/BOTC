import {withRoles} from '../parts/RoleLink'
import {isDay} from '../../lib/engine/settings'
import {Targets} from '../card/Targets'
import {Guide} from '../parts/Guide'
import Install from '../parts/Install'
import {RoleGuide} from '../parts/RoleGuide'
import {Rules} from '../parts/Rules'
import {MusicBox, VoiceButton, VoiceOptions} from '../parts/Sound'
import {typo, useSession} from '../session'
import {TownSquare, TravellerSheet} from '../table/Seating'
import {VoteMap} from '../table/VoteMap'

// Le menu ☰ pendant la partie.
export function Menu() {
  const {s, p, panel, error, panels, home, pause} = useSession()
  const day = isDay(s.phase)
  return (
    <section className="drawer">
      <RoleGuide mask={s.mask} hide={() => panels.setChoosing(false)} />
      {!panel && <Install />}
      <TownSquare people={s.roster} name={p.name} />
      <TravellerSheet size={s.roster.length} />
      <Guide state={s} pc={!!panel} />
      {day && p.alive && !p.shot && (
        <details>
          <summary>Tirer sur quelqu’un</summary>
          <p>
            Choisis une cible puis confirme. Le tir sera annoncé à tous. Exemple fictif : Iris tire sur Lou. Si Lou survit, Iris a pu
            bluffer ou simplement manquer le Démon. Seul le vrai {withRoles('Tireur')} peut tuer, les autres peuvent bluffer. Même raté, le
            tir est dépensé.
          </p>
          <Targets op="shot" valid={() => true} />
        </details>
      )}
      {!panel && (
        <>
          <MusicBox />
          <VoiceButton />
          <VoiceOptions />
        </>
      )}
      {s.votes.length > 0 && (
        <details>
          <summary>Historique des votes</summary>
          <VoteMap votes={s.votes} roster={s.roster} />
        </details>
      )}
      <details>
        <summary>Journal de la séance</summary>
        {s.news.map((x, i) => (
          <p key={i}>{typo(x)}</p>
        ))}
      </details>
      <Rules mask={s.mask} />
      {!panel &&
        (s.phase === 'Épilogue' ? (
          <button className="link" onClick={home}>
            Nouvelle partie
          </button>
        ) : s.demo || error ? (
          <button className="link" onClick={home}>
            Quitter la table
          </button>
        ) : (
          <button className="link" onClick={pause}>
            Retour à l’accueil · ta place est gardée
          </button>
        ))}
    </section>
  )
}
