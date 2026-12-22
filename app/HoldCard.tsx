'use client'
import {useLayoutEffect,useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'

export function PrivateChoices({children,close}:{children:ReactNode,close:()=>void}){
 const box=useRef<HTMLDialogElement>(null)
 const anchor=useRef<HTMLSpanElement>(null)
 const [host,setHost]=useState<Element|null>(null)
 // In the simulator the choices belong to one phone, not to the whole window.
 const framed=!!host&&host!==document.body
 useLayoutEffect(()=>setHost(anchor.current?.closest('.lab .phoneGlass')??document.body),[])
 const dismiss=useRef(close)
 useEffect(()=>{dismiss.current=close},[close])
 useEffect(()=>{
  if(!host)return
  const el=box.current!
  const hide=()=>dismiss.current()
  const key=(e:KeyboardEvent)=>{if(e.code==='Escape')hide()}
  if(framed){el.show();window.addEventListener('keydown',key)}else el.showModal()
  window.addEventListener('blur',hide)
  window.addEventListener('pagehide',hide)
  document.addEventListener('visibilitychange',hide)
  return ()=>{
   window.removeEventListener('keydown',key)
   window.removeEventListener('blur',hide)
   window.removeEventListener('pagehide',hide)
   document.removeEventListener('visibilitychange',hide)
   el.close()
  }
 },[host])
 return <><span ref={anchor} hidden/>{host&&createPortal(<>{framed&&<div className="choiceVeil" onClick={close}/>}<dialog className="choiceBox" ref={box} aria-label="Choix privés" onCancel={close}>
 <aside><button type="button" className="dark" onClick={close}>Masquer les choix</button>
 {children}</aside></dialog></>,host)}</>
}

export function drawerPosition(start:number,delta:number,travel:number){
 return Math.max(0,Math.min(1,start+delta/Math.max(1,travel)))
}
export const drawerOpens=(position:number)=>position>0.5

export function drawerMotion(seat:number){
 const i=seat%5
 return {duration:[980,1050,930,1020,1000][i],delay:[0,95,45,180,130][i],bounce:[34,42,30,39,36][i],tilt:[.8,-1,.65,-.75,.9][i]}
}

// Positions in px from the open position. The drawer is heavy and clumsy: slow to start,
// carried past its stop by its own weight, then it sags and sways before it rests.
// Falling shut, it lands with a thud and hops. A longer travel gives a bigger hop.
export function drawerFrames(from:number,to:number,bounce:number,tilt=0):Keyframe[]{
 const travel=Math.abs(to-from),force=Math.max(.65,Math.min(1,travel/300)),hop=bounce*force
 const at=(y:number,offset:number,sway=0,easing='ease-in-out',opacity=1)=>({transform:'translateY('+y.toFixed(1)+'px) rotate('+(sway*tilt*force).toFixed(2)+'deg)',offset,easing,opacity})
 const rise='cubic-bezier(.2,.6,.4,1)',fall='cubic-bezier(.6,0,.8,.4)'
 return to>from?[
  at(from,0,0,'cubic-bezier(.6,0,.95,.6)'),
  at(to,.42,0,rise),at(to-hop,.6,1,fall),
  at(to,.77,-.3,rise),at(to-hop*.3,.86,-.5,fall),
  at(to,.94),at(to,1,0,'linear',0)
 ]:[
  // Let go by hand, it is already moving: no slow start.
  at(from,0,0,travel>400?'cubic-bezier(.45,.05,.35,1)':'cubic-bezier(.25,.4,.35,1)'),
  at(to-hop,.48,1),at(to+hop*.45,.68,-.6),at(to-hop*.15,.85,.25),at(to,1)
 ]
}

export function HoldCard({children,onRead,onChoose,preview,seat=0}:{preview?:boolean,seat?:number,children:ReactNode,onRead:()=>void,onChoose?:()=>void}){
 const trigger=useRef<HTMLButtonElement>(null)
 const sheet=useRef<HTMLDivElement>(null)
 const drag=useRef<{id:number,y:number,start:number,travel:number}|null>(null)
 const progress=useRef(0)
 const [state,setState]=useState<'closed'|'dragging'|'open'|'closing'>('closed')
 const callbacks=useRef({onRead,onChoose})
 callbacks.current={onRead,onChoose}
 const motion=useRef<Animation|null>(null)
 // Where the next movement starts, and whether the whole table moves together.
 const launch=useRef<{from:number|null,group:boolean}>({from:null,group:false})
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
 function reset(){
  motion.current?.cancel()
  clearTimeout(timer.current)
  drag.current=null
  progress.current=0
  setState('closed')
 }
 function position(){
  return sheet.current?new DOMMatrix(getComputedStyle(sheet.current).transform).m42:null
 }
 function settle(open:boolean,group=false){
  launch.current={from:position(),group}
  drag.current=null
  clearTimeout(timer.current)
  progress.current=open?1:0
  if(open){
   setState('open')
   callbacks.current.onRead()
  }else{
   setState('closing')
   // Safety net if the browser drops the animation.
   timer.current=setTimeout(reset,1600)
  }
 }
 useEffect(()=>{
  if(preview===undefined)return
  if(preview&&state!=='open'){
   settle(true,true)
  }else if(!preview&&state!=='closed'){
   settle(false,true)
  }
 },[preview])
 useLayoutEffect(()=>{
  const el=sheet.current
  if(!el)return
  // The drag writes the position directly, so React may believe it is already up to date.
  el.style.transform=offset()
  if(state!=='open'&&state!=='closing')return
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){if(state==='closing')reset();return}
  const {from,group}=launch.current
  const {duration,delay,bounce,tilt}=drawerMotion(group?seat:0)
  const height=el.clientHeight,open=state==='open'
  const move=el.animate(drawerFrames(from??height,open?0:height-48,bounce,tilt),{duration:open?duration:duration*.9,delay:group?delay:0,fill:'backwards'})
  if(!open)move.onfinish=reset
  motion.current=move
  return ()=>move.cancel()
 },[state,seat])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if(e.code==='Escape')reset()}
  window.addEventListener('keydown',key)
  window.addEventListener('blur',reset)
  window.addEventListener('pagehide',reset)
  document.addEventListener('visibilitychange',reset)
  return ()=>{
   clearTimeout(timer.current)
   window.removeEventListener('keydown',key)
   window.removeEventListener('blur',reset)
   window.removeEventListener('pagehide',reset)
   document.removeEventListener('visibilitychange',reset)
  }
 },[])
 const controls={
  onPointerDown(e:React.PointerEvent<HTMLButtonElement>){
   if(!e.isPrimary||e.button!==0||drag.current)return
   clearTimeout(timer.current)
   const frame=trigger.current?.closest('.phoneGlass')
   const framed=frame&&getComputedStyle(frame).transform!=='none'
   const height=framed?frame.clientHeight-(frame.closest('.lab')?50:62):window.innerHeight
   const travel=Math.max(1,(sheet.current?.clientHeight||height)-48)
   const start=sheet.current?drawerPosition(1,-position()!,travel):0
   motion.current?.cancel()
   progress.current=start
   if(sheet.current)sheet.current.style.transform=offset()
   drag.current={id:e.pointerId,y:e.clientY,start,travel}
   e.currentTarget.setPointerCapture(e.pointerId)
   setState('dragging')
  },
  onPointerMove(e:React.PointerEvent<HTMLButtonElement>){
   const d=drag.current
   if(!d||d.id!==e.pointerId)return
   if(e.pointerType==='mouse'&&!(e.buttons&1)){reset();return}
   progress.current=drawerPosition(d.start,d.y-e.clientY,d.travel)
   if(sheet.current)sheet.current.style.transform=offset()
  },
  onPointerUp(e:React.PointerEvent<HTMLButtonElement>){
   const d=drag.current
   if(!d||d.id!==e.pointerId)return
   settle(drawerOpens(drawerPosition(d.start,d.y-e.clientY,d.travel)))
  },
  onPointerCancel:reset,
  onLostPointerCapture(e:React.PointerEvent<HTMLButtonElement>){if(drag.current?.id===e.pointerId)reset()},
  onContextMenu(e:React.MouseEvent){e.preventDefault()},
  onClick(e:React.MouseEvent){if(e.detail===0)settle(state!=='open')}
 }
 function offset(){
  const rest=1-progress.current
  return 'translate3d(0,calc('+rest*100+'% - '+rest*48+'px),0)'
 }
 return <>
 <button ref={trigger} className="holdCard" type="button" aria-label="Glisse vers le haut pour voir ta carte" aria-expanded={state==='open'} {...controls}>
 <svg aria-hidden="true" viewBox="0 0 42 20" width="42" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 15L21 6L37 15"/></svg>
 <span>Glisse vers le haut pour voir ta carte</span>
 </button>
 {state!=='closed'&&createPortal(<div className={'secretCurtain drawerMask '+state}>
 <div className="cardSheet" ref={sheet} style={{transform:offset()}}>
 <button type="button" aria-label="Glisse vers le bas pour masquer" className="sheetGrip" {...controls}><span/></button>
 <div className="secretScroll"><aside>{children}</aside></div>
 <div className="sheetTools">
 {onChoose&&<button type="button" onClick={()=>{reset();onChoose()}}>Faire mon choix</button>}
 <button type="button" className="dark" onClick={()=>settle(false)}>Masquer</button>
 </div>
 </div></div>,trigger.current?.closest(".lab .phoneGlass")??document.body)}
 </>
}