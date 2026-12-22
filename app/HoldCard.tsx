'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'

export function PrivateChoices({children,close}:{children:ReactNode,close:()=>void}){
 const box=useRef<HTMLDialogElement>(null)
 const dismiss=useRef(close)
 useEffect(()=>{dismiss.current=close},[close])
 useEffect(()=>{
  const el=box.current!
  const hide=()=>dismiss.current()
  el.showModal()
  window.addEventListener('blur',hide)
  window.addEventListener('pagehide',hide)
  document.addEventListener('visibilitychange',hide)
  return ()=>{
   window.removeEventListener('blur',hide)
   window.removeEventListener('pagehide',hide)
   document.removeEventListener('visibilitychange',hide)
   el.close()
  }
 },[])
 return createPortal(<dialog className="choiceBox" ref={box} aria-label="Choix privés" onCancel={close}>
 <aside><button type="button" className="dark" onClick={close}>Masquer les choix</button>
 {children}</aside></dialog>,document.body)
}

export function makeHold(show:(step:number)=>void){
 let owner='',revealed=false,armed=false,timer:ReturnType<typeof setTimeout>|undefined
 function arm(key:string,value:boolean){
  if(!revealed||key!==owner)return false
  armed=value
  return armed
 }
 function finish(key:string){
  const proceed=owner===key&&revealed&&armed
  stop(key)
  return proceed
 }
 function stop(key?:string){
  if(!owner||key!==undefined&&key!==owner)return
  owner=''
  revealed=armed=false
  clearTimeout(timer)
  show(-1)
 }
 function start(key:string){
  if(owner)return
  owner=key
  function tick(n:number){
   if(owner!==key)return
   revealed=n===0
   show(n)
   if(n)timer=setTimeout(()=>tick(n-1),500)
  }
  tick(3)
 }
 return {start,stop,arm,finish}
}

export function HoldCard({children,onRead,onChoose}:{children:ReactNode,onRead:()=>void,onChoose?:()=>void}){
 const [step,display]=useState(-1)
 const trigger=useRef<HTMLButtonElement>(null)
 const scroller=useRef<HTMLDivElement>(null)
 const last=useRef(0)
 const x=useRef(0),origin=useRef(0)
 const [armed,setArmed]=useState(false)
 const choose=useRef(onChoose)
 useEffect(()=>{choose.current=onChoose},[onChoose])
 const [hold]=useState(()=>makeHold(n=>{
  if(n===0)origin.current=x.current
  setArmed(false)
  display(n)
 }))
 const visible=step===0
 useEffect(()=>{if(visible)onRead()},[visible])
 useEffect(()=>{
  const reset=()=>hold.stop()
  const finish=(key:string)=>{if(hold.finish(key))choose.current?.()}
  const end=(e:PointerEvent)=>finish('p'+e.pointerId)
  const cancel=(e:PointerEvent)=>hold.stop('p'+e.pointerId)
  const release=(e:KeyboardEvent)=>finish(e.code)
  window.addEventListener('blur',reset)
  window.addEventListener('pagehide',reset)
  window.addEventListener('pointerup',end,true)
  window.addEventListener('pointercancel',cancel,true)
  window.addEventListener('keyup',release,true)
  document.addEventListener('visibilitychange',reset)
  return ()=>{
   reset()
   window.removeEventListener('blur',reset)
   window.removeEventListener('pagehide',reset)
   window.removeEventListener('pointerup',end,true)
   window.removeEventListener('pointercancel',cancel,true)
   window.removeEventListener('keyup',release,true)
   document.removeEventListener('visibilitychange',reset)
  }
 },[hold])
 return <>
 <button ref={trigger} className="dark holdCard" type="button" aria-label="Maintenir une seconde et demie pour voir ma carte" onContextMenu={e=>e.preventDefault()}
 onPointerDown={e=>{
  if(!e.isPrimary||e.button!==0)return
  e.currentTarget.setPointerCapture(e.pointerId)
  x.current=e.clientX
  last.current=e.clientY
  hold.start('p'+e.pointerId)
 }}
 onPointerMove={e=>{
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  if(e.pointerType==='mouse'&&!(e.buttons&1)){hold.stop('p'+e.pointerId);return}
  x.current=e.clientX
  if(visible&&onChoose)setArmed(hold.arm('p'+e.pointerId,Math.abs(x.current-origin.current)>=56))
  if(scroller.current)scroller.current.scrollTop+=last.current-e.clientY
  last.current=e.clientY
 }}
 onLostPointerCapture={e=>hold.stop('p'+e.pointerId)}
 onBlur={()=>hold.stop()}
 onKeyDown={e=>{
  if(e.code==='Escape')hold.stop()
  if(visible&&onChoose&&['ArrowRight','ArrowLeft'].includes(e.code)){
   e.preventDefault()
   const yes=e.code==='ArrowRight'
   setArmed(hold.arm('Space',yes)||hold.arm('Enter',yes))
  }
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)hold.start(e.code)}
 }}>
 <span aria-live="polite">{step<0?'Maintenir pour voir ma carte':step?(step/2).toLocaleString('fr-FR')+' s':'Relâche pour masquer'}</span>
 <small>{step<0?'1,5 s · Relâche pour masquer':'Garde le bouton enfoncé'}</small>
 </button>
 {visible&&createPortal(<div className="secretCurtain" onContextMenu={e=>e.preventDefault()}>
 <div className="secretScroll" ref={scroller}><aside>{children}</aside></div>
 <div className="holdHint" role="status">{onChoose?<strong>{armed?'Relâche pour ouvrir les choix':'Pour agir, glisse sur le côté →'}</strong>:null}
 {armed?'Reviens au point de départ pour annuler':'Relâche pour masquer · Glisse verticalement pour lire'}</div>
 </div>,trigger.current?.closest(".lab .phoneGlass")??document.body)}
 </>
}
