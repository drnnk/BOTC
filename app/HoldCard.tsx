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
// Speed of the finger at release, in px per ms, upwards positive.
const flick=.25
export function flickSpeed(samples:{t:number,y:number}[],now:number){
 const recent=samples.filter(p=>now-p.t<=100)
 // Under 16 px it is a touch or a trembling finger, not a flick.
 if(recent.length>1){
  const first=recent[0],last=recent[recent.length-1],moved=first.y-last.y
  const speed=moved/Math.max(8,now-first.t)
  if(Math.abs(moved)>=16&&Math.abs(speed)>=flick)return speed
 }
 // A soft swipe slows down before the finger leaves. Short and clear, it still counts.
 const first=samples[0],last=samples[samples.length-1]
 if(!first||now-first.t>300)return 0
 const moved=first.y-last.y
 return Math.abs(moved)<30?0:Math.sign(moved)*Math.max(flick,Math.abs(moved)/Math.max(8,now-first.t))
}
// The last flick decides alone, however short and wherever the drawer is. Without momentum, a third of the way is enough, both ways.
export const isFlick=(speed:number)=>Math.abs(speed)>=flick
export function drawerOpens(position:number,start=0,speed=0){
 if(isFlick(speed))return speed>0
 return start<.5?position>1/3:position>2/3
}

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

// The drawer is a hotel lift. Its dial follows the exact motion of the cabin, bounces included.
export const liftAngle=(progress:number)=>-78+156*Math.max(0,Math.min(1,progress))
export const needleFrames=(frames:Keyframe[],travel:number)=>frames.map(({offset,easing,transform})=>({offset,easing,
 transform:'rotate('+liftAngle(1-Number(String(transform).match(/-?[\d.]+/)![0])/Math.max(1,travel)).toFixed(2)+'deg)'}))
const floors=['R','1','2','3','4','★']
export const Dial=({needle,at}:{needle?:React.Ref<SVGGElement>,at?:number})=><svg className="liftDial" viewBox="0 0 120 46" width="120" height="46" aria-hidden="true">
<path d="M6 44A54 42 0 0 1 114 44Z" className="plate"/>
{floors.map((f,i)=>{const t=(liftAngle(i/5)-90)*Math.PI/180;return <text key={f} x={(60+44*Math.cos(t)).toFixed(1)} y={(43+33*Math.sin(t)).toFixed(1)}>{f}</text>})}
<g ref={needle} className="needle" style={at===undefined?undefined:{transform:'rotate('+liftAngle(at)+'deg)'}}><path d="M58.4 43L60 18L61.6 43Z"/></g><circle cx="60" cy="43" r="4.5" className="lamp"/>
</svg>

// The folding gate is geometry, not a picture: bars, lattice and rivets keep their thickness while the panels close up.
// One half is 4 panels wide, drawn in px downwards. Folded, its bars stand 3 px apart along the edge of the card.
const panels=4,pitch=80,tall=1200,bar=3
const rows=Array.from({length:tall/pitch+panels+1},(_,i)=>(i-panels)*pitch)
const lattice=rows.map(y=>`M0 ${y}L${panels} ${y+panels*pitch}M${panels} ${y}L0 ${y+panels*pitch}`).join('')
const bars=Array.from({length:panels+1},(_,i)=>`M${i} 0V${tall}`).join('')
const rivets=rows.slice(panels).flatMap(y=>Array.from({length:panels+1},(_,i)=>`M${i} ${y}h0`)).join('')
const HalfGate=()=><svg viewBox={`0 0 ${panels} ${tall}`} height={tall} preserveAspectRatio="none"><g className="fold">
<rect width={panels} height={tall}/><g className="mesh"><path d={lattice} className="edge"/><path d={lattice} className="brass"/></g>
<path d={bars} className="edge"/><path d={bars} className="shine"/><path d={rivets} className="mesh rivet"/>
</g></svg>

