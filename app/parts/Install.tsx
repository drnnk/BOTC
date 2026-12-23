'use client'
import {useEffect, useState} from 'react'
type Invitation = Event & {prompt: () => Promise<unknown>}
let deferred: Invitation | null = null
export default function Install() {
  const [invite, setInvite] = useState<Invitation | null>(deferred)
  const [visible, show] = useState(false),
    [help, toggle] = useState(false)
  useEffect(() => {
    const mode = matchMedia('(display-mode: standalone)')
    const update = () => show(!mode.matches && !(navigator as Navigator & {standalone?: boolean}).standalone)
    const ready = (e: Event) => {
      e.preventDefault()
      deferred = e as Invitation
      setInvite(deferred)
      toggle(false)
    }
    const installed = () => {
      deferred = null
      show(false)
    }
    update()
    mode.addEventListener('change', update)
    window.addEventListener('beforeinstallprompt', ready)
    window.addEventListener('appinstalled', installed)
    return () => {
      mode.removeEventListener('change', update)
      window.removeEventListener('beforeinstallprompt', ready)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])
  if (!visible) return null
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return (
    <div style={{margin: '6px auto 16px'}}>
      <button
        type="button"
        className="dark"
        style={{width: 'auto', fontSize: 16, padding: '10px 20px'}}
        onClick={async () => {
          if (!invite) {
            toggle(!help)
            return
          }
          deferred = null
          setInvite(null)
          try {
            await invite.prompt()
          } catch {
            toggle(true)
          }
        }}
      >
        ↓ Installer l’appli
      </button>
      {help && (
        <p role="status">
          {ios
            ? 'Dans Safari, appuie sur Partager → Sur l’écran d’accueil → Ajouter. Active « Ouvrir comme app » si proposé.'
            : /Android/.test(navigator.userAgent)
              ? 'Dans Chrome, ouvre ⋮ → Ajouter à l’écran d’accueil → Installer.'
              : 'Dans Chrome ou Edge, ouvre le menu du navigateur et cherche « Installer » ou l’icône d’installation dans la barre d’adresse.'}
        </p>
      )}
    </div>
  )
}
