'use client'
import {Suspense, lazy, useEffect, useState} from 'react'
import {Player} from './screens/Player'
import {resetScroll} from './session'

// Le Test PC embarque tout le moteur du jeu : il ne se télécharge que si on l'ouvre.
const Simulator = lazy(() => import('./screens/Simulator').then(m => ({default: m.Simulator})))
const Opening = () => (
  <main className="cover">
    <div className="front">Ouverture du salon…</div>
  </main>
)

export default function Page() {
  const [test, setTest] = useState<boolean | null>(null)
  // Sur ordinateur, l'appli s'affiche au choix en grand ou dans un cadre de téléphone.
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    let compact = params.get('phone') === '1'
    try {
      if (!params.has('phone')) compact = localStorage.getItem('mystiquePhone') === '1'
    } catch {}
    setPhone(compact)
    setTest(params.has('test'))
  }, [])
  function switchView() {
    setPhone(!phone)
    try {
      localStorage.setItem('mystiquePhone', phone ? '0' : '1')
    } catch {}
    const url = new URL(location.href)
    if (url.searchParams.has('phone')) {
      url.searchParams.delete('phone')
      history.replaceState(history.state, '', url)
    }
    resetScroll()
  }
  if (test === null) return <Opening />
  if (test)
    return (
      <div className="gameView">
        <Suspense fallback={<Opening />}>
          <Simulator />
        </Suspense>
      </div>
    )
  return (
    <div className={'gameView' + (phone ? ' phoneView' : '')}>
      <button type="button" className="viewSwitch" onClick={switchView}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          {phone ? (
            <path d="M2 4H22V17H2ZM12 17V21M7 21H17" />
          ) : (
            <>
              <rect x="5.5" y="1.5" width="13" height="21" rx="2.5" />
              <path d="M10 19H14" />
            </>
          )}
        </svg>
        {phone ? 'Vue PC' : 'Vue smartphone'}
      </button>
      <div className="phoneShell">
        <div className="phoneGlass">
          <div className="phoneNotch" aria-hidden="true">
            <i />
          </div>
          <div className="phoneScroll">
            <Player />
          </div>
          <div className="phoneHome" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
