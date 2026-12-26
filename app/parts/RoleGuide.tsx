'use client'
import {Icon} from './Icon'
import {Lines} from './Lines'
import {Arcane, cardName} from './Tarot'
import {examples} from '../../lib/examples'
import {available, category, editions, families, impact, isGood, levelName, levels, powers, roles, tasks} from '../../lib/script'
import {useRef, useState} from 'react'
export function Coin({i}: {i: number}) {
  return <Arcane i={i} />
}

// Le mot qu'on dit à table en grand, la suite en petit dessous : « Archiviste », puis « des songes ».
export function shortName(name: string) {
  const m = name.match(/^(.+?) ((?:à la|de la|des|du|de|aux) .+)$/)
  return m ? [m[1], m[2]] : [name, '']
}
export function RoleName({i}: {i: number}) {
  const [name, rest] = shortName(roles[i])
  return (
    <h3 className="roleName">
      {name}
      {rest && (
        <>
          {' '}
          <small>{rest}</small>
        </>
      )}
    </h3>
  )
}
const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
export function RoleGuide({mask, hide}: {mask: number; hide?: () => void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [query, search] = useState('')
  const ids = available(mask)
  const matches = ids.filter(i => clean([roles[i], cardName(i), category(i), tasks[i], levelName(i)].join(' ')).includes(clean(query)))
  return (
    <>
      <button
        type="button"
        className="dark guideButton"
        aria-haspopup="dialog"
        onClick={() => {
          hide?.()
          search('')
          const box = ref.current!
          if (box.closest('.lab')) box.show()
          else box.showModal()
          ref.current?.scrollTo(0, 0)
        }}
      >
        Rôles possibles · {ids.length}
      </button>
      <dialog
        className="guide"
        ref={ref}
        aria-label="Rôles possibles"
        onKeyDown={e => {
          if (e.key === 'Escape') ref.current?.close()
        }}
      >
        <div className="guideHead">
          <div>
            Rôles possibles · {ids.length}
            <button type="button" className="link iconButton" aria-label="Fermer" onClick={() => ref.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <input
            type="search"
            aria-label="Chercher un rôle ou un pouvoir"
            placeholder="Nom, pouvoir ou difficulté"
            autoComplete="off"
            value={query}
            onChange={e => {
              search(e.target.value)
              ref.current?.scrollTo(0, 0)
            }}
          />
        </div>
        <p>Tous les joueurs voient cette liste. Le tirage reste secret.</p>
        {!matches.length && <p>Aucun rôle trouvé.</p>}
        {['Médium', 'Profane', 'Adepte', 'Démon'].map(group => {
          const groupIds = matches.filter(i => category(i) === group)
          return (
            groupIds.length > 0 && (
              <article key={group}>
                <div className="orn">
                  {group} · {isGood(groupIds[0]) ? 'Bien' : 'Mal'}
                </div>
                <p className="family">
                  Catégorie de {groupIds.length} rôle{groupIds.length > 1 ? 's' : ''} : {families[group].what.split('. ')[0]}.
                </p>
                {groupIds.map(i => (
                  <div key={i} className="bio">
                    <Coin i={i} />
                    <div>
                      <strong>{roles[i]}</strong>
                      <small>
                        {cardName(i)}
                        <br />
                        Joueur : {levelName(i)} · Table : {levels[impact[i] - 1]}
                        <br />
                        {editions.find(e => e.ids.includes(i))?.name || 'Le Grand Salon'}
                      </small>
                      <Power i={i} />
                    </div>
                  </div>
                ))}
              </article>
            )
          )
        })}
      </dialog>
    </>
  )
}

// Quand un pouvoir parle de Médium, de Profane ou d'Adepte : dire que c'est une famille, avec des exemples.
function Lexicon({text}: {text: string}) {
  const words = ['Médium', 'Profane', 'Adepte'].filter(w => text.includes(w))
  if (!words.length) return null
  return (
    <div className="lexicon">
      {words.map(w => (
        <p key={w}>
          <b>{w}</b> n’est pas un rôle, c’est une catégorie : {families[w].what}
        </p>
      ))}
    </div>
  )
}
export function Power({i, privateCard = false}: {i: number; privateCard?: boolean}) {
  const r = powers[i]
  if (!r) return null
  return (
    <div className="power">
      <Lines text={r.fr} />
      <Lexicon text={r.fr} />
      {privateCard ? (
        <div className="fiction">
          <strong>Exemple fictif</strong>
          <Lines text={examples[roles[i]]} />
        </div>
      ) : (
        <details className="fiction">
          <summary>Exemple fictif</summary>
          <Lines text={examples[roles[i]]} />
        </details>
      )}
    </div>
  )
}
