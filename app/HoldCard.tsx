'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'

export function makeHold(show:(step:number)=>void){
 let owner='',timer:ReturnType<typeof setTimeout>|undefined
 function stop(key?:string){
  if(!owner||key!==undefined&&key!==owner)return
  owner=''
  clearTimeout(timer)
  show(-1)
 }
 function start(key:string){
  if(owner)return
  owner=key
  function tick(n:number){
   if(owner!==key)return
   show(n)
   if(n)timer=setTimeout(()=>tick(n-1),1000)
  }
  tick(3)
 }
 return {start,stop}
}

export function HoldCard({children,onRead}:{children:ReactNode,onRead:()=>void}){
 const [step,display]=useState(-1)
 const scroller=useRef<HTMLDivElement>(null)
 const last=useRef(0)
 const [hold]=useState(()=>makeHold(display))
 const visible=step===0
 useEffect(()=>{if(visible)onRead()},[visible])
 useEffect(()=>{
  const reset=()=>hold.stop()
  const end=(e:PointerEvent)=>hold.stop('p'+e.pointerId)
  const release=(e:KeyboardEvent)=>hold.stop(e.code)
  window.addEventListener('blur',reset)
  window.addEventListener('pagehide',reset)
  window.addEventListener('pointerup',end,true)
  window.addEventListener('pointercancel',end,true)
  window.addEventListener('keyup',release,true)
  document.addEventListener('visibilitychange',reset)
  return ()=>{
   reset()
   window.removeEventListener('blur',reset)
   window.removeEventListener('pagehide',reset)
   window.removeEventListener('pointerup',end,true)
   window.removeEventListener('pointercancel',end,true)
   window.removeEventListener('keyup',release,true)
   document.removeEventListener('visibilitychange',reset)
  }
 },[hold])
 return <>
 <button className="dark holdCard" type="button" aria-label="Maintenir trois secondes pour voir ma carte" onContextMenu={e=>e.preventDefault()}
 onPointerDown={e=>{
  if(!e.isPrimary||e.button!==0)return
  e.currentTarget.setPointerCapture(e.pointerId)
  last.current=e.clientY
  hold.start('p'+e.pointerId)
 }}
 onPointerMove={e=>{
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  if(e.pointerType==='mouse'&&!(e.buttons&1)){hold.stop('p'+e.pointerId);return}
  if(scroller.current)scroller.current.scrollTop+=last.current-e.clientY
  last.current=e.clientY
 }}
 onLostPointerCapture={e=>hold.stop('p'+e.pointerId)}
 onBlur={()=>hold.stop()}
 onKeyDown={e=>{
  if(e.code==='Escape')hold.stop()
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)hold.start(e.code)}
 }}>
 <span aria-live="polite">{step<0?'Maintenir pour voir ma carte':step||'Relâche pour masquer'}</span>
 <small>{step<0?'3 secondes · Relâche pour masquer':'Garde le bouton enfoncé'}</small>
 </button>
 {visible&&createPortal(<div className="secretCurtain" onContextMenu={e=>e.preventDefault()}>
 <div className="secretScroll" ref={scroller}><aside>{children}</aside></div>
 <div>Relâche pour masquer · Glisse pour lire</div>
 </div>,document.body)}
 </>
}
