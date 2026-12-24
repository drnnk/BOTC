import {Icon} from './Icon'
import {MusicPanel} from './Music'
import {useSession} from '../session'
// Les réglages du son, dans le menu : la musique chez l'hôte, le narrateur chez qui veut.
export function MusicBox() {
  const {s, panel, music} = useSession()
  return !panel && s.host ? (
    <details className="musicBox" open={music.on || undefined}>
      <summary>Musique de la séance</summary>
      <MusicPanel music={music} />
    </details>
  ) : null
}
// Couper ou relancer la musique d'une seule touche, sur tous les écrans du téléphone qui la diffuse.
export function MusicToggle({corner = false}: {corner?: boolean}) {
  const {s, panel, music} = useSession()
  return !panel && s.host ? (
    <button
      type="button"
      className={'link iconButton musicToggle' + (music.on ? '' : ' off') + (corner ? ' corner' : '')}
      aria-pressed={music.on}
      aria-label={music.on ? 'Couper la musique' : 'Lancer la musique'}
      onClick={music.toggle}
    >
      <Icon name="music" />
    </button>
  ) : null
}
export function VoiceButton() {
  const {s, voice} = useSession()
  return (
    <button
      className="link"
      aria-pressed={voice.on}
      disabled={!voice.narrator}
      onClick={() => voice.toggle(s.news.at(-1) || 'Bienvenue au Mystique.')}
    >
      Voix {voice.on ? '✓' : '○'}
    </button>
  )
}
export function VoiceOptions() {
  const {voices, narrator, rate, speak, setSpeaker, setRate} = useSession().voice
  return (
    <details className="voiceOptions">
      <summary>Voix du narrateur</summary>
      {narrator ? (
        <>
          <label>
            Voix française
            <select value={narrator.voiceURI} onChange={e => setSpeaker(e.target.value)}>
              {voices.map(v => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} · {v.lang}
                </option>
              ))}
            </select>
          </label>
          <label>
            Débit · {Math.round(rate * 100)} %
            <input type="range" min=".75" max="1.25" step=".01" value={rate} onChange={e => setRate(+e.target.value)} />
          </label>
          <button
            className="dark"
            onClick={() => speak('Minuit. Les portes du Mystique sont scellées. Esprits de cet hôtel, êtes-vous là ?', true)}
          >
            Écouter un extrait
          </button>
        </>
      ) : (
        <p>Aucune voix française disponible sur cet appareil.</p>
      )}
    </details>
  )
}
