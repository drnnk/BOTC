import {useEffect, useRef} from 'react'
// Le bouton retour du téléphone. Quelques étapes d'historique servent de coussin : chaque appui en consomme une et ferme ce qui est ouvert.
// Quand il n'y a plus rien à fermer, on retire le coussin : la question s'affiche, et l'appui suivant quitte vraiment.
// Chrome n'honore ce coussin que si l'écran a été touché : il se reconstitue donc à chaque toucher, jamais tout seul.
const DEPTH = 4
const level = () => Number((window.history.state as {palier?: number} | null)?.palier) || 0
export function useBack(on: boolean, back: () => 'fermé' | 'question') {
  const act = useRef(back)
  useEffect(() => {
    act.current = back
  })
  useEffect(() => {
    let quiet = false,
      at = level()
    const drop = () => {
      const n = level()
      if (n) {
        quiet = true
        window.history.go(-n)
      }
    }
    if (!on) {
      drop()
      return
    }
    const arm = () => {
      if (quiet) return
      for (let i = level() + 1; i <= DEPTH; i++) window.history.pushState({...window.history.state, palier: i}, '')
      at = level()
    }
    const pop = () => {
      const now = level(),
        forward = now >= at
      at = now
      if (quiet) {
        quiet = false
        return
      }
      if (!forward && act.current() === 'question') drop()
    }
    // L'écran vient d'être touché pour arriver ici : le coussin peut se poser tout de suite.
    if (navigator.userActivation?.isActive) arm()
    window.addEventListener('popstate', pop)
    window.addEventListener('pointerup', arm)
    window.addEventListener('keyup', arm)
    return () => {
      window.removeEventListener('popstate', pop)
      window.removeEventListener('pointerup', arm)
      window.removeEventListener('keyup', arm)
    }
  }, [on])
}
