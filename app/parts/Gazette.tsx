'use client'
import {useEffect, useState} from 'react'
import {Dial} from '../card/LiftParts'
import {smileys} from '../../lib/engine/settings'
// Une page de la gazette : titre, histoire, question, bonne réponse, deux fausses.
export type Page = [title: string, text: string, question: string, good: string, bad: string, worse: string]
// Au cas où le fichier ne charge pas : la nuit ne doit jamais rester bloquée.
const spare: Page[] = [
  [
    'Le placard',
    'Hier, Gaston le groom a ouvert le placard du troisième étage. Quelque chose l’a happé. La porte a claqué, puis plus rien. Personne ne l’a revu. Il ne reste que sa casquette.',
    'Comment s’appelait le groom ?',
    'Gaston',
    'Octave',
    'Anselme'
  ],
  [
    'Partie de tennis',
    'On a vu la comtesse de Brézé sortir de chez le professeur de tennis à six heures du matin, ses chaussures à la main. La comtesse ne joue pas au tennis.',
    'Que tenait-elle à la main ?',
    'Ses chaussures',
    'Une raquette',
    'Son chapeau'
  ]
]
let book: Promise<Page[]> | null = null
export const openBook = () =>
  (book ??= fetch('/gazette.json')
    .then(r => {
      if (!r.ok) throw 0
      return r.json() as Promise<Page[]>
    })
    .catch(() => {
      book = null
      return spare
    }))
// Chaque téléphone se souvient des pages déjà lues : on ne relit pas la même avant d'avoir fait le tour.
const SEEN = 'gazetteLue',
  NOW = 'gazettePage'
const read = (k: string) => {
  try {
    return localStorage.getItem(k) || ''
  } catch {
    return ''
  }
}
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {}
}
export function nextPage(total: number, seen: number[], random = Math.random) {
  const left = Array.from({length: total}, (_, i) => i).filter(i => !seen.includes(i))
  const pool = left.length ? left : Array.from({length: total}, (_, i) => i)
  return pool[Math.floor(random() * pool.length)]
}
function draw(total: number) {
  const seen = read(SEEN).split(',').filter(Boolean).map(Number),
    i = nextPage(total, seen)
  write(NOW, String(i))
  return i
}
function close(i: number, total: number) {
  const seen = read(SEEN)
    .split(',')
    .filter(Boolean)
    .map(Number)
    .filter(j => j !== i)
  write(SEEN, (seen.length + 1 >= total ? [i] : [...seen, i]).join(','))
  write(NOW, '')
}
const floors = ['au rez-de-chaussée', 'au premier', 'au deuxième', 'au troisième', 'au quatrième', 'tout en haut']
export const floorOf = (pages: number) => pages % 6

