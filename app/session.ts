import {createContext, useContext} from 'react'
import type {View as Seen} from '../lib/engine/view'
import type {useMusic} from './parts/Music'
import type {useVoice} from './hooks/useVoice'
import type {usePanels} from './hooks/usePanels'

// Ce que ce téléphone sait de la partie, et le code de sa table.
export type View = Seen & {room: string}
export type Send = (op?: string, value?: string) => Promise<void>
// Test PC : le téléphone est un panneau parmi d'autres, sa partie vient du simulateur et non du serveur.
export type Panel = {first: boolean; seat: number; show: boolean; view: View; move: (op: string, value: string) => string | undefined}
export type Leave = 'fermé' | 'question'
export type Session = {
  s: View
  p: View['me']
  panel?: Panel
  send: Send
  pending: boolean
  error: string
  setError: (t: string) => void
  panels: ReturnType<typeof usePanels>
  music: ReturnType<typeof useMusic>
  voice: ReturnType<typeof useVoice>
  // Quitter pour de bon, ou s'absenter en gardant sa place.
  home: () => void
  pause: () => void
  // L'écran affiché dit ici ce que fait le bouton retour du téléphone.
  onBack: (act: () => Leave) => void
}
const Context = createContext<Session | null>(null)
export const SessionProvider = Context.Provider
export const useSession = () => useContext(Context)!

export function resetScroll() {
  document.querySelector('.phoneScroll')?.scrollTo(0, 0)
  window.scrollTo(0, 0)
}
// La liste des rôles est une fenêtre à part : le bouton retour la ferme en premier.
export function closeGuide() {
  // La fenêtre du dessus d'abord : une carte de rôle peut s'ouvrir depuis une autre.
  const guide = [...document.querySelectorAll<HTMLDialogElement>('dialog.guide[open]')].at(-1)
  guide?.close()
  return !!guide
}
// Un signe double ne commence jamais une ligne.
export const typo = (t: string) => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
