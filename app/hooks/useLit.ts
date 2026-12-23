import {useEffect} from 'react'
type Lock = {release: () => Promise<void>}
// Pendant la partie, l'écran de chaque joueur reste allumé : sinon il se verrouille en pleine discussion et rate le rappel vers la table.
export function useLit(on: boolean) {
  useEffect(() => {
    if (!on) return
    let lock: Lock | null = null,
      over = false
    const hold = () => {
      if (!document.hidden)
        (navigator as Navigator & {wakeLock?: {request: (t: string) => Promise<Lock>}}).wakeLock?.request('screen').then(
          l => {
            if (over) void l.release().catch(() => {})
            else lock = l
          },
          () => {}
        )
    }
    hold()
    document.addEventListener('visibilitychange', hold)
    return () => {
      over = true
      document.removeEventListener('visibilitychange', hold)
      lock?.release().catch(() => {})
    }
  }, [on])
}