// done : la page demandée est lue. more : on peut en lire d'autres, sans obligation.
export function Gazette({
  pages,
  busy,
  right,
  done = false,
  more = true
}: {
  pages: number
  busy: boolean
  right: () => void
  done?: boolean
  more?: boolean
}) {
  const [list, setList] = useState<Page[] | null>(null),
    [at, setAt] = useState(-1),
    [order, shuffle] = useState([3, 4, 5]),
    [picked, pick] = useState<number | null>(null),
    [open, extra] = useState(false)
  function turn(all: Page[], keep = false) {
    const saved = keep ? read(NOW) : '',
      i = saved !== '' && Number(saved) < all.length ? Number(saved) : draw(all.length)
    pick(null)
    setAt(i)
    shuffle(
      [3, 4, 5]
        .map(v => [Math.random(), v])
        .sort((a, b) => a[0] - b[0])
        .map(v => v[1])
    )
  }
  useEffect(() => {
    let on = true
    void openBook().then(all => {
      if (on) {
        setList(all)
        turn(all, true)
      }
    })
    return () => {
      on = false
    }
  }, [])
  const rest = done && picked === null && !open
  const floor = floorOf(pages),
    page = list?.[at],
    won = picked === 3
  function answer(i: number) {
    if (picked !== null || !list) return
    pick(i)
    close(at, list.length)
    if (i === 3) right()
  }
  return (
    <section className="gazette" aria-label="La gazette de l’hôtel">
      <Dial at={floor / 5} />
      <strong className="gazetteName">La gazette de l’hôtel</strong>
      <small>Pour l’ambiance, aucun indice ici.</small>
      {!rest && <p className="rule">Lis l’histoire, la réponse est dedans. Une bonne réponse fait monter la cabine d’un étage.</p>}
      {rest ? (
        <p>Page lue. La cabine est {floors[floor]}.</p>
      ) : !page ? (
        <p>…</p>
      ) : (
        <>
          <h3>{page[0]}</h3>
          <p className="tale">{page[1]}</p>
          <p className="ask">{page[2]}</p>
          <div className="answers">
            {order.map(i => (
              <button
                type="button"
                key={i}
                className={'dark' + (picked !== null && i === 3 ? ' good' : picked === i ? ' bad' : '')}
                disabled={busy || picked !== null}
                onClick={() => answer(i)}
              >
                {page[i]}
              </button>
            ))}
          </div>
          <p className="verdict" role="status">
            {picked === null ? '' : won ? 'Bien lu. La cabine monte ' + floors[floor] + '.' : 'Raté. La cabine ne bouge pas.'}
          </p>
          {picked !== null && !won && !done && (
            <button type="button" disabled={busy} onClick={() => list && turn(list)}>
              Page suivante
            </button>
          )}
        </>
      )}
      {more && list && (rest || (picked !== null && (won || done))) && (
        <button
          type="button"
          className="link"
          disabled={busy}
          onClick={() => {
            extra(true)
            turn(list)
          }}
        >
          Encore une page
        </button>
      )}
    </section>
  )
}

type Guest = {name: string; hits: number; hunches: number; pages: number; smiles: number[]}
const names = (l: string[]) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1))
// Le palmarès de la soirée, une fois les rôles révélés.
export function Prizes({people, paper, ghosts = 0}: {people: Guest[]; paper: boolean; ghosts?: number}) {
  const nose = Math.max(...people.map(p => p.hits)),
    reader = Math.max(...people.map(p => p.pages))
  const sharp = people.filter(p => p.hits === nose),
    avid = people.filter(p => p.pages === reader)
  const senders = people.filter(p => p.smiles.some(Boolean))
  if (!(paper && reader) && !senders.length && !ghosts) return null
  return (
    <div className="prizes">
      <h3>Palmarès de l’hôtel</h3>
      {paper && people.some(p => p.hunches) && (
        <p>
          {nose
            ? 'Meilleur flair : ' +
              names(sharp.map(p => p.name)) +
              '. ' +
              (nose > 1 ? nose + ' nuits' : 'Une nuit') +
              ' à soupçonner le Démon.'
            : 'La nuit, personne du Bien n’a soupçonné le Démon.'}
        </p>
      )}
      {(senders.length > 0 || ghosts > 0) && (
        <>
          <p>Qui envoyait les smileys ?</p>
          <ul className="senders">
            {senders.map(p => (
              <li key={p.name}>
                <b>{p.name}</b>{' '}
                {p.smiles
                  .map((n, i) => (n ? smileys[i] + ' ' + n : ''))
                  .filter(Boolean)
                  .join('  ')}
              </li>
            ))}
            {ghosts > 0 && (
              <li>
                <b>Personne : l’hôtel lui-même</b> {ghosts}
              </li>
            )}
          </ul>
          {ghosts > 0 && <small>Ceux de l’hôtel : partis tout seuls, ou d’une carte refermée.</small>}
        </>
      )}
      {paper && (
        <p>
          Plus fidèle lecteur de la gazette : {names(avid.map(p => p.name))}. {reader} page{reader > 1 ? 's' : ''} bien lue
          {reader > 1 ? 's' : ''}.
        </p>
      )}
    </div>
  )
}
