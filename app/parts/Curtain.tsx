'use client'
import {useEffect, useRef, useState} from 'react'
import type {View} from '../../lib/engine/view'
// Le grand bandeau de changement de phase : il traverse l'écran, dit où on en est, et s'en va d'une touche, ou tout seul.
// Son bouton dit ce qu'on va faire, jamais « OK » : devant « Faut-il exécuter Lou ? », on croirait donner son accord.
// Le même pour toute la table, au même moment : il ne dit rien de personne. Autour du bandeau, l'écran reste utilisable : y toucher le ferme aussi.
type Sign = {tone: 'nuit' | 'aube' | 'jour' | 'fin'; over: string; big: string; under: string; go: string; icon: React.ReactNode}
const rays = [0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M24 3v6" transform={'rotate(' + a + ' 24 24)'} />)
const icons = {
  moon: <path d="M31 6a19 19 0 1 0 11 27A16 16 0 0 1 31 6Z" fill="currentColor" stroke="none" />,
  dawn: (
    <>
      <path d="M12 34a12 12 0 0 1 24 0Z" fill="currentColor" stroke="none" />
      <path d="M4 40h40M24 8v7M7 17l5 5M41 17l-5 5" />
    </>
  ),
  sun: (
    <>
      <circle cx="24" cy="24" r="9" fill="currentColor" stroke="none" />
      {rays}
    </>
  ),
  target: (
    <>
      <circle cx="24" cy="24" r="16" />
      <circle cx="24" cy="24" r="5" fill="currentColor" stroke="none" />
      <path d="M24 3v10M24 35v10M3 24h10M35 24h10" />
    </>
  ),
  speech: <path d="M6 9h36v24H24l-10 9v-9H6ZM14 18h20M14 25h13" />,
  vote: <path d="M7 22h34v20H7ZM16 28h16M17 22V6h14v16M20 13l3 3 5-6" />,
  star: <path d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill="currentColor" stroke="none" />
}
export function sign(s: Pick<View, 'phase' | 'turn' | 'nom' | 'news' | 'demo' | 'me'>): Sign | null {
  // Le nom de la personne accusée est public : ça ne trahit rien.
  const mine = s.me.name === s.nom
  switch (s.phase) {
    case 'Nuit':
      return {
        tone: 'nuit',
        over: 'Nuit ' + s.turn,
        big: 'La nuit tombe',
        under: 'Silence. Ouvre ta carte en secret.',
        go: 'Agissons',
        icon: icons.moon
      }
    case 'Réveil':
      return {
        tone: 'aube',
        over: 'Fin de la nuit ' + s.turn,
        big: 'Réveil',
        under: 'Lis ta carte en secret.',
        go: 'Lisons',
        icon: icons.dawn
      }
    case 'Discussion':
      return {
        tone: 'jour',
        over: 'Jour ' + s.turn,
        big: 'Discussion',
        under: s.demo ? 'Cherche qui est le Démon.' : 'Parlez, mentez, cherchez le Démon.',
        go: s.demo ? 'Enquêtons' : 'Discutons',
        icon: icons.sun
      }
    case 'Nominations':
      return {tone: 'jour', over: 'À vos places !', big: 'Nominations', under: 'Qui faut-il accuser ?', go: 'Accusons', icon: icons.target}
    case 'Défense':
      return {
        tone: 'jour',
        over: 'Accusation',
        big: 'Défense',
        under: mine ? 'C’est à toi de parler.' : 'La parole est à ' + s.nom + '.',
        go: mine ? 'Je me défends' : 'Écoutons',
        icon: icons.speech
      }
    case 'Vote':
      return {
        tone: 'jour',
        over: 'Tout le monde vote',
        big: 'Vote',
        under: 'Faut-il exécuter ' + s.nom + ' ?',
        go: 'Votons',
        icon: icons.vote
      }
    case 'Épilogue': {
      const m = (s.news.at(-1) || '').match(/Victoire du (Bien|Mal)/)
      return {
        tone: 'fin',
        over: 'Fin de la partie',
        big: m ? m[0] : 'Épilogue',
        under: 'Les rôles sont révélés.',
        go: 'Découvrons',
        icon: icons.star
      }
    }
  }
  return null
}
export const SHOWN = 6000
const LEAVE = 250
// À l'arrivée sur une partie déjà lancée, rien : seulement quand la phase change sous les yeux, et au tout premier soir.
export function useCurtain(s: View): {sign: Sign | null; leaving: boolean; close: () => void} {
  // Après un vote, on revient aux nominations avec le schéma des votes à l'écran : pas de bandeau par-dessus.
  const back = s.phase === 'Nominations' && s.votes.some(v => v.day === s.turn),
    key = s.phase + s.turn + (['Défense', 'Vote'].includes(s.phase) ? s.nom : '')
  const was = useRef(s.phase === 'Nuit' && s.turn === 1 && !s.me.rode ? '' : key),
    [shown, show] = useState<Sign | null>(null),
    [leaving, leave] = useState(false)
  useEffect(() => {
    if (was.current === key) return
    was.current = key
    leave(false)
    show(back ? null : sign(s))
  }, [key])
  useEffect(() => {
    if (!shown) return
    const t = setTimeout(() => leave(true), SHOWN),
      away = () => leave(true)
    window.addEventListener('pointerdown', away)
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', away)
    }
  }, [shown])
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => show(null), LEAVE)
    return () => clearTimeout(t)
  }, [leaving])
  return {sign: shown, leaving, close: () => leave(true)}
}
export function Curtain({sign: c, leaving, close}: ReturnType<typeof useCurtain>) {
  return c ? (
    <div className={'curtain' + (leaving ? ' leaving' : '')} data-tone={c.tone} role="status" key={c.over + c.big + c.under}>
      <div>
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {c.icon}
        </svg>
        <span>{c.over}</span>
        <strong>{c.big}</strong>
        <span>{c.under.replace(/ ([?!])/g, '\u00a0$1')}</span>
        <button type="button" onClick={close}>
          {c.go}
        </button>
      </div>
    </div>
  ) : null
}
