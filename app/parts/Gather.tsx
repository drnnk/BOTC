'use client'
import {useEffect, useRef, useState} from 'react'
import {bell} from '../../lib/bell'
// Dès que la moitié de la table est prête, une minute pour revenir s'asseoir. À zéro, les nominations s'ouvrent.
export function Gather({left, end}: {left: number; end: () => void}) {
  const [ms, tick] = useState(left),
    done = useRef(end),
    sent = useRef(0)
  useEffect(() => {
    done.current = end
  })
  useEffect(() => {
    const zero = Date.now() + left
    const t = setInterval(() => {
      const r = zero - Date.now()
      tick(r)
      if (r <= 0 && Date.now() - sent.current > 900) {
        sent.current = Date.now()
        done.current()
      }
    }, 200)
    return () => clearInterval(t)
  }, [])
  const s = Math.max(0, Math.ceil(ms / 1000))
  return (
    <div className={'gather' + (s <= 10 ? ' last' : '')}>
      <span>Retour à la table</span>
      <strong role="timer">{Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')}</strong>
      <span>puis les nominations s’ouvrent</span>
      <i>
        <b style={{width: Math.max(0, Math.min(100, ms / 600)) + '%'}} />
      </i>
    </div>
  )
}
// Un signal à chaque personne prête, un vrai rappel à la moitié. Le prénom n'est jamais donné.
export function useCall({
  on,
  ready,
  mine,
  calling,
  open,
  sound
}: {
  on: boolean
  ready: number
  mine: boolean
  calling: boolean
  open: boolean
  sound: boolean
}) {
  const [toast, say] = useState(''),
    was = useRef({ready: -1, mine: false, calling: false, open: false})
  useEffect(() => {
    const w = was.current
    was.current = {ready: on ? ready : -1, mine, calling, open}
    if (w.ready < 0 && !w.open && !on) return
    // Les nominations sont passées : l'annonce n'a plus rien à faire là.
    if (w.open && !open) say('')
    let text = '',
      rings = 0
    if (open && !w.open && w.ready >= 0) {
      text = 'À vos places !'
      rings = 2
    } else if (on && calling && !w.calling && w.ready >= 0) {
      text = 'Retour à la table : 1 minute'
      rings = 3
    } else if (on && w.ready >= 0 && ready > w.ready && !(mine && !w.mine) && !calling) {
      text = ready === 1 ? '1 personne attend les nominations' : ready + ' personnes attendent les nominations'
      rings = 1
    }
    if (!text) return
    say(text)
    if (sound) bell(rings)
  }, [on, ready, mine, calling, open])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => say(''), 4500)
    return () => clearTimeout(t)
  }, [toast])
  return toast
}
