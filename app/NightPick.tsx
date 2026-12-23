'use client'
import {useEffect,useState} from 'react'
import type {run} from '../lib/game'
type View=Exclude<ReturnType<typeof run>,{left:boolean}>
type Quiz={id:string,title:string,count:number,people:number[],options:string[],optional:boolean}
const asks:Record<number,string>={5:'Le Démon est-il parmi ces deux noms ?',7:'Qui veux-tu protéger cette nuit ?',8:'Si tu meurs cette nuit, de qui veux-tu voir le rôle ?',13:'Qui sera ton maître demain ?',17:'Qui veux-tu empoisonner ?',21:'Qui veux-tu attaquer ?',26:'Qui veux-tu sonder ?'}
// La nuit, le même panneau pour tout le monde : même grille de noms, même nombre de touches, même bouton allumé au même moment.
// Un pouvoir prend les premières touches, un soupçon sans effet complète.
export function NightPick({s,send,pending}:{s:View,send:(op:string,value:string)=>void,pending:boolean}){
 const p=s.me,self=s.roster.findIndex(q=>q.name===p.name)
 const [picked,pick]=useState<number[]>([]),[role,name]=useState(''),[skip,pass]=useState(false)
 const power:Quiz|undefined=s.actions[0]??(s.choices.length?{id:'base',title:asks[p.role]||'Qui vises-tu ?',count:s.needed,people:s.choices,options:[],optional:false}:undefined)
 const act=skip?undefined:power,real=act?.count||0,size=Math.max(s.slots,real)
 const mine=(k:number)=>k<real
 const can=(i:number,k:number)=>mine(k)?act!.people.includes(i):i!==self
 const step=Math.min(picked.length,size-1),wantsRole=!!act?.options.length||s.names.length>0
 const full=picked.length===size&&(!wantsRole||!!role)
 // Prêt une fois, prêt pour la nuit : changer d'avis ne fait pas attendre les autres. Redemandé à chaque nouvelle si l'envoi s'est perdu.
 useEffect(()=>{if(full&&!p.armed)send('armed',p.scene)},[full,s])
 const tap=(i:number)=>{
  const at=picked.indexOf(i)
  if(at>=0)pick(picked.slice(0,at))
  else if(picked.length<size)pick([...picked,i])
  else pick([...picked.slice(0,-1),i])
 }
 const doubt=p.good?'Qui soupçonnes-tu d’être le Démon ?':'Qui veux-tu faire accuser demain ?'
 const title=mine(step)?act!.title:step===real?doubt:'Et qui d’autre ?'
 const guess=picked[real]
 function submit(){
  if(!act&&!skip)send('suspect',s.turn+':'+picked[0])
  else if(power!.id==='base')send('select',picked.slice(0,real).join(',')+(guess===undefined?'':'|'+guess))
  else send('action',JSON.stringify({id:power!.id,targets:picked.slice(0,real),option:act?.options.length?role:'',skip,guess}))
 }
 return <div className="picker nightPick">
 <div className="choiceHead"><strong>{title.replace(/ \?/g,'\u00a0?')}</strong><small>{mine(step)?'Ce choix compte.':'Simple soupçon, sans effet sur la nuit.'}</small></div>
 <div className="targets">{s.roster.map((q,i)=><button type="button" key={i} aria-pressed={picked.includes(i)} disabled={pending||!picked.includes(i)&&!can(i,step)} onClick={()=>tap(i)}>{picked.includes(i)?(picked.indexOf(i)+1)+' · ':''}{q.name}{!q.alive?' †':''}</button>)}</div>
 {wantsRole&&<select aria-label={act?.options.length?act.title:'Son rôle, d’après toi'} value={role} onChange={e=>name(e.target.value)}><option value="">{act?.options.length?'Choisis le rôle…':'Son rôle, d’après toi…'}</option>{(act?.options.length?act.options:s.names).map(o=><option key={o}>{o}</option>)}</select>}
 <p className="recap" aria-live="polite">{Array.from({length:size},(_,k)=><span key={k}>{mine(k)?'Pouvoir':'Soupçon'} : {picked[k]===undefined?'…':s.roster[picked[k]].name}</span>)}</p>
 {power?.optional&&<button type="button" className="link" disabled={pending} onClick={()=>{pass(!skip);pick([]);name('')}}>{skip?'Finalement, utiliser mon pouvoir':'Garder mon pouvoir pour plus tard'}</button>}
 <button type="button" className={'submit'+(full&&s.go?' lit':'')} disabled={pending||!full||!s.go} onClick={submit}>{!full?'Choisis '+(picked.length<size?(size-picked.length)+' nom'+(size-picked.length>1?'s':''):'un rôle'):s.go?'Valider':'On attend tout le monde · '+s.armed+' / '+s.roster.length}</button>
 </div>
}
