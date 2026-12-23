'use client'
// La carte secrète, rangée dans l’ascenseur : on la tire du pouce, on la renvoie d’un geste.
import {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {Dial, HalfGate, Up, bar, panels} from './LiftParts'
import {drawerFall, drawerMotion, drawerOpens, drawerPosition, drawerRise, flickSpeed, isFlick, liftAngle, needleFrames} from './motion'

export function HoldCard({
  children,
  extra,
  onRead,
  onChoose,
  onClose,
  preview,
  seat = 0,
  fresh = false
}: {
  extra?: ReactNode
  onClose?: () => void
  preview?: boolean
  fresh?: boolean
  seat?: number
  children: ReactNode
  onRead: () => void
  onChoose?: () => void
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  // At rest, the roof of the cabin shows at the bottom. The sheet takes over from exactly there.
  const shaft = useRef<HTMLSpanElement>(null)
  const foot = () => shaft.current?.offsetHeight || 48
  // On the first screen of the game, the lift shivers in its shaft until it has been pulled once.
  const [seen, see] = useState(false)
  const drag = useRef<{id: number; y: number; start: number; travel: number; samples: {t: number; y: number}[]} | null>(null)
  const progress = useRef(0)
  const [state, setState] = useState<'closed' | 'dragging' | 'open' | 'closing'>('closed')
  const callbacks = useRef({onRead, onChoose, onClose})
  callbacks.current = {onRead, onChoose, onClose}
  const motion = useRef<Animation | null>(null),
    needle = useRef<SVGGElement>(null)
  // The folding gate: shut while the cabin travels, open once it has arrived.
  const gate = useRef<HTMLDivElement>(null),
    folded = useRef(false)
  function slide(open: boolean, delay = 0) {
    if (folded.current === open) return
    folded.current = open
    const box = gate.current
    if (!box) return
    const narrow = ((2 * panels * bar) / Math.max(1, box.clientWidth)).toFixed(4)
    box.style.setProperty('--fold', narrow)
    const shut = 'scaleX(1)',
      fold = 'scaleX(' + narrow + ')'
    const timing = {duration: open ? 440 : 160, delay, fill: 'backwards', easing: open ? 'cubic-bezier(.45,.05,.25,1)' : 'ease-in'} as const
    for (const side of box.querySelectorAll('.fold'))
      side.animate([{transform: open ? shut : fold}, {transform: open ? fold : shut}], timing)
    // The lattice slips behind the bars at the very end, so that only clean lines remain.
    for (const mesh of box.querySelectorAll('.mesh'))
      mesh.animate(
        open
          ? [{opacity: 1}, {opacity: 1, offset: 0.45}, {opacity: 0, offset: 0.8}, {opacity: 0}]
          : [{opacity: 0}, {opacity: 1, offset: 0.3}, {opacity: 1}],
        {...timing, easing: 'linear'}
      )
    if (open)
      sheet.current
        ?.querySelector('.lamp')
        ?.animate([{fill: '#6b4a35'}, {fill: '#ffe9a8'}], {duration: 120, delay: delay + 160, fill: 'backwards'})
  }
  // Where the next movement starts, and whether the whole table moves together.
  const launch = useRef<{from: number | null; group: boolean; speed: number}>({from: null, group: false, speed: 0})
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  function reset() {
    motion.current?.cancel()
    clearTimeout(timer.current)
    drag.current = null
    progress.current = 0
    folded.current = false
    setState('closed')
  }
  function position() {
    return sheet.current ? new DOMMatrix(getComputedStyle(sheet.current).transform).m42 : null
  }
  function settle(open: boolean, group = false, speed = 0) {
    launch.current = {from: position(), group, speed}
    drag.current = null
    clearTimeout(timer.current)
    progress.current = open ? 1 : 0
    if (open) {
      setState('open')
      see(true)
      callbacks.current.onRead()
    } else {
      setState('closing')
      // Safety net if the browser drops the animation.
      timer.current = setTimeout(reset, 2000)
    }
  }
  useEffect(() => {
    if (preview === undefined) return
    if (preview && state !== 'open') {
      settle(true, true)
    } else if (!preview && state !== 'closed') {
      settle(false, true)
    }
  }, [preview])
  useLayoutEffect(() => {
    const el = sheet.current
    if (!el) return
    // The drag writes the position directly, so React may believe it is already up to date.
    el.style.transform = offset()
    aim()
    if (state === 'dragging') slide(false)
    if (state !== 'open' && state !== 'closing') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (state === 'closing') reset()
      return
    }
    const {from, group, speed} = launch.current
    const {pace, delay, bounce} = drawerMotion(group ? seat : 0)
    const height = el.clientHeight,
      open = state === 'open'
    const {frames, duration} = open ? drawerRise(from ?? height, pace, speed) : drawerFall(from ?? 0, height - foot(), bounce, pace, -speed)
    const move = el.animate(frames, {duration, delay: group ? delay : 0, fill: 'backwards'})
    const swing = needle.current?.animate(needleFrames(frames, height - foot()), {duration, delay: group ? delay : 0, fill: 'backwards'})
    // It starts to fold just before the cabin stops, and shuts before it leaves.
    slide(open, open ? Math.max(0, duration + (group ? delay : 0) - 200) : 0)
    if (!open) move.onfinish = reset
    motion.current = move
    return () => {
      move.cancel()
      swing?.cancel()
    }
  }, [state, seat])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') reset()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('blur', reset)
    window.addEventListener('pagehide', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', reset)
      window.removeEventListener('pagehide', reset)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [])
  // Ouverte puis refermée par ce joueur. Quand le Test PC montre toutes les cartes d'un coup, ça ne compte pas.
  const held = useRef(false)
  useEffect(() => {
    if (state === 'open' && !preview) held.current = true
    if (!held.current || state === 'open' || state === 'dragging') return
    held.current = false
    callbacks.current.onClose?.()
  }, [state])
  function grab(id: number, y: number, t: number) {
    clearTimeout(timer.current)
    const frame = trigger.current?.closest('.phoneGlass')
    const framed = frame && getComputedStyle(frame).transform !== 'none'
    const height = framed ? frame.clientHeight - (frame.closest('.lab') ? 50 : 62) : window.innerHeight
    const travel = Math.max(1, (sheet.current?.clientHeight || height) - foot())
    const start = sheet.current ? drawerPosition(1, -position()!, travel) : 0
    motion.current?.cancel()
    progress.current = start
    if (sheet.current) sheet.current.style.transform = offset()
    aim()
    drag.current = {id, y, start, travel, samples: [{t, y}]}
    setState('dragging')
  }
  function pull(y: number, t: number) {
    const d = drag.current!
    d.samples.push({t, y})
    if (d.samples.length > 40) d.samples.shift()
    progress.current = drawerPosition(d.start, d.y - y, d.travel)
    if (sheet.current) sheet.current.style.transform = offset()
    aim()
  }
  // from : the gesture began on the card itself, at that height. 60 px down are enough, less near the bottom edge.
  // Browsers swallow the first pixels of a gesture, so d.y is not its real start. The handle still wants a third of the way.
  function release(y: number, t: number, from?: number) {
    const d = drag.current!
    d.samples.push({t, y})
    const speed = flickSpeed(d.samples, t)
    const opens = drawerOpens(drawerPosition(d.start, d.y - y, d.travel), d.start, speed)
    const down = from !== undefined && !isFlick(speed) && y - from >= Math.min(60, Math.max(24, (window.innerHeight - from) / 2))
    settle(opens && !down, false, isFlick(speed) ? speed : 0)
  }
  // Card open: a swipe down anywhere on it brings it back, unless its text still has to scroll up first.
  const hand = useRef({grab, pull, release, settle})
  useEffect(() => {
    hand.current = {grab, pull, release, settle}
  })
  const shown = state !== 'closed'
  useEffect(() => {
    const el = sheet.current
    if (!shown || !el) return
    const touchId = -2
    let from: {x: number; y: number} | null = null,
      mine = false
    const start = (e: TouchEvent) => {
      mine = false
      from = null
      if (e.touches.length !== 1 || drag.current || (e.target as Element).closest('.sheetGrip,input')) return
      if ((e.target as Element).closest('.secretScroll') && el.querySelector('.secretScroll')!.scrollTop > 1) return
      from = {x: e.touches[0].clientX, y: e.touches[0].clientY}
    }
    const move = (e: TouchEvent) => {
      if (!from) return
      const {clientX: x, clientY: y} = e.touches[0]
      if (!mine) {
        if (x === from.x && y === from.y) return
        if (y <= from.y || Math.abs(x - from.x) > y - from.y || !e.cancelable) {
          from = null
          return
        }
        mine = true
        hand.current.grab(touchId, y, e.timeStamp)
      }
      e.preventDefault()
      if (drag.current?.id === touchId) hand.current.pull(y, e.timeStamp)
    }
    const end = (e: TouchEvent) => {
      if (mine && drag.current?.id === touchId) {
        if (e.type === 'touchcancel') hand.current.settle(true)
        else hand.current.release(e.changedTouches[0].clientY, e.timeStamp, from!.y)
      }
      mine = false
      from = null
    }
    el.addEventListener('touchstart', start, {passive: true})
    el.addEventListener('touchmove', move, {passive: false})
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
    }
  }, [shown])
  const controls = {
    onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary || e.button !== 0 || drag.current) return
      grab(e.pointerId, e.clientY, e.timeStamp)
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
        reset()
        return
      }
      pull(e.clientY, e.timeStamp)
    },
    onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      release(e.clientY, e.timeStamp)
    },
    onPointerCancel: reset,
    onLostPointerCapture(e: React.PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id === e.pointerId) reset()
    },
    onContextMenu(e: React.MouseEvent) {
      e.preventDefault()
    },
    onClick(e: React.MouseEvent) {
      if (e.detail === 0) settle(state !== 'open')
    }
  }
  function aim() {
    needle.current?.setAttribute('style', 'transform:rotate(' + liftAngle(progress.current).toFixed(2) + 'deg)')
  }
  function offset() {
    const rest = 1 - progress.current
    return 'translate3d(0,calc(' + rest * 100 + '% - ' + rest * foot() + 'px),0)'
  }
  return (
    <>
      <button
        ref={trigger}
        className={'holdCard' + (fresh && !seen && state === 'closed' ? ' calls' : '')}
        style={{'--late': drawerMotion(seat).delay * 6 + 'ms'} as React.CSSProperties}
        type="button"
        aria-label="Glisse vers le haut pour voir ta carte"
        aria-expanded={state === 'open'}
        {...controls}
      >
        <span className="pull">
          <Up />
          <span>Glisse vers le haut pour voir ta carte</span>
          <Up />
        </span>
        <span className="shaft" ref={shaft} aria-hidden="true">
          <span className="cabin">
            <Dial />
            <span className="liftGate">
              <HalfGate />
              <HalfGate />
            </span>
          </span>
        </span>
      </button>
      {state !== 'closed' &&
        createPortal(
          <div className={'secretCurtain drawerMask ' + state}>
            <div className="cardSheet" ref={sheet} style={{transform: offset()}}>
              <button type="button" aria-label="Glisse vers le bas pour masquer" className="sheetGrip" {...controls}>
                <Dial needle={needle} />
              </button>
              <div className="liftGate" aria-hidden="true" ref={gate}>
                <HalfGate />
                <HalfGate />
              </div>
              <div className="secretScroll">
                <aside>{children}</aside>
              </div>
              {extra}
              <div className="sheetTools">
                {onChoose && (
                  <button
                    type="button"
                    onClick={() => {
                      reset()
                      onChoose()
                    }}
                  >
                    Faire mon choix
                  </button>
                )}
                <button type="button" className="dark" onClick={() => settle(false)}>
                  Masquer
                </button>
              </div>
            </div>
          </div>,
          trigger.current?.closest('.lab .phoneGlass') ?? document.body
        )}
    </>
  )
}
