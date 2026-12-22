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

// Each phone gets its own pace, start and hop, so that the table never moves as one block.
export function drawerMotion(seat:number){
 const i=seat%5
 return {pace:[1,1.07,.95,1.04,.98][i],delay:[0,95,45,180,130][i],bounce:[46,54,42,50,48][i]}
}

type Step=[y:number,ms:number,easing?:string,opacity?:number]
// Each step says where to go, in how long, and how. Positions in px below the open position.
function timeline(from:number,steps:Step[]){
 const duration=steps.reduce((t,s)=>t+s[1],0)
 let elapsed=0,y=from,opacity=1
 const frames:Keyframe[]=[]
 for(const [to,ms,easing='linear',fade=1] of steps){
  frames.push({transform:'translateY('+y.toFixed(1)+'px)',opacity,offset:elapsed/duration,easing})
  elapsed+=ms;y=to;opacity=fade
 }
 frames.push({transform:'translateY('+y.toFixed(1)+'px)',opacity,offset:1})
 return {frames,duration}
}

// These two curves are exact parabolas: constant gravity, straight along the fall.
const falling='cubic-bezier(.3333,0,.6667,.3333)',rising='cubic-bezier(.3333,.6667,.6667,1)'
const gravity=.0063 // px per ms²
export const hops=[1,.5,.17]
export function drawerFall(from:number,to:number,bounce:number,pace=1){
 const time=(px:number)=>pace*Math.sqrt(2*Math.max(0,px)/gravity)
 const high=bounce*Math.max(.6,Math.min(1,(to-from)/300))
 return timeline(from,[
  [to,Math.max(1,time(to-from)),falling],
  ...hops.flatMap((k):Step[]=>[[to-high*k,time(high*k),rising],[to,time(high*k),falling]]),
  [to,90,'linear',0]
 ])
}

// Opening: a heavy push up to the latch, then a dry click. No bounce.
export function drawerRise(from:number,pace=1){
 const latch=Math.min(from,14),travel=from-latch
 return timeline(from,[
  [latch,Math.max(1,pace*Math.min(520,140+travel*.75)),travel>400?'cubic-bezier(.5,.05,.4,.96)':'cubic-bezier(.25,.4,.4,.96)'],
  [0,55,'cubic-bezier(.7,0,1,.7)'],
  [3.5,35,'ease-out'],
  [0,60,'ease-in-out']
 ])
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
   timer.current=setTimeout(reset,2000)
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
  const {pace,delay,bounce}=drawerMotion(group?seat:0)
  const height=el.clientHeight,open=state==='open'
  const {frames,duration}=open?drawerRise(from??height,pace):drawerFall(from??0,height-48,bounce,pace)
  const move=el.animate(frames,{duration,delay:group?delay:0,fill:'backwards'})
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