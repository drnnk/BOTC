import {useEffect} from 'react'
import {build} from '../../lib/build'
// Mise à jour automatique. L'appli installée reste en mémoire des heures : au retour à l'écran, elle vérifie sa version et se recharge si besoin.
// La partie est gardée par le serveur, on la retrouve donc telle quelle.
const TRIED = 'botcMiseAJour'
let shown = 0
// calm : le salon, ou un changement de phase : recharger n'y dérange personne. Sinon, seulement dans les secondes qui suivent le retour à l'écran.
export function renew(online: string | undefined, calm = false) {
  if (!build || !online || online === build || document.hidden || (!calm && Date.now() - shown > 4000)) return false
  if (document.querySelector('.cardSheet,.choiceBox,dialog[open]')) return false
  try {
    const [id, at] = (sessionStorage.getItem(TRIED) || '').split(':')
    // Pendant une mise en ligne, l'ancienne page peut revenir une fois : on n'insiste pas tout de suite.
    if (id === online && Date.now() - Number(at) < 60000) return false
    sessionStorage.setItem(TRIED, online + ':' + Date.now())
  } catch {
    return false
  }
  location.reload()
  return true
}
export function useFresh(on: boolean, home: boolean) {
  useEffect(() => {
    if (!on) return
    const look = () => {
      if (document.hidden) return
      shown = Date.now()
      if (home)
        fetch('/api/game', {cache: 'no-store'})
          .then(r => r.json())
          .then(x => renew((x as {build?: string}).build, true))
          .catch(() => {})
    }
    if (home) look()
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [on, home])
}
