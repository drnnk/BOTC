'use client'
import type {ReactNode} from 'react'

// Ouvrir une séance : trois écrans courts, une seule question à la fois.
export type Stop = 'reglages' | 'invitation' | 'place'
const stops: [Stop, string][] = [
  ['reglages', 'Réglages'],
  ['invitation', 'Invitations'],
  ['place', 'Ta place']
]
export function Steps({now}: {now: Stop}) {
  const at = stops.findIndex(([id]) => id === now)
  return (
    <ol className="steps" aria-label={'Étape ' + (at + 1) + ' sur 3'}>
      {stops.map(([id, label], i) => (
        <li key={id} className={i < at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>
          <i>{i + 1}</i>
          {label}
        </li>
      ))}
    </ol>
  )
}

export function Count({value, min = 5, busy = false, change}: {value: number; min?: number; busy?: boolean; change: (n: number) => void}) {
  return (
    <div className="count" role="group" aria-label="Nombre de joueurs">
      <span>Combien êtes-vous ?</span>
      <div>
        <button
          type="button"
          className="dark"
          aria-label="Un joueur de moins"
          disabled={busy || value <= Math.max(5, min)}
          onClick={() => change(value - 1)}
        >
          −
        </button>
        <output aria-live="polite">{value}</output>
        <button
          type="button"
          className="dark"
          aria-label="Un joueur de plus"
          disabled={busy || value >= 15}
          onClick={() => change(value + 1)}
        >
          +
        </button>
      </div>
      <small>Toi compris, de 5 à 15. S’il manque du monde, des bots compléteront.</small>
    </div>
  )
}

type Guest = {name: string; place: number; ready: boolean}
const list = (names: string[]) => (names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' et ' + names.at(-1))
// Ce qui empêche encore la partie de commencer, dit simplement. Vide quand il ne manque plus personne.
export function waitingFor(people: Guest[], size: number, me: string) {
  const missing = size - people.length
  const mine = people.find(p => p.name === me)
  if (mine && !mine.place) return 'Touche ta place sur la table.'
  if (missing > 0) return missing === 1 ? 'Il manque encore une personne.' : 'Il manque encore ' + missing + ' personnes.'
  const lost = people.filter(p => !p.place).map(p => p.name)
  if (lost.length) return 'On attend que ' + list(lost) + (lost.length > 1 ? ' choisissent une place.' : ' choisisse une place.')
  const late = people.filter(p => !p.ready && p.name !== me).map(p => p.name)
  if (mine?.ready && late.length) return 'On attend ' + list(late) + '.'
  return ''
}

export function Arrivals({people, size}: {people: Guest[]; size: number}) {
  return (
    <div className="arrivals">
      <strong>
        {people.length} / {size}
      </strong>{' '}
      à table
      <ul>
        {people.map(p => (
          <li key={p.name}>{p.name}</li>
        ))}
      </ul>
    </div>
  )
}

export function LobbyBar({
  title,
  back,
  busy,
  music,
  menu
}: {
  title: string
  back: () => void
  busy: boolean
  music: ReactNode
  menu: ReactNode
}) {
  return (
    <header className="lobbyBar">
      <button type="button" className="link backLink" disabled={busy} onClick={back}>
        ‹ Retour
      </button>
      <b>{title}</b>
      <span>
        {music}
        {menu}
      </span>
    </header>
  )
}
