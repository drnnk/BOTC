import {PrivateChoices} from './PrivateChoices'
import {Dead} from '../parts/Icon'
import {useSession} from '../session'
// Avant les nominations : un nom en secret. Le Mal, lui, choisit sur qui faire peser les soupçons.
export function RumorPick() {
  const {s, p, send, pending, panels} = useSession(),
    {chosen} = panels
  if (panels.rumorStep !== s.step || s.phase !== 'Discussion' || p.pass) return null
  return (
    <PrivateChoices
      close={() => {
        panels.setRumorStep(-1)
        panels.clear()
      }}
    >
      <div className="picker">
        <div className="choiceHead">
          <strong>{p.good ? 'Qui est le Démon, d’après toi\u00a0?' : 'Sur qui veux-tu faire peser les soupçons\u00a0?'}</strong>
          <small>{!p.good && 'Tu ne nommes personne. '}Personne ne verra ta réponse. Si un nom sort du lot, la rumeur circulera.</small>
        </div>
        <div className="targets">
          {s.roster.map((q, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={chosen[0] === i}
              disabled={pending || q.name === p.name}
              onClick={() => panels.choose('', [i])}
            >
              {q.name}
              {!q.alive && <Dead />}
            </button>
          ))}
        </div>
        <button className="submit" disabled={pending || !chosen.length} onClick={() => send('whisper', String(chosen[0]))}>
          {chosen.length ? 'Valider' : 'Choisis un nom'}
        </button>
      </div>
    </PrivateChoices>
  )
}
