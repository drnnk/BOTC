import {useSession} from '../session'
// Les messages au-dessus de l'écran : une erreur, ou un envoi en cours.
export const Notice = ({error, pending, close}: {error: string; pending: boolean; close: () => void}) => (
  <>
    {error && (
      <p onClick={close} role="alert">
        {error}
      </p>
    )}
    {pending && (
      <div className="pending" role="status">
        Enregistrement…
      </div>
    )}
  </>
)
export function Notices() {
  const {error, setError, pending} = useSession()
  return <Notice error={error} pending={pending} close={() => setError('')} />
}
// En partie, rien n'est perdu : on parle de pause, pas de départ. Au salon, la place est vraiment libérée, on le dit.
export function LeaveBox() {
  const {s, send, pending, panels, pause} = useSession(),
    lobby = s.phase === 'Salon'
  if (!panels.leaving) return null
  return (
    <div className="leaveVeil">
      <div className="leaveBox" role="alertdialog" aria-modal="true" aria-label={lobby ? 'Quitter la table' : 'Faire une pause'}>
        <strong>{lobby ? 'Quitter la table ?' : 'Une petite pause ?'}</strong>
        <p>{lobby ? 'Ta place sera libérée.' : 'Ta place est gardée, tu retrouves la partie quand tu veux.'}</p>
        <div>
          <button autoFocus disabled={pending} onClick={() => panels.setLeaving(false)}>
            {lobby ? 'Rester' : 'Continuer'}
          </button>
          <button className="dark" disabled={pending} onClick={() => (lobby ? send('leave') : pause())}>
            {lobby ? 'Quitter' : 'Faire une pause'}
          </button>
        </div>
      </div>
    </div>
  )
}
