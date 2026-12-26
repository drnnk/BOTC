import {useEffect, useRef, useState} from 'react'
import {renew} from './useFresh'
import {resetScroll, type Panel, type View} from '../session'

// Le code de table contenu dans un lien d'invitation.
export const invitation = () => new URLSearchParams(location.search).get('table')?.toUpperCase() || ''
type Answer = View & {error?: string; left?: boolean; build?: string}
type Events = {
  arrived: (x: View) => void // on vient d'entrer à une table
  news: (t: string) => void // le Cercle annonce quelque chose
  moved: () => void // la partie a avancé : nouvel écran
  done: (op: string) => void // mon geste est enregistré, l'écran reste le même
  home: () => void // retour à l'accueil
  evicted: (room: string, name: string) => void // la place n'existe plus : proposer de rejoindre à nouveau
}
// Ces deux envois se font sans rien fermer ni faire clignoter.
const quiet = (op: string) => op === 'armed' || op === 'smiley'
const lost = (t: string) => t.startsWith('Place introuvable') || t.startsWith('Table introuvable')
const moment = (x: View) => (x.phase === 'Nuit' ? x.me.scene : x.me.scene + '#' + x.step)

// Le lien avec la table : envoyer un geste, recevoir la suite, retrouver sa place après une coupure.
export function useTable(panel: Panel | undefined, seat: {mask: number; places: number; name: string}, on: Events) {
  const [remote, set] = useState<View | null>(null),
    [error, setError] = useState(''),
    [pending, setPending] = useState(false)
  // Table quittée des yeux en pleine partie : la place reste réservée, l'accueil propose d'y revenir.
  const [resume, keep] = useState<string>(() => (panel ? '' : localStorage.botcLast || ''))
  const generation = useRef(0),
    sending = useRef(false),
    busy = useRef(false),
    heard = useRef(0)
  const s = panel?.view ?? remote

  async function send(op = '', value = '', room = s?.room || '', demo = false) {
    if (panel) {
      try {
        setError(panel.move(op, value) || '')
        if (!quiet(op)) on.done(op)
      } catch (ex) {
        setError(ex instanceof Error ? ex.message : 'Action impossible.')
      }
      return
    }
    const mine = generation.current
    if (sending.current) return
    if (op) {
      sending.current = true
      if (!quiet(op)) setPending(true)
      while (busy.current) await new Promise(resolve => setTimeout(resolve, 30))
    } else if (busy.current) return
    if (mine !== generation.current) {
      sending.current = false
      setPending(false)
      return
    }
    busy.current = true
    try {
      const key = localStorage.botcKey || (localStorage.botcKey = crypto.randomUUID())
      const body = JSON.stringify({key, op, value, step: s?.step || 0, room, demo, mask: seat.mask, places: seat.places})
      const r = await fetch('/api/game', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body,
        signal: AbortSignal.timeout(9000)
      })
      const x = (await r.json()) as Answer
      if (mine !== generation.current) return
      if (!op && renew(x.build, x.phase === 'Salon' || (!!s && x.phase !== s.phase))) return
      if (x.error) {
        refused(x.error, op, room)
        return
      }
      if (x.left) {
        home()
        return
      }
      received(x, op)
    } catch {
      setError('Connexion interrompue. Vérifie ton réseau.')
    } finally {
      busy.current = false
      if (op) {
        sending.current = false
        setPending(false)
      }
    }
  }
  function refused(message: string, op: string, room: string) {
    if (!lost(message)) {
      setError(message)
      if (!s && op !== 'join') localStorage.removeItem('botcRoom')
      return
    }
    const name = s?.me.name || seat.name
    home()
    forget()
    if (message.startsWith('Place') && room && !s?.demo) {
      on.evicted(room, name)
      setError('Place libérée. Vérifie ton prénom puis rejoins la table.')
    } else setError(message)
  }
  function received(x: View, op: string) {
    const moved = !s || moment(x) !== moment(s)
    if (!s && op === 'join') window.history.replaceState(window.history.state, '', '/')
    if (op) setError(x.notice || '')
    else if (lost(error) || x.step !== s?.step || error.startsWith('Connexion')) setError('')
    localStorage.botcRoom = x.room
    if (moved) on.moved()
    else if (op && !quiet(op)) on.done(op)
    if (moved || x.room !== s?.room) resetScroll()
    if (x.news.length > heard.current) {
      on.news(x.news.slice(heard.current).join(' '))
      heard.current = x.news.length
    }
    if (!s) on.arrived(x)
    set(x)
    forget()
  }
  function forget() {
    localStorage.removeItem('botcLast')
    keep('')
  }
  function home() {
    generation.current++
    heard.current = 0
    localStorage.removeItem('botcRoom')
    window.history.replaceState(window.history.state, '', '/')
    set(null)
    setError('')
    on.home()
    resetScroll()
  }
  function pause() {
    const room = s!.room
    home()
    localStorage.botcLast = room
    keep(room)
  }

  // À l'ouverture : revenir à la table en cours, sauf si un lien en propose une autre.
  useEffect(() => {
    if (panel) return
    const invited = invitation()
    if (localStorage.botcRoom && (!invited || invited === localStorage.botcRoom)) void send('', '', localStorage.botcRoom)
  }, [])
  // Pendant la partie : demander des nouvelles toutes les deux secondes, et dès le retour à l'écran.
  useEffect(() => {
    if (panel || !s || s.phase === 'Épilogue') return
    const look = () => {
      if (!document.hidden) void send()
    }
    // Prêt et en attente des autres : on demande plus souvent, pour que le bouton s'allume presque au même instant partout.
    const soon = s.phase === 'Vote' || (s.masked && !s.go && s.me.armed && ['Nuit', 'Réveil'].includes(s.phase))
    const timer = setInterval(() => void send(), soon ? 900 : 2000)
    document.addEventListener('visibilitychange', look)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', look)
    }
  }, [s])
  return {s, send, pending, error, setError, resume, home, pause}
}
