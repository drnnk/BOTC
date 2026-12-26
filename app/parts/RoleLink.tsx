import {Fragment, useEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {Coin, Power} from './RoleGuide'
import {cardName} from './Tarot'
import {category, isGood, roles} from '../../lib/script'
// Le nom d'un rôle, à toucher : sa carte s'ouvre par-dessus, sans passer par le menu.
// La fenêtre porte la classe « guide » : le bouton retour du téléphone la ferme donc en premier.
export function RoleLink({i, big = false}: {i: number; big?: boolean}) {
  const link = useRef<HTMLButtonElement>(null),
    box = useRef<HTMLDialogElement>(null),
    [open, show] = useState(false)
  useEffect(() => {
    if (!open || box.current?.open) return
    if (box.current?.closest('.lab')) box.current.show()
    else box.current?.showModal()
    // Le navigateur descend tout seul jusqu'au bouton « Fermer ».
    box.current?.scrollTo(0, 0)
  }, [open])
  const camp = isGood(i) ? 'bien' : 'mal',
    close = () => box.current?.close()
  return (
    <>
      <button
        ref={link}
        type="button"
        className={'link roleLink' + (big ? ' big' : '')}
        data-camp={camp}
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        {roles[i]}
      </button>
      {open &&
        createPortal(
          <dialog
            className="guide roleCard"
            ref={box}
            aria-label={roles[i]}
            onClose={() => show(false)}
            onClick={e => {
              if (e.target === e.currentTarget) close()
            }}
          >
            <div>
              <Coin i={i} />
              <span className="arcTitle" data-camp={camp}>
                {cardName(i)}
              </span>
              <h3>{roles[i]}</h3>
              <small>
                Catégorie {category(i)} · camp du {isGood(i) ? 'Bien' : 'Mal'}
              </small>
              <Power i={i} privateCard />
              <button type="button" onClick={close}>
                Fermer
              </button>
            </div>
          </dialog>,
          link.current?.closest('.lab .phoneGlass') ?? document.body
        )}
    </>
  )
}
// Le mot entier seulement : « Juge » ne se cache pas dans un mot plus long.
const names = new RegExp('(?<!\\p{L})(' + [...roles].sort((a, b) => b.length - a.length).join('|') + ')(?!\\p{L})', 'u')
// Dans une phrase, chaque nom de rôle devient un lien vers sa carte.
export const withRoles = (text: string) =>
  text.split(names).map((x, k) => <Fragment key={k}>{k % 2 ? <RoleLink i={roles.indexOf(x)} /> : x}</Fragment>)
export const ROLE_HINT = 'Touche un rôle pour voir sa carte.'
