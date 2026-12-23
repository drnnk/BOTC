'use client'
import {useEffect,useRef,useState} from 'react'
// La plaidoirie : une bougie qui fond, la même sur tous les téléphones. Elle ne coupe jamais la parole, elle dit seulement qu'il est temps de voter.
export function Candle({left,total,name,mine}:{left:number,total:number,name:string,mine:boolean}){
 const end=useRef(0),[now,tick]=useState(0)
 useEffect(()=>{
  end.current=Date.now()+left;tick(Date.now())
  const t=setInterval(()=>tick(Date.now()),250)
  return ()=>clearInterval(t)
 },[])
 const rest=Math.max(0,now?end.current-now:left),s=Math.ceil(rest/1000),part=rest/total,out=s===0,wax=16+92*part
 return <div className={'plea'+(out?' out':s<=10?' last':'')}>
 <svg viewBox="0 0 96 152" width="96" height="152" aria-hidden="true">
 <ellipse className="halo" cx="48" cy={120-wax} rx="44" ry="40"/>
 <path className="dish" d="M12 134H84L76 146H20Z"/>
 <rect className="wax" x="34" y={134-wax} width="28" height={wax} rx="4"/>
 <path className="drip" d={`M34 ${138-wax}v14a4 4 0 0 0 8 0v-8a4 4 0 0 1 8 0v4`}/>
 <path className="wick" d={`M48 ${134-wax}v-8`}/>
 {out?<path className="smoke" d={`M48 ${122-wax}c-8 -12 8 -18 0 -30s8 -18 0 -30`}/>:<path className="flame" style={{transformOrigin:'48px '+(126-wax)+'px'}} d={`M48 ${98-wax}c10 12 12 18 8 25a9 9 0 0 1 -16 0c-4 -7 -2 -13 8 -25Z`}/>}
 </svg>
 <div><strong role="timer" aria-label={s+' secondes'}>{Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}</strong>
 <p role={out?'status':undefined}>{out?'La bougie est éteinte. Place au vote.':mine?'Défends-toi tant que la bougie brûle.':'La parole est à '+name+' tant que la bougie brûle.'}</p></div>
 </div>
}