// These two curves are exact parabolas: constant gravity, straight along the fall.
const falling='cubic-bezier(.3333,0,.6667,.3333)',rising='cubic-bezier(.3333,.6667,.6667,1)'
const gravity=.0063 // px per ms²
export const hops=[1,.5,.17]
export function drawerFall(from:number,to:number,bounce:number,pace=1,speed=0){
 const time=(px:number)=>pace*Math.sqrt(2*Math.max(0,px)/gravity)
 const high=bounce*Math.max(.6,Math.min(1,(to-from)/300))
 // Thrown down, the drawer keeps the speed of the finger: same gravity, still an exact parabola.
 const drop=Math.max(0,to-from),v=Math.min(Math.max(0,speed),4)
 const ms=v?(Math.sqrt(v*v+2*gravity*drop)-v)/gravity:time(drop)
 const push=v&&drop?v*ms/drop:0
 return timeline(from,[
  [to,Math.max(1,ms),push?`cubic-bezier(.3333,${(push/3).toFixed(4)},.6667,${((1+push)/3).toFixed(4)})`:falling],
  ...hops.flatMap((k):Step[]=>[[to-high*k,time(high*k),rising],[to,time(high*k),falling]]),
  [to,90,'linear',0]
 ])
}

// Opening: a heavy push up to the latch, then a dry click. No bounce.
export function drawerRise(from:number,pace=1,speed=0){
 const latch=Math.min(from,14),travel=from-latch
 return timeline(from,[
  // Flicked up, it leaves at the speed of the finger instead of starting from rest.
  speed>0?[latch,Math.max(1,Math.max(200,Math.min(420,1.6*travel/speed))),'cubic-bezier(.25,.4,.4,.96)']:
  [latch,Math.max(1,pace*Math.min(520,140+travel*.75)),travel>400?'cubic-bezier(.5,.05,.4,.96)':'cubic-bezier(.25,.4,.4,.96)'],
  [0,55,'cubic-bezier(.7,0,1,.7)'],
  [3.5,35,'ease-out'],
  [0,60,'ease-in-out']
 ])
}

const Up=()=><svg aria-hidden="true" viewBox="0 0 16 8" width="16" height="8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 7L8 2L14 7"/></svg>

