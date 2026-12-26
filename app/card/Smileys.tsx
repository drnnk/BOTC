'use client'
import {useEffect, useRef, useState, type RefObject} from 'react'
import {createPortal} from 'react-dom'
import {BURST, smileys} from '../../lib/engine/settings'
const words = ['Louche', 'Menteur', 'Choqué', 'Mort de rire', 'Bravo', 'Fantôme']
// Fin de la dernière rafale complète. Une deuxième dans la foulée mérite une autre remarque, même si la carte a été refermée entre les deux.
let lastBurst = 0
const AGAIN = 20000
// Sous la carte, pour que réagir et relire son pouvoir soient le même geste.
// Le jour, un smiley est déjà choisi au hasard et partira en refermant la carte (parting) : lire sans rien envoyer ne se voit jamais,
// et le joueur sait quoi répondre à « t'as envoyé quoi ? ».
export function SmileyBar({send, day, parting}: {send: (list: number[]) => void; day: boolean; parting: RefObject<number | null>}) {
  const [count, tally] = useState(0),
    rest = count >= BURST,
    [again, repeat] = useState(false),
    queue = useRef<number[]>([]),
    post = useRef(send),
    batch = useRef<ReturnType<typeof setTimeout>>(undefined),
    [offer, keep] = useState(() => (day ? Math.floor(Math.random() * smileys.length) : -1)),
    timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    parting.current = offer < 0 ? null : offer
  }, [offer])
  post.current = send
  // Les smileys touchés coup sur coup partent en un seul envoi, au plus tard quand la carte se referme.
  function flush() {
    clearTimeout(batch.current)
    if (queue.current.length) post.current(queue.current)
    queue.current = []
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      flush()
    },
    []
  )
  function tap(i: number) {
    queue.current.push(i)
    clearTimeout(batch.current)
    batch.current = setTimeout(flush, 500)
    keep(-1)
    if (!count) timer.current = setTimeout(() => tally(0), 6000)
    tally(count + 1)
    if (count + 1 === BURST) {
      repeat(Date.now() - lastBurst < AGAIN)
      lastBurst = Date.now()
    }
  }
  return (
    <div className="smileyBar" role="group" aria-label="Envoyer un smiley à toute la table, sans ton nom">
      {smileys.map((e, i) => (
        <button
          type="button"
          key={e}
          aria-label={words[i]}
          aria-pressed={day ? offer === i : undefined}
          disabled={rest}
          onClick={() => tap(i)}
        >
          {e}
        </button>
      ))}
      <small role="status">
        {rest
          ? again
            ? 'Est-ce que vous avez pensé à vous faire dépister pour un TDAH ?'
            : 'Belle rafale ! Une petite pause.'
          : count
            ? count + ' / ' + BURST + ' · Ils s’envolent une fois les cartes refermées.'
            : offer >= 0
              ? 'En refermant ta carte, ' + smileys[offer] + ' s’envole pour toi. Tu peux en toucher un autre.'
              : 'Jusqu’à ' + BURST + ' smileys d’affilée pour toute la table, sans ton nom.'}
      </small>
    </div>
  )
}
type Flying = {n: number; i: number; x: number}
// Le même smiley monte sur tous les téléphones. Jamais par-dessus une carte ou un choix ouverts : il attend qu'on les referme.
const reading = (host: Element) => !!host.querySelector('.cardSheet,.choiceBox')
export function SmileySky({list}: {list: {n: number; i: number; wait: number}[]}) {
  const seen = useRef(new Set<number>()),
    [flying, fly] = useState<Flying[]>([]),
    [host, mount] = useState<Element | null>(null),
    anchor = useRef<HTMLSpanElement>(null),
    timers = useRef<ReturnType<typeof setTimeout>[]>([]),
    kept = useRef<{n: number; i: number}[]>([])
  const go = (e: {n: number; i: number}) => {
    fly(f => [...f, {n: e.n, i: e.i, x: 8 + Math.random() * 72}])
    timers.current.push(setTimeout(() => fly(f => f.filter(o => o.n !== e.n)), 3600))
  }
  useEffect(() => {
    const at = anchor.current?.closest('.lab .phoneGlass') ?? document.body
    mount(at)
    // Ceux qui attendaient partent l'un après l'autre, les douze derniers seulement.
    const t = setInterval(() => {
        if (kept.current.length && !reading(at)) go(kept.current.shift()!)
      }, 350),
      late = timers.current
    return () => {
      clearInterval(t)
      late.forEach(clearTimeout)
    }
  }, [])
  useEffect(() => {
    for (const e of list) {
      if (seen.current.has(e.n)) continue
      seen.current.add(e.n)
      if (e.wait < -2500) continue
      timers.current.push(
        setTimeout(
          () => {
            kept.current = [...kept.current, {n: e.n, i: e.i}].slice(-12)
          },
          Math.max(0, e.wait)
        )
      )
    }
  }, [list])
  return (
    <>
      <span ref={anchor} hidden />
      {host &&
        createPortal(
          <div className="smileySky" aria-hidden="true">
            {flying.map(f => (
              <b key={f.n} style={{left: f.x + '%'}}>
                {smileys[f.i]}
              </b>
            ))}
          </div>,
          host
        )}
    </>
  )
}
