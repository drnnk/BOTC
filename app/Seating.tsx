type Person={name:string,place:number,ready:boolean}
export function Seating({people,name,size,busy,choose}:{people:Person[],name:string,size:number,busy:boolean,choose:(n:number)=>void}){
 const seats=Array.from({length:size},(_,i)=>people.find(p=>p.place===i+1))
 const mine=seats.findIndex(p=>p?.name===name)
 const count=seats.filter(Boolean).length
 const dense=size>10
 const height=Math.max(350,size*36)
 // Approximate equal arc lengths, so the end seats don't bunch together.
 const arc=[0],x=122,y=(height-58)/2
 for(let j=1;j<=360;j++){
 const t=(j-.5)*Math.PI/180
 arc.push(arc[j-1]+Math.hypot(x*Math.cos(t),y*Math.sin(t)))
 }
 return <div className="placement">
 <h3>Autour de la table</h3>
 <p>Choisissez un repère pour la place 1. Touchez votre place dans le sens des aiguilles d’une montre.</p>
 <div className="oval" style={{aspectRatio:'320 / '+height}}>
 <div className="felt"><span>↻</span>
 <strong>{mine<0?'Ta place ?':'Place '+(mine+1)}</strong>
 <small>{count} / {size} placés</small>
 {mine>=0&&<div className="adjacent">À ta gauche<b>{seats[(mine+1)%size]?.name||'Libre'}</b>À ta droite<b>{seats[(mine+size-1)%size]?.name||'Libre'}</b></div>}
 </div>
 {seats.map((p,i)=>{
 const t=arc.findIndex(a=>a>=arc[360]*i/size)*Math.PI/180
 const label=p?(i===mine?'Toi':p.name):'Libre'
 return <button type="button" className={'chair '+(p?'occupied ':'')+(mine===i?'mine':'')} key={i}
 style={{left:50+38*Math.sin(t)+'%',top:50-100*y/height*Math.cos(t)+'%',width:dense?'19%':'22%'}}
 aria-label={'Place '+(i+1)+' · '+label} aria-pressed={i===mine} disabled={busy||!!p} onClick={()=>choose(i+1)}>
 <b>{i+1}{p?.ready?' ✓':''}</b><span>{label}</span></button>
 })}
 </div>
 {mine>=0&&<button className="link" disabled={busy} onClick={()=>choose(0)}>Libérer ma place</button>}
 <div className="rosterPlaces">{seats.map((p,i)=><div key={i} className="seat"><span>{i+1} · {p?.name||'Libre'}{i===mine?' (toi)':''}</span><span>{p?.ready?'Prêt ✓':''}</span></div>)}</div>
 {count<people.length&&<p>À placer · {people.filter(p=>!p.place).map(p=>p.name).join(', ')}</p>}
 <small>Si le placement change, chacun devra confirmer à nouveau.</small>
 </div>
}
