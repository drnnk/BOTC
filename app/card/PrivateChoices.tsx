'use client'
// La fenêtre des choix secrets. Elle se referme dès que l’écran est quitté.
import {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {MusicToggle} from '../parts/Sound'

export function PrivateChoices({children, close}: {children: ReactNode; close: () => void}) {
  const box = useRef<HTMLDialogElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const [host, setHost] = useState<Element | null>(null)
  // In the simulator the choices belong to one phone, not to the whole window.
  const framed = !!host && host !== document.body
  useLayoutEffect(() => setHost(anchor.current?.closest('.lab .phoneGlass') ?? document.body), [])
  const dismiss = useRef(close)
  useEffect(() => {
    dismiss.current = close
  }, [close])
  useEffect(() => {
    if (!host) return
    const el = box.current!
    const hide = () => dismiss.current()
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') hide()
    }
    if (framed) {
      el.show()
      window.addEventListener('keydown', key)
    } else el.showModal()
    window.addEventListener('blur', hide)
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', hide)
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', hide)
      el.close()
    }
  }, [host])
  return (
    <>
      <span ref={anchor} hidden />
      {host &&
        createPortal(
          <>
            {framed && <div className="choiceVeil" onClick={close} />}
            <dialog className="choiceBox" ref={box} aria-label="Choix privés" onCancel={close}>
              <aside>
                <button type="button" className="dark" onClick={close}>
                  Masquer les choix
                </button>
                {children}
              </aside>
              <MusicToggle corner />
            </dialog>
          </>,
          host
        )}
    </>
  )
}