export function HoldCard({children,extra,onRead,onChoose,preview,seat=0,fresh=false}:{extra?:ReactNode,preview?:boolean,fresh?:boolean,seat?:number,children:ReactNode,onRead:()=>void,onChoose?:()=>void}){
 const trigger=useRef<HTMLButtonElement>(null)
 const sheet=useRef<HTMLDivElement>(null)
 // At rest, the roof of the cabin shows at the bottom. The sheet takes over from exactly there.
 const shaft=useRef<HTMLSpanElement>(null)
 const foot=()=>shaft.current?.offsetHeight||48
 // On the first screen of the game, the lift shivers in its shaft until it has been pulled once.
 const [seen,see]=useState(false)
 const drag=useRef<{id:number,y:number,start:number,travel:number,samples:{t:number,y:number}[]}|null>(null)
 const progress=useRef(0)
 const [state,setState]=useState<'closed'|'dragging'|'open'|'closing'>('closed')
 const callbacks=useRef({onRead,onChoose})
 callbacks.current={onRead,onChoose}
 const motion=useRef<Animation|null>(null),needle=useRef<SVGGElement>(null)
 // The folding gate: shut while the cabin travels, open once it has arrived.
 const gate=useRef<HTMLDivElement>(null),folded=useRef(false)
 function slide(open:boolean,delay=0){
  if(folded.current===open)return
  folded.current=open
  const box=gate.current
  if(!box)return
  const narrow=(2*panels*bar/Math.max(1,box.clientWidth)).toFixed(4)
  box.style.setProperty('--fold',narrow)
  const shut='scaleX(1)',fold='scaleX('+narrow+')'
  const timing={duration:open?440:160,delay,fill:'backwards',easing:open?'cubic-bezier(.45,.05,.25,1)':'ease-in'} as const
  for(const side of box.querySelectorAll('.fold'))side.animate([{transform:open?shut:fold},{transform:open?fold:shut}],timing)
  // The lattice slips behind the bars at the very end, so that only clean lines remain.
  for(const mesh of box.querySelectorAll('.mesh'))mesh.animate(open?[{opacity:1},{opacity:1,offset:.45},{opacity:0,offset:.8},{opacity:0}]:[{opacity:0},{opacity:1,offset:.3},{opacity:1}],{...timing,easing:'linear'})
  if(open)sheet.current?.querySelector('.lamp')?.animate([{fill:'#6b4a35'},{fill:'#ffe9a8'}],{duration:120,delay:delay+160,fill:'backwards'})
 }
 // Where the next movement starts, and whether the whole table moves together.
 const launch=useRef<{from:number|null,group:boolean,speed:number}>({from:null,group:false,speed:0})
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
 function reset(){
  motion.current?.cancel()
  clearTimeout(timer.current)
  drag.current=null
  progress.current=0
  folded.current=false
  setState('closed')
 }
 function position(){
  return sheet.current?new DOMMatrix(getComputedStyle(sheet.current).transform).m42:null
 }
 function settle(open:boolean,group=false,speed=0){
  launch.current={from:position(),group,speed}
  drag.current=null
  clearTimeout(timer.current)
  progress.current=open?1:0
  if(open){
   setState('open')
   see(true)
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
  aim()
  if(state==='dragging')slide(false)
  if(state!=='open'&&state!=='closing')return
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){if(state==='closing')reset();return}
  const {from,group,speed}=launch.current
  const {pace,delay,bounce}=drawerMotion(group?seat:0)
  const height=el.clientHeight,open=state==='open'
  const {frames,duration}=open?drawerRise(from??height,pace,speed):drawerFall(from??0,height-foot(),bounce,pace,-speed)
  const move=el.animate(frames,{duration,delay:group?delay:0,fill:'backwards'})
  const swing=needle.current?.animate(needleFrames(frames,height-foot()),{duration,delay:group?delay:0,fill:'backwards'})
  // It starts to fold just before the cabin stops, and shuts before it leaves.
  slide(open,open?Math.max(0,duration+(group?delay:0)-200):0)
  if(!open)move.onfinish=reset
  motion.current=move
  return ()=>{move.cancel();swing?.cancel()}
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
 function grab(id:number,y:number,t:number){
   clearTimeout(timer.current)
   const frame=trigger.current?.closest('.phoneGlass')
   const framed=frame&&getComputedStyle(frame).transform!=='none'
   const height=framed?frame.clientHeight-(frame.closest('.lab')?50:62):window.innerHeight
   const travel=Math.max(1,(sheet.current?.clientHeight||height)-foot())
   const start=sheet.current?drawerPosition(1,-position()!,travel):0
   motion.current?.cancel()
   progress.current=start
   if(sheet.current)sheet.current.style.transform=offset()
   aim()
   drag.current={id,y,start,travel,samples:[{t,y}]}
   setState('dragging')
 }
 function pull(y:number,t:number){
  const d=drag.current!
  d.samples.push({t,y})
  if(d.samples.length>40)d.samples.shift()
  progress.current=drawerPosition(d.start,d.y-y,d.travel)
  if(sheet.current)sheet.current.style.transform=offset()
  aim()
 }
 // from : the gesture began on the card itself, at that height. 60 px down are enough, less near the bottom edge.
 // Browsers swallow the first pixels of a gesture, so d.y is not its real start. The handle still wants a third of the way.
 function release(y:number,t:number,from?:number){
  const d=drag.current!
  d.samples.push({t,y})
  const speed=flickSpeed(d.samples,t)
  const opens=drawerOpens(drawerPosition(d.start,d.y-y,d.travel),d.start,speed)
  const down=from!==undefined&&!isFlick(speed)&&y-from>=Math.min(60,Math.max(24,(window.innerHeight-from)/2))
  settle(opens&&!down,false,isFlick(speed)?speed:0)
 }
 // Card open: a swipe down anywhere on it brings it back, unless its text still has to scroll up first.
 const hand=useRef({grab,pull,release,settle})
 useEffect(()=>{hand.current={grab,pull,release,settle}})
 const shown=state!=='closed'
 useEffect(()=>{
  const el=sheet.current
  if(!shown||!el)return
  const touchId=-2
  let from:{x:number,y:number}|null=null,mine=false
  const start=(e:TouchEvent)=>{
   mine=false;from=null
   if(e.touches.length!==1||drag.current||(e.target as Element).closest('.sheetGrip,input'))return
   if((e.target as Element).closest('.secretScroll')&&el.querySelector('.secretScroll')!.scrollTop>1)return
   from={x:e.touches[0].clientX,y:e.touches[0].clientY}
  }
  const move=(e:TouchEvent)=>{
   if(!from)return
   const {clientX:x,clientY:y}=e.touches[0]
   if(!mine){
    if(x===from.x&&y===from.y)return
    if(y<=from.y||Math.abs(x-from.x)>y-from.y||!e.cancelable){from=null;return}
    mine=true;hand.current.grab(touchId,y,e.timeStamp)
   }
   e.preventDefault()
   if(drag.current?.id===touchId)hand.current.pull(y,e.timeStamp)
  }
  const end=(e:TouchEvent)=>{
   if(mine&&drag.current?.id===touchId){
    if(e.type==='touchcancel')hand.current.settle(true)
    else hand.current.release(e.changedTouches[0].clientY,e.timeStamp,from!.y)
   }
   mine=false;from=null
  }
  el.addEventListener('touchstart',start,{passive:true});el.addEventListener('touchmove',move,{passive:false})
  el.addEventListener('touchend',end);el.addEventListener('touchcancel',end)
  return ()=>{el.removeEventListener('touchstart',start);el.removeEventListener('touchmove',move);el.removeEventListener('touchend',end);el.removeEventListener('touchcancel',end)}
 },[shown])
 const controls={
  onPointerDown(e:React.PointerEvent<HTMLButtonElement>){
   if(!e.isPrimary||e.button!==0||drag.current)return
   grab(e.pointerId,e.clientY,e.timeStamp)
   e.currentTarget.setPointerCapture(e.pointerId)
  },
  onPointerMove(e:React.PointerEvent<HTMLButtonElement>){
   const d=drag.current
   if(!d||d.id!==e.pointerId)return
   if(e.pointerType==='mouse'&&!(e.buttons&1)){reset();return}
   pull(e.clientY,e.timeStamp)
  },
  onPointerUp(e:React.PointerEvent<HTMLButtonElement>){
   const d=drag.current
   if(!d||d.id!==e.pointerId)return
   release(e.clientY,e.timeStamp)
  },
  onPointerCancel:reset,
  onLostPointerCapture(e:React.PointerEvent<HTMLButtonElement>){if(drag.current?.id===e.pointerId)reset()},
  onContextMenu(e:React.MouseEvent){e.preventDefault()},
  onClick(e:React.MouseEvent){if(e.detail===0)settle(state!=='open')}
 }
 function aim(){needle.current?.setAttribute('style','transform:rotate('+liftAngle(progress.current).toFixed(2)+'deg)')}
 function offset(){
  const rest=1-progress.current
  return 'translate3d(0,calc('+rest*100+'% - '+rest*foot()+'px),0)'
 }
 return <>
 <button ref={trigger} className={'holdCard'+(fresh&&!seen&&state==='closed'?' calls':'')} style={{'--late':drawerMotion(seat).delay*6+'ms'} as React.CSSProperties} type="button" aria-label="Glisse vers le haut pour voir ta carte" aria-expanded={state==='open'} {...controls}>
 <span className="pull"><Up/><span>Glisse vers le haut pour voir ta carte</span><Up/></span>
 <span className="shaft" ref={shaft} aria-hidden="true"><span className="cabin"><Dial/><span className="liftGate"><HalfGate/><HalfGate/></span></span></span>
 </button>
 {state!=='closed'&&createPortal(<div className={'secretCurtain drawerMask '+state}>
 <div className="cardSheet" ref={sheet} style={{transform:offset()}}>
 <button type="button" aria-label="Glisse vers le bas pour masquer" className="sheetGrip" {...controls}><Dial needle={needle}/></button>
 <div className="liftGate" aria-hidden="true" ref={gate}><HalfGate/><HalfGate/></div>
 <div className="secretScroll"><aside>{children}</aside></div>
 {extra}
 <div className="sheetTools">
 {onChoose&&<button type="button" onClick={()=>{reset();onChoose()}}>Faire mon choix</button>}
 <button type="button" className="dark" onClick={()=>settle(false)}>Masquer</button>
 </div>
 </div></div>,trigger.current?.closest(".lab .phoneGlass")??document.body)}
 </>
}