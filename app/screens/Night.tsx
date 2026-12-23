import {Allies} from '../card/Allies'
import {Advance} from '../parts/Advance'
import {Gazette} from '../parts/Gazette'
import {Headline} from '../parts/Headline'
import {useSession} from '../session'

// La nuit. Tout le monde lit et fait la même chose, pouvoir ou pas.
export function Night() {
  const {s, p, send, pending, panels} = useSession()
  // Même bouton pour tous, pouvoir ou pas. La fenêtre de choix se rouvre aussitôt.
  async function redo() {
    await send('undo', p.scene)
    panels.setChoosing(true)
  }
  const done = p.rode && (p.paged || !s.paper)
  return (
    <>
      {s.turn > 1 && !p.rode && (
        <Headline text={s.news.filter(x => x.startsWith('Aucune exécution') || x.startsWith('On exécute ')).at(-1) || ''} />
      )}
      {!s.masked ? (
        <p>Le cercle fait silence. Consulte ta carte en privé et vérifie si un esprit te répond.</p>
      ) : (
        <>
          {!p.rode ? (
            <p>
              Fais monter la cabine, lis ta carte et touche « Faire mon choix ». Tout le monde touche {s.slots === 3 ? 'trois' : 'deux'}{' '}
              noms, puis valide en même temps.
            </p>
          ) : s.paper ? (
            <Gazette pages={p.pages} busy={pending} right={() => send('page', p.scene)} done={p.paged} />
          ) : (
            <p>Ton choix est fait. Garde le silence, le jour se lève quand tout le monde a choisi.</p>
          )}
          {p.undo && (
            <button type="button" className="dark" disabled={pending} onClick={redo}>
              Je me suis trompé : refaire mon choix
            </button>
          )}
          <div className="progress" aria-live="polite">
            {s.aboard} / {s.roster.length} sont prêts pour le réveil.{done ? ' Garde un œil sur ta carte.' : ''}
          </div>
          {s.turn === 1 && <Allies n={s.roster.length} />}
        </>
      )}
    </>
  )
}
// Le réveil : chacun ouvre sa carte, indice ou pas.
export function Dawn() {
  const {s, p, panels} = useSession()
  const unread = p.alive && panels.readStep !== s.step && !p.pass
  return (
    <>
      {s.paper
        ? !p.paged && <p>Ouvre ta carte. Tes indices et une page de la gazette t’y attendent.</p>
        : unread && <p>Tes indices de la nuit sont sur ta carte.</p>}
      <Advance />
    </>
  )
}
