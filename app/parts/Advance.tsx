import {useSession} from '../session'
// Le bouton « Passer à… », et combien de personnes l'ont déjà touché. La partie avance quand tout le monde est prêt.
export function Advance() {
  const {s, p, send, pending, panels} = useSession()
  const dawn = s.phase === 'Réveil',
    talking = s.phase === 'Discussion',
    n = s.roster.length
  // Au réveil, le bouton s'allume pour tous en même temps : lire vite ou lentement ne dit rien.
  const sync = dawn && s.masked && !s.demo
  const next = dawn
    ? 'Passer au jour'
    : talking
      ? 'Passer aux nominations'
      : s.phase === 'Défense'
        ? 'Passer au vote'
        : s.botNom
          ? 'Laisser un bot accuser quelqu’un'
          : 'Passer sans nommer'
  const label = p.pass
    ? 'C’est noté ✓ · Annuler'
    : !sync || s.go
      ? next
      : p.armed || panels.readStep === s.step
        ? 'On attend tout le monde · ' + s.armed + ' / ' + n
        : 'Ouvre d’abord ta carte'
  // Avant les nominations, une question secrète à chacun.
  const press = () => {
    if (talking && s.masked && !p.pass) {
      panels.clear()
      panels.setRumorStep(s.step)
    } else void send('pass', p.pass ? 'no' : 'yes')
  }
  return (
    <div className="advance">
      <button
        className={p.pass ? 'dark' : ''}
        disabled={pending || (s.paper && dawn && !p.paged) || (sync && !s.go && !p.pass)}
        onClick={press}
      >
        {label}
      </button>
      <div className="progress" aria-live="polite">
        {talking && s.masked && !s.demo ? (
          <>
            <span className="readyDots" aria-hidden="true">
              {s.roster.map((_, i) => (
                <i key={i} className={i < s.readyCount ? 'on' : ''} />
              ))}
            </span>
            {s.readyCount} / {n} {s.readyCount > 1 ? 'attendent' : 'attend'} les nominations
            {s.call < 0 ? <small>À {Math.ceil(n / 2)}, il restera une minute pour revenir à table.</small> : null}
          </>
        ) : (
          <>
            {s.readyCount} / {n} ont confirmé{p.pass ? ' · En attente du groupe' : ''}
          </>
        )}
      </div>
    </div>
  )
}
