'use client'
import {examples} from '../lib/examples'
import {bookUrl} from './Rulebooks'
import {useRef,useState} from 'react'
import {levelName,levels,impact,available,category,editions,isGood,roles,tasks,powers} from '../lib/script'
export function Coin({i}:{i:number}){
 const e=editions.find(e=>e.ids.includes(i))
 if(e)return <i className="coin symbol" aria-hidden="true">{e.symbols[e.ids.indexOf(i)]}</i>
 return <i className="coin" style={{backgroundImage:'url(/r'+i+'.jpg)'}}/>}

const clean=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
export function RoleGuide({mask,compact=false,hide}:{mask:number,compact?:boolean,hide?:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [query,search]=useState('')
 const ids=available(mask)
 const matches=ids.filter(i=>clean([roles[i],category(i),tasks[i],powers[i].name,powers[i].en,levelName(i)].join(' ')).includes(clean(query)))
 return <><button type="button" className="dark guideButton" aria-haspopup="dialog" onClick={()=>{hide?.();search('');ref.current?.showModal();ref.current?.scrollTo(0,0)}}>{compact?'Rôles':'Rôles possibles'} · {ids.length}</button>
 <dialog className="guide" ref={ref} aria-label="Rôles possibles">
 <div className="guideHead"><div>Rôles possibles · {ids.length}<button type="button" className="link" onClick={()=>ref.current?.close()}>Fermer ×</button></div>
 <input type="search" aria-label="Chercher un rôle ou un pouvoir" placeholder="Nom, pouvoir ou difficulté" autoComplete="off" value={query} onChange={e=>{search(e.target.value);ref.current?.scrollTo(0,0)}}/></div>
 <p>Tous les joueurs voient cette liste. Le tirage reste secret.</p>
 {!matches.length&&<p>Aucun rôle trouvé.</p>}
 {['Villageois','Étranger','Sbire','Démon'].map(group=>{
 const groupIds=matches.filter(i=>category(i)===group)
 return groupIds.length>0&&<article key={group}><div className="orn">{group} · {isGood(groupIds[0])?'Bien':'Mal'}</div>
 {groupIds.map(i=><div key={i} className="bio"><Coin i={i}/><div><strong>{roles[i]}</strong><small>Joueur · {levelName(i)} — Table · {levels[impact[i]-1]}<br/>{editions.find(e=>e.ids.includes(i))?.name||'Trouble Brewing'}</small><Power i={i}/></div></div>)}</article>
 })}
 </dialog></>
}

export function Power({i,privateCard=false}:{i:number,privateCard?:boolean}){
 const r=powers[i]
 if(!r)return null
 return <div className="power">{r.fr}
 {privateCard?<div className="fiction"><strong>Exemple fictif</strong><br/>{examples[roles[i]]}</div>:<details className="fiction"><summary>Exemple fictif</summary>{examples[roles[i]]}</details>}
 {!privateCard&&<details className="original"><summary>Texte original · {r.book} p. {r.page}</summary>
 <div lang="en"><strong>{r.name}</strong><br/>{r.en}</div>
 {r.en.includes('*')&&<small>* Sauf la première nuit.</small>}
 <small>Traduction française non officielle</small><a className="sourcePdf" href={bookUrl(r.book)+"#page="+r.page} target="_blank" rel="noopener noreferrer">Almanach V1 · p. {r.page} ↗</a>
 </details>}</div>
}
