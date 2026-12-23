'use client'
import {useEffect, useRef, useState} from 'react'
import {MOMENTS, Music, type Moment} from '../../lib/music'

// Le lecteur en cours, seulement pour le narrateur. Chaque écran ne coupe que le lecteur qu'il a lancé.
let active: Music | null = null
// Le narrateur parle sur le même téléphone : la musique baisse pendant qu'il parle.
export const duckMusic = (on: boolean) => active?.duck(on)
type Lock = {release: () => Promise<void>}

// Couper la musique vaut pour la table en cours, même après un rechargement. La table suivante repart en musique.
const MUTED = 'hotelMusiqueCoupee'
const mutedRoom = () => {
  try {
    return localStorage.getItem(MUTED)
  } catch {
    return null
  }
}
const muteRoom = (room: string | null) => {
  try {
    if (room) localStorage.setItem(MUTED, room)
    else localStorage.removeItem(MUTED)
  } catch {}
}

// moment : ce que joue la partie. null quand ce téléphone n'a pas le droit de diffuser.
// auto : la table dont la musique part toute seule sur ce téléphone.
export function useMusic(moment: Moment | null, auto = '') {
  const [on, turn] = useState(false),
    [choice, pick] = useState<{id: Moment; during: Moment | null} | null>(null),
    [volume, setVolume] = useState(0.8),
    [error, fail] = useState('')
  const lock = useRef<Lock | null>(null),
    mine = useRef<Music | null>(null)
  function shut() {
    if (!mine.current) return
    mine.current.stop()
    if (active === mine.current) active = null
    mine.current = null
  }
  // Un morceau écouté à la main s'efface dès que la partie change de moment.
  const picked = choice && choice.during === moment ? choice.id : null
  const playing = on && moment ? (picked ?? moment) : null
  useEffect(() => {
    if (playing)
      mine.current?.play(playing).then(
        () => fail(''),
        () => fail('Musique impossible à charger. Vérifie ton réseau.')
      )
  }, [playing])
  useEffect(() => {
    if (!moment) {
      shut()
      turn(false)
    }
  }, [moment])
  useEffect(() => {
    if (!on || !moment) return
    // La musique ne joue que si l'appli est à l'écran. Tant qu'elle y est, l'écran reste allumé.
    const wake = () => {
      if (document.hidden) {
        mine.current?.sleep()
        return
      }
      mine.current?.awake()
      ;(navigator as Navigator & {wakeLock?: {request: (t: string) => Promise<Lock>}}).wakeLock?.request('screen').then(
        l => {
          lock.current = l
        },
        () => {}
      )
    }
    const leave = () => mine.current?.sleep()
    // Certains téléphones n'autorisent la reprise qu'au premier appui.
    const touch = () => {
      if (!document.hidden && mine.current && mine.current.ctx.state !== 'running') mine.current.awake()
    }
    wake()
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('pagehide', leave)
    window.addEventListener('pageshow', wake)
    window.addEventListener('pointerup', touch)
    return () => {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('pageshow', wake)
      window.removeEventListener('pointerup', touch)
      lock.current?.release().catch(() => {})
      lock.current = null
    }
  }, [on, !moment])
  useEffect(() => () => shut(), [])
  const live = on && !!moment
  // Toujours appelé pendant un appui : sans geste, le navigateur refuse le son.
  function start() {
    fail('')
    shut()
    // iPhone : joue comme de la musique, même avec le bouton silencieux.
    const session = (navigator as Navigator & {audioSession?: {type: string}}).audioSession
    if (session) session.type = 'playback'
    const engine =
      (active =
      mine.current =
        new Music(new AudioContext({latencyHint: 'playback'}), volume, (window as Window & {musicBase?: string}).musicBase))
    void engine.ctx.resume()
    turn(true)
    if (moment) engine.play(picked ?? moment).catch(() => fail('Musique impossible à charger. Vérifie ton réseau.'))
  }
  function stop() {
    fail('')
    shut()
    turn(false)
  }
  function toggle() {
    if (live) {
      muteRoom(auto)
      stop()
    } else {
      muteRoom(null)
      start()
    }
  }
  const begin = useRef(start)
  begin.current = start
  // Page rechargée ou partie reprise : la musique repart au premier appui, où qu'il soit.
  useEffect(() => {
    if (!auto || live || !moment || mutedRoom() === auto) return
    const wake = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('.musicPanel,.musicToggle')) return
      begin.current()
    }
    const events = ['pointerup', 'keydown'] as const
    for (const name of events) window.addEventListener(name, wake, {once: true, capture: true})
    return () => {
      for (const name of events) window.removeEventListener(name, wake, {capture: true})
    }
  }, [auto, live, !moment])
  return {
    on: live,
    start,
    stop,
    toggle,
    playing,
    picked,
    error,
    volume,
    pick: (id: Moment | null) => pick(id && {id, during: moment}),
    setVolume: (v: number) => {
      setVolume(v)
      mine.current?.volume(v)
    }
  }
}

export function MusicPanel({music, wide = false}: {music: ReturnType<typeof useMusic>; wide?: boolean}) {
  const {on, toggle, playing, picked, pick, volume, setVolume, error} = music
  const moments = (
    <div className="musicMoments" role="group" aria-label="Écouter un moment">
      <button type="button" className="dark" aria-pressed={!picked} onClick={() => pick(null)}>
        Suivre la partie<small>Automatique</small>
      </button>
      {(Object.keys(MOMENTS) as Moment[]).map(id => (
        <button type="button" className="dark" key={id} aria-pressed={picked === id} onClick={() => pick(id)}>
          {MOMENTS[id].nom}
          <small>{MOMENTS[id].style}</small>
        </button>
      ))}
    </div>
  )
  return (
    <div className="musicPanel">
      <button type="button" className={on ? 'dark' : ''} aria-pressed={on} onClick={toggle}>
        {on ? '♪ Couper la musique' : '♪ Lancer la musique'}
      </button>
      <small role="status">
        {error ||
          (playing
            ? 'En cours · ' + MOMENTS[playing].nom + ' · ' + MOMENTS[playing].style
            : 'Relie ce téléphone à l’enceinte en Bluetooth et pose-la au milieu. Garde l’écran allumé.')}
      </small>
      {on && (
        <>
          <label>
            Volume · {Math.round(volume * 100)} %
            <input type="range" min="0" max="1" step=".05" value={volume} onChange={e => setVolume(+e.target.value)} />
          </label>
          {wide ? (
            moments
          ) : (
            <details>
              <summary>Écouter un autre moment</summary>
              {moments}
            </details>
          )}
          <small>Musiques générées avec Suno, sauf la victoire du Mal.</small>
        </>
      )}
    </div>
  )
}
