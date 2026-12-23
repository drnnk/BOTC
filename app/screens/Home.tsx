import {Extensions} from '../parts/Extensions'
import {Guide} from '../parts/Guide'
import Install from '../parts/Install'
import {Count, Steps} from '../parts/LobbyParts'
import type {useMusic} from '../parts/Music'
import {Notice} from '../parts/Notices'
import {Palace} from '../parts/Palace'
import {Rules} from '../parts/Rules'

export type Form = {mode: '' | 'create' | 'join'; name: string; code: string; mask: number; places: number}
type Props = {
  form: Form
  fill: (part: Partial<Form>) => void
  send: (op?: string, value?: string, room?: string, demo?: boolean) => Promise<void>
  pending: boolean
  error: string
  setError: (t: string) => void
  resume: string
  music: ReturnType<typeof useMusic>
}
// L'accueil : ouvrir une séance, en rejoindre une, ou essayer seul.
export function Home({form, fill, send, pending, error, setError, resume, music}: Props) {
  const {mode, name, code, mask, places} = form
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (mode === 'create') music.start()
    else music.stop()
    void send('join', name, mode === 'join' ? code : '')
  }
  return (
    <main className="cover">
      <div className="front">
        <Palace compact={!!mode} />
        {mode !== 'create' && <Guide key={mode} mode={mode} />}
        {!mode ? (
          <>
            <p className="sub">Séance de spiritisme · 5 à 15 joueurs</p>
            {resume && (
              <button disabled={pending} onClick={() => send('', '', resume)}>
                Reprendre la partie
              </button>
            )}
            <button className="checkIn" onClick={() => fill({mode: 'create'})}>
              Ouvrir une séance
            </button>
            <button className="dark" onClick={() => fill({mode: 'join'})}>
              Rejoindre une séance
            </button>
            <button
              className="link"
              onClick={() => {
                music.start()
                void send('join', 'Moi', '', true)
              }}
            >
              Essayer en solo
            </button>
            <a className="pcLink" href={'?test=5&mask=' + mask}>
              Test PC · Joueurs côte à côte
            </a>
          </>
        ) : (
          <form onSubmit={submit}>
            {mode === 'create' && <Steps now="reglages" />}
            <input
              required
              placeholder="Ton prénom"
              aria-label="Ton prénom"
              maxLength={12}
              value={name}
              onChange={e => fill({name: e.target.value})}
            />
            {mode === 'join' && (
              <input
                required
                aria-label="Code de la table"
                placeholder="Code de la table"
                maxLength={7}
                value={code}
                onChange={e => fill({code: e.target.value.trim().toUpperCase()})}
              />
            )}
            {mode === 'create' && (
              <>
                <Count value={places} change={places => fill({places})} />
                <Extensions mask={mask} change={mask => fill({mask})} busy={pending}>
                  <button className="go" disabled={pending}>
                    Créer la table
                  </button>
                </Extensions>
              </>
            )}
            {mode === 'join' && (
              <button className="go" disabled={pending}>
                Rejoindre la table
              </button>
            )}
            <button
              type="button"
              className="link"
              onClick={() => {
                fill({mode: ''})
                setError('')
              }}
            >
              Retour
            </button>
          </form>
        )}
        <Notice error={error} pending={pending} close={() => setError('')} />
        <Install />
        <Rules mask={mask} />
      </div>
    </main>
  )
}
