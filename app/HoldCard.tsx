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
 let owner='',revealed=false,armed=false,startY=0,startX=0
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
  show(-1)
 }
 function start(key:string,x=0,y=0){
  if(owner)return
  owner=key
  startX=x
  startY=y
  show(1)
 }
 function slide(key:string,x:number,y:number){
  if(!owner||owner!==key||revealed)return
  const up=startY-y
  if(up<48||up<Math.abs(x-startX))return
  revealed=true
  show(0)
 }
 return {start,slide,stop,arm,finish}
}

export function HoldCard({children,onRead,onChoose}:{children:ReactNode,onRead:()=>void,onChoose?:()=>void}){
 const [step,display]=useState(-1)
 const trigger=useRef<HTMLButtonElement>(null)
 const scroller=useRef<HTMLDivElement>(null)
 const dragStart=useRef(0)
 const last=useRef(0)
 const x=useRef(0),origin=useRef(0)
 const [armed,setArmed]=useState(false)
 const choose=useRef(onChoose)
 useEffect(()=>{choose.current=onChoose},[onChoose])
 const [hold]=useState(()=>makeHold(n=>{
  if(n<=0)trigger.current?.style.removeProperty('--lift')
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
 <button ref={trigger} className="holdCard" type="button" aria-label="Glisser vers le haut pour voir ma carte. Au clavier, maintenir Espace et appuyer sur la flèche haut." onContextMenu={e=>e.preventDefault()}
 onPointerDown={e=>{
  if(!e.isPrimary||e.button!==0)return
  dragStart.current=e.clientY
  e.currentTarget.setPointerCapture(e.pointerId)
  x.current=e.clientX
  last.current=e.clientY
  hold.start('p'+e.pointerId,e.clientX,e.clientY)
 }}
 onPointerMove={e=>{
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  if(e.pointerType==='mouse'&&!(e.buttons&1)){hold.stop('p'+e.pointerId);return}
  x.current=e.clientX
  if(!visible){
   const lift=Math.max(0,Math.min(48,dragStart.current-e.clientY))
   e.currentTarget.style.setProperty('--lift',-lift+'px')
   hold.slide('p'+e.pointerId,e.clientX,e.clientY)
  }
  if(visible&&onChoose)setArmed(hold.arm('p'+e.pointerId,Math.abs(x.current-origin.current)>=56))
  if(scroller.current)scroller.current.scrollTop+=last.current-e.clientY
  last.current=e.clientY
 }}
 onLostPointerCapture={e=>hold.stop('p'+e.pointerId)}
 onBlur={()=>hold.stop()}
 onKeyDown={e=>{
  if(e.code==='Escape')hold.stop()
  if(e.code==='ArrowUp'&&step>0){
   e.preventDefault()
   hold.slide('Space',0,-48)
   hold.slide('Enter',0,-48)
  }
  if(visible&&onChoose&&['ArrowRight','ArrowLeft'].includes(e.code)){
   e.preventDefault()
   const yes=e.code==='ArrowRight'
   setArmed(hold.arm('Space',yes)||hold.arm('Enter',yes))
  }
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)hold.start(e.code)}
 }}>
 <svg aria-hidden="true" viewBox="0 0 42 20" width="42" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 15L21 6L37 15"/></svg>
 <span>Glisse vers le haut pour voir ta carte</span>
 </button>
 {visible&&createPortal(<div className="secretCurtain" onContextMenu={e=>e.preventDefault()}>
 <div className="secretScroll" ref={scroller}><aside>{children}</aside></div>
 <div className="holdHint" role="status">{onChoose?<strong>{armed?'Relâche pour ouvrir les choix':'Pour agir, glisse sur le côté →'}</strong>:null}
 {armed?'Reviens au point de départ pour annuler':'Relâche pour masquer · Glisse verticalement pour lire'}</div>
 </div>,trigger.current?.closest(".lab .phoneGlass")??document.body)}
 </>
}
