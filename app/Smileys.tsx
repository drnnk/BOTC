'use client'
import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {smileys} from '../lib/game'
const words=['Louche','Menteur','Choqué','Mort de rire','Bravo','Fantôme']
// Sous la carte, pour que réagir et relire son pouvoir soient le même geste.
export function SmileyBar({send}:{send:(i:number)=>void}){
 const [rest,hold]=useState(false),timer=useRef<ReturnType<typeof setTimeout>>(undefined)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return <div className="smileyBar" role="group" aria-label="Envoyer un smiley à toute la table, sans ton nom">
 {smileys.map((e,i)=><button type="button" key={e} aria-label={words[i]} disabled={rest} onClick={()=>{send(i);hold(true);timer.current=setTimeout(()=>hold(false),5000)}}>{e}</button>)}
 <small role="status">{rest?'Il s’envole dans un instant, sans ton nom.':'Un smiley pour toute la table, sans ton nom.'}</small></div>
}
type Flying={n:number,i:number,x:number}
// Le même smiley monte sur tous les téléphones, à peu près au même instant.
export function SmileySky({list}:{list:{n:number,i:number,wait:number}[]}){
 const seen=useRef(new Set<number>()),[flying,fly]=useState<Flying[]>([]),[host,mount]=useState<Element|null>(null),anchor=useRef<HTMLSpanElement>(null),timers=useRef<ReturnType<typeof setTimeout>[]>([])
 useEffect(()=>{mount(anchor.current?.closest('.lab .phoneGlass')??document.body);const t=timers.current;return()=>t.forEach(clearTimeout)},[])
 useEffect(()=>{for(const e of list){
  if(seen.current.has(e.n))continue
  seen.current.add(e.n)
  if(e.wait<-2500)continue
  timers.current.push(setTimeout(()=>{fly(f=>[...f,{n:e.n,i:e.i,x:8+Math.random()*72}]);timers.current.push(setTimeout(()=>fly(f=>f.filter(o=>o.n!==e.n)),3600))},Math.max(0,e.wait)))
 }},[list])
 return <><span ref={anchor} hidden/>{host&&createPortal(<div className="smileySky" aria-hidden="true">{flying.map(f=><b key={f.n} style={{left:f.x+'%'}}>{smileys[f.i]}</b>)}</div>,host)}</>
}
