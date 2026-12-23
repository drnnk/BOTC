import {roles,category,distribution,available,isGood,validMask,presetIndex,intermediate,impact,difficulty} from './script'
const rand=(n:number)=>crypto.getRandomValues(new Uint32Array(1))[0]%n
const pick=<T,>(a:T[])=>a[rand(a.length)]
const mix=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=rand(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
const ids=(n:number)=>Array.from({length:n},(_,i)=>i)
function seat(key:string,name:string,bot=false){return {place:0,extra:{} as Extra,key,name,bot,ready:bot,role:-1,shown:-1,alive:true,ghost:true,notes:[] as string[],targets:[] as number[],shot:false,virgin:false,accused:false,nominated:false,hand:false,counted:false,pass:false,rode:0,paged:'',pages:0,hunches:0,hits:0,whisper:-1,armed:'',smiled:0,smiles:[] as number[],path:[] as {t:number,k:'n'|'j',w:number[],d:boolean,e:boolean}[]}}
type P=ReturnType<typeof seat>
// Plaidoirie : une bougie par minute depuis la nomination, huit au plus. Rien ne se déclenche à la fin.
export const PLEA=60000,CANDLES=8
// Discussion : la moitié de la table est prête, une minute pour revenir s'asseoir.
export const GATHER=60000
export const smileys=['🤨','🤥','😱','😂','👏','👻']
export function game(demo=false,mask=0,places=0){return {places,ext:null as ExtraState|null,demo,mask:validMask(mask)?mask:0,foolUsed:false,minionNom:false,demonVote:false,votes:[] as {day:number,target:number,voters:number[]}[],players:[] as P[],phase:'Salon',step:0,turn:0,until:0,news:[] as string[],poison:-1,guard:-1,master:-1,red:-1,executed:-1,dead:-1,block:-1,high:0,nom:-1,cursor:0,next:0,extended:false,masked:false,botNoms:0,botHistory:[] as number[],practice:-1,late:false,paper:false,lab:false,began:0,call:0,smileys:[] as {n:number,i:number,at:number}[],marks:[] as string[]}}
type G=ReturnType<typeof game>
// Nuit masquée : chacun fait un choix, pouvoir ou non. Avec la gazette (paper), chacun lit aussi une page. Rien ne distingue celui qui agit, et le jour attend tout le monde.
const scene=(g:G)=>(['Nuit','Dernier regard'].includes(g.phase)?'Nuit':g.phase)+g.turn
const aboard=(g:G,x:P)=>x.bot||x.rode===g.turn&&(!g.paper||x.paged===scene(g))
// Mêmes gestes, même moment : « Valider » (la nuit) et « Passer au jour » (au réveil) s'allument pour tous en même temps,
// quand chacun est prêt et après une durée minimale. Une réponse rapide ou lente ne dit plus rien.
const armed=(g:G,x:P)=>x.bot||x.armed===scene(g)||x.rode===g.turn&&g.phase==='Nuit'||x.pass&&g.phase==='Réveil'
const together=(g:G)=>g.demo||g.players.every(x=>armed(g,x))&&(g.lab||Date.now()>=(g.began||0)+(g.phase==='Réveil'?6000:10000))
// Une question en plus pour tous dès qu'un rôle de la table peut avoir à nommer un personnage.
const naming=(g:G)=>available(g.mask).some(id=>[34,36,55,64,66].includes(id))
const slots=(g:G)=>available(g.mask).includes(50)?3:2
const settled=(g:G)=>!g.masked||g.players.every(x=>aboard(g,x))
const alive=(g:G)=>g.players.filter(x=>x.alive)
const good=(x:P)=>x.extra?.good??isGood(x.role)
const sb=(x:P)=>category(x.role)==='Adepte'
const healthy=(g:G,x:P)=>x.role!==14&&g.players[g.poison]!==x&&(!g.ext||!impaired(g,x))
const works=(g:G,x:P,r:number)=>!!x&&(x.alive||!!x.extra?.kept)&&power(x)===r&&healthy(g,x)
function phase(g:G,name:string,sec:number,msg:string){
 g.phase=name;g.step++;g.began=Date.now();g.call=0;g.until=name==='Vote'&&!g.demo?Date.now()+1000*sec:0
 if(msg)g.news.push(msg)
 for(const x of g.players)x.pass=false
}
const note=(g:G,x:P,t:string)=>x.notes.unshift('Nuit '+g.turn+' · '+t)
function win(g:G,evil:boolean,why:string){phase(g,'Épilogue',0,why+' Victoire du '+(evil?'Mal':'Bien')+' !')}
function check(g:G){
 if(g.ext)return result(g)
 if(!alive(g).some(x=>x.role===21))win(g,false,'Le Démon est mort.')
 else if(alive(g).length<=2)win(g,true,'Il ne reste que deux survivants.')
 return g.phase==='Épilogue'
}
function deal(g:G){
 if(available(g.mask).some(id=>id>=30))return dealMix(g)
 const a=g.players
 let [t,o,m]=distribution(a.length)
 const wanted=g.demo?(g.practice??-1):-1
 const guided=g.mask===4&&wanted<0
 const min=(guided?[...mix([17,20]),19,18]:mix([17,18,19,20])).slice(0,m)
 if(wanted>=17&&wanted<=20)min[0]=wanted
 if(wanted>=13&&wanted<=16)min[0]=19
 if(min.includes(19)){t-=2;o+=2}
 if(guided&&m===3&&o===4&&rand(2)===0){min[2]=18;t+=2;o-=2}
 const town=mix(available(g.mask).filter(i=>category(i)==='Médium')),outs=mix([13,14,15,16])
 const force=(list:number[],r:number)=>{const j=list.indexOf(r);if(j>=0)[list[0],list[j]]=[list[j],list[0]]}
 if(guided){
 const priority=[pick([0,2,3]),pick([4,5]),pick([7,10,11]),pick([6,8]),pick([9,12])]
 town.sort((l,r)=>{const rank=(id:number)=>priority.includes(id)?priority.indexOf(id):5;return rank(l)-rank(r)})
 outs.sort((l,r)=>Number(l===14)-Number(r===14))
 }
 force(town,wanted);force(outs,wanted)
 if(t===1&&town[0]===0)town.reverse()
 const deck=mix([...town.slice(0,t),...outs.slice(0,o),...min,21])
 force(deck,wanted)
 a.forEach((x,i)=>{x.role=deck[i];x.shown=x.role===14?town[t]:x.role})
 g.red=a.indexOf(pick(a.filter(good)))
 if(a.length>=7){
 const imp=a.find(x=>x.role===21)!,ms=a.filter(sb)
 for(const x of ms)x.notes.push('Démon : '+imp.name+'. Autres Adeptes : '+(ms.filter(y=>y!==x).map(y=>y.name).join(', ')||'aucun')+'.')
 imp.notes.push('Adeptes : '+ms.map(y=>y.name).join(', ')+'. Rôles absents de la partie : '+mix(available(g.mask).filter(isGood).filter(i=>!deck.includes(i)&&!a.some(z=>z.shown===i))).slice(0,3).map(i=>roles[i]).join(', ')+'.')
 }
 night(g)
}
function night(g:G){
 g.turn++;g.marks=[];g.late=false;g.poison=g.guard=g.master=g.dead=g.block=g.nom=-1;g.high=g.botNoms=0;g.extended=false
 for(const x of g.players){x.targets=[];x.nominated=x.accused=x.counted=x.hand=false}
 if(g.ext)startMix(g)
 phase(g,'Nuit',g.turn===1?90:60,'Nuit '+g.turn+'. Le cercle se referme. Esprits du Mystique, êtes-vous là ? Consultez votre carte en privé.')
}
function need(g:G,p:P){
 if(g.ext)return 0
 if(g.phase==='Dernier regard')return g.players[g.dead]===p?1:0
 if(g.phase!=='Nuit'||!p.alive)return 0
 const late=p.shown===5?2:p.shown===13||p.shown===26?1:0
 if(g.turn===1||g.late)return late||(g.turn===1&&p.shown===17?1:0)
 // Nuit masquée : ceux qui agissent en fin de nuit choisissent dès le début, avec tout le monde. Le Dernier Témoin choisit au cas où il meurt.
 return [7,17,21].includes(p.shown)||g.masked&&p.shown===8?1:g.masked?late:0
}
function choices(g:G,p:P){
 if(need(g,p)<=p.targets.length)return []
 return ids(g.players.length).filter(i=>!p.targets.includes(i)&&(![7,13,26].includes(p.shown)||g.players[i]!==p))
}
function survives(g:G,x:P,execution=false){
 if(g.ext&&(works(g,x,30)||execution&&g.ext.law===g.players.indexOf(x)&&g.players.some(p=>works(g,p,44))||g.phase==='Nuit'&&g.ext.inn.includes(g.players.indexOf(x))&&g.players.some(p=>works(g,p,35))))return true
 const live=alive(g)
 const lady=live.findIndex(p=>works(g,p,23))
 if(lady>=0){
 const neighbors=[live[(lady+1)%live.length],live[(lady+live.length-1)%live.length]]
 if(neighbors.includes(x)&&neighbors.every(good))return true
 }
 if(execution&&good(x)&&live.some(p=>works(g,p,24))&&rand(3)===0)return true
 if(works(g,x,22)&&!(g.ext?x.extra.used:g.foolUsed)){if(g.ext)x.extra.used=true;else g.foolUsed=true;return true}
 return false
}
function kill(g:G,x:P,self=false){
 if(g.ext){dieMix(g,x,self);return}
 if(!x.alive)return
 const n=alive(g).length
 x.alive=false
 if(x.role===17)g.poison=-1
 if(x.role===21){
 const heir=(n>=5&&g.players.find(y=>works(g,y,20)))||(self&&pick(alive(g).filter(sb)))
 if(heir){if(heir.role===17)g.poison=-1;heir.role=heir.shown=21;note(g,heir,'Tu deviens le Masque cornu.')}
 }
}
function resolveNight(g:G){
 const a=g.players
 const poison=a.find(x=>x.role===17&&x.alive)
 if(poison){g.poison=poison.targets[0];note(g,poison,'Cible : '+a[g.poison].name)}
 for(const q of a)if(q.alive&&[7,21].includes(q.shown)&&g.turn>1)note(g,q,'Cible : '+a[q.targets[0]].name)
 const monk=a.find(x=>works(g,x,7))
 if(monk&&g.turn>1)g.guard=monk.targets[0]
 const imp=a.find(x=>works(g,x,21))
 if(imp&&g.turn>1){
 let v=a[imp.targets[0]]
 const immune=(x:P)=>a[g.guard]===x||works(g,x,11)
 if(v.alive&&!immune(v)){
 if(works(g,v,12)&&rand(3)!==0)v=pick(a.filter(x=>x!==v&&x!==imp))||v
 if(v.alive&&!immune(v)&&!survives(g,v)){
 g.dead=a.indexOf(v);kill(g,v,v===imp)
 if(check(g))return
 if(v.shown===8&&!v.targets.length){phase(g,'Dernier regard',30,'');for(const q of a)q.pass=q!==v;return}
 }
 }
 }
 lateNight(g)
}
function lateNight(g:G){
 if(g.turn===1){clues(g);return}
 g.late=true
 if(g.masked&&g.phase==='Nuit'&&g.players.every(x=>!choices(g,x).length)){clues(g);return}
 phase(g,'Nuit',45,'')
 for(const x of g.players)x.pass=!choices(g,x).length
 if(g.players.every(x=>x.pass))clues(g)
}
function clues(g:G){
 const a=g.players,live=alive(g)
 const masked=(x:P)=>healthy(g,x)&&[15,18].includes(x.role)&&rand(4)===0
 const evil=(x:P)=>masked(x)?good(x):!good(x)
 const perceived=(x:P)=>masked(x)?(x.role===15?17+rand(5):rand(17)):x.role
 const poolRoles=available(g.mask)
 const order=[8,0,1,2,3,4,5,6,25,26,27,28,29,13,18]
 for(const x of [...a].sort((b,c)=>order.indexOf(b.shown)-order.indexOf(c.shown))){
 const r=x.shown,ok=healthy(g,x),i=a.indexOf(x),tell=(s:string)=>note(g,x,s)
 if(!x.alive){
 if(i===g.dead&&r===8){const y=a[x.targets[0]];tell(y.name+' : '+roles[ok?perceived(y):pick(poolRoles)])}
 continue
 }
 if(g.turn===1&&r<3){
 const pool=a.filter(y=>y!==x&&category(y.role)===['Médium','Profane','Adepte'][r])
 const disguise=a.find(y=>y!==x&&y.role===(r===2?15:18)&&masked(y))
 if(r===1&&!pool.length&&!disguise&&ok)tell('Aucun Profane en jeu.')
 else{
 const y=ok?(disguise||pick(pool)):pick(a.filter(z=>z!==x))
 const z=pick(a.filter(b=>b!==y&&b!==x))
 const role=ok&&y!==disguise?y.role:[rand(13),13+rand(4),17+rand(4)][r]
 g.marks.push(roles[r]+' · indice : '+y.name+' · alternative : '+z.name)
 tell(mix([y.name,z.name]).join(' ou ')+' : l’un des deux est '+roles[role]+'.')
 }
 }
 if(g.turn===1&&r===3){const e=a.map(evil);tell('Paires maléfiques voisines : '+(ok?e.filter((v,j)=>v&&e[(j+1)%e.length]).length:rand(3)))}
 if(r===4){const j=live.indexOf(x);tell('Voisins vivants maléfiques : '+(ok?[live[(j+1)%live.length],live[(j+live.length-1)%live.length]].filter(evil).length:rand(3)))}
 if(r===5){
 const yes=x.targets.some(j=>a[j].role===21||j===g.red||a[j].role===15&&masked(a[j]))
 tell(x.targets.map(j=>a[j].name).join(' et ')+' · Démon ? '+((ok?yes:rand(2))?'Oui':'Non'))
 }
 if(r===6&&g.executed>=0)tell('Mort par exécution : '+roles[ok?perceived(a[g.executed]):pick(poolRoles)])
 if(r===25&&g.turn===1){
 const d=a.findIndex(p=>p.role===21)
 const gaps=a.map((p,j)=>sb(p)?Math.min(Math.abs(j-d),a.length-Math.abs(j-d)):Infinity)
 tell('Distance entre le Démon et l’Adepte le plus proche · '+(ok?Math.min(...gaps):1+rand(Math.floor(a.length/2))))
 }
 if(r===26){
 const y=a[x.targets[0]],known=ok?perceived(y):pick(poolRoles)
 const other=pick(poolRoles.filter(id=>isGood(id)!==isGood(known)))
 tell(y.name+' · '+mix([roles[known],roles[other]]).join(' ou '))
 }
 if(g.turn>1&&r===27){const dead=a.filter(p=>!p.alive);tell('Morts du Mal · '+(ok?dead.filter(evil).length:rand(dead.length+1)))}
 if(g.turn>1&&(r===28||r===29)){
 const answer=r===28?g.minionNom:g.demonVote
 tell((r===28?'Un Adepte a nommé quelqu’un ? ':'Un Démon a voté ? ')+((ok?answer:rand(2))?'Oui':'Non'))
 }
 if(r===13){g.master=x.targets[0];tell('Maître : '+a[g.master].name)}
 if(r===18){
 const shown=ok?a.map(y=>y.role):mix(a.map(y=>y.role))
 tell('Registre · '+a.map((y,j)=>y.name+' : '+roles[shown[j]]+(y.alive?'':' †')+(ok?[g.red===j&&a.some(z=>z.shown===5)?'leurre':'',g.poison===j?'poison':'',g.guard===j?'protégé':'',g.master===j?'maître':'',y.role===14?'croit être '+roles[y.shown]:'',y.shot&&y.shown===10?'tir utilisé':'',y.virgin?'Diadème scellé activée':''].filter(Boolean).map(s=>' ('+s+')').join(''):'')).join(' · ')+(ok&&g.marks.length?' · '+g.marks.join(' · '):''))
 }
 }
 g.minionNom=g.demonVote=false;g.executed=-1
 phase(g,'Réveil',0,'La séance touche à sa fin. Lisez vos messages en privé, puis confirmez.')
}
// Aucune phrase n'accorde un prénom : on ne sait pas qui est une femme ou un homme, et on n'a pas à le demander.
const list=(names:string[])=>names.length>1?names.slice(0,-1).join(', ')+' et '+names.at(-1):names.join('')
const nightNews=(names:string[])=>names.length?'La nuit a emporté '+list(names)+'.':'La nuit n’a emporté personne.'
function day(g:G){
 if(g.ext){phase(g,'Discussion',0,'Phase jour. Jour '+g.turn+'. '+morning(g));return}
 phase(g,'Discussion',0,'Phase jour. Jour '+g.turn+'. '+nightNews(g.dead<0?[]:[g.players[g.dead].name])+' Vous pouvez parler.')
}
// Bruits de couloir : avant les nominations, chacun désigne en secret son Démon. On n'en dit rien, sauf si un nom sort vraiment du lot.
function rumor(g:G){
 const tally=g.players.map(()=>0)
 for(const x of g.players){if(x.bot)x.whisper=pick(ids(g.players.length).filter(j=>g.players[j]!==x&&g.players[j].alive));if(x.whisper>=0){tally[x.whisper]++;trace(g,x,'j',[x.whisper])}x.whisper=-1}
 const [first,second]=[...tally].sort((m,n)=>n-m)
 return first-second>=2?' Les bruits de couloir disent que '+g.players[tally.indexOf(first)].name+' est louche.':''
}
function noms(g:G,opening=false){phase(g,'Nominations',g.demo?20:55,(opening&&g.masked?'Tout le monde revient à sa place. ':'')+'Les nominations sont ouvertes.'+(opening&&g.masked?rumor(g):''))}
function finishDay(g:G,v?:P){
 if(g.ext)return endMix(g,v)
 if(v){
 const saved=v.alive&&survives(g,v,true)
 if(saved)g.news.push('On exécute '+v.name+', sans effet.')
 else g.news.push('On exécute '+v.name+(v.alive?'.':', déjà parmi les morts.'))
 if(works(g,v,16)){kill(g,v);win(g,true,'Le Maître des deux clefs est mort par exécution.');return}
 if(v.alive&&!saved){g.executed=g.players.indexOf(v);kill(g,v)}
 if(check(g))return
 }else{
 g.news.push('Aucune exécution.')
 if(alive(g).length===3&&alive(g).some(x=>works(g,x,12))){win(g,false,'Le Régent du cercle sauve le cercle.');return}
 }
 night(g)
}
function botTargets(g:G){
 const speakers=alive(g).filter(p=>p.bot&&!p.nominated)
 return alive(g).filter(p=>!p.accused&&speakers.some(b=>b!==p))
}
function botAccuse(g:G){
 const history=g.botHistory??=[]
 const options=botTargets(g)
 if(!options.length)return false
 // A first demonstration between bots, then least recently targeted first.
 const pool=!history.length&&options.some(p=>p.bot)?options.filter(p=>p.bot):options
 const rank=(p:P)=>history.indexOf(g.players.indexOf(p))
 const oldest=Math.min(...pool.map(rank))
 const target=pick(pool.filter(p=>rank(p)===oldest))
 const speaker=pick(alive(g).filter(p=>p.bot&&!p.nominated&&p!==target))
 const id=g.players.indexOf(target)
 g.botHistory=[...history.filter(i=>i!==id),id]
 g.botNoms++
 nominate(g,speaker,target)
 return true
}
function nominate(g:G,x:P,y:P){
 if(sb(x))g.minionNom=true
 if(g.ext&&g.ext.curse===g.players.indexOf(x)&&alive(g).length>3&&alive(g).some(z=>works(g,z,65))&&!survives(g,x)){kill(g,x);g.news.push(x.name+' meurt en nommant.');if(check(g))return}
 x.nominated=y.accused=true;g.nom=g.players.indexOf(y)
 const msg=x.name+' nomme '+y.name+'.'
 if(y.shown===9&&!y.virgin){
 y.virgin=true
 if(works(g,y,9)&&(category(x.role)==='Médium'||works(g,x,18)&&rand(2))){g.news.push(msg);finishDay(g,x);return}
 }
 phase(g,'Défense',g.demo?8:25,msg+' La défense a la parole.')
}
function vote(g:G){
 g.cursor=0;g.next=g.demo?0:Date.now()+7000
 for(const x of g.players){x.counted=false;x.hand=x.bot&&(x.alive||x.ghost)&&rand(2)===1}
 phase(g,'Vote', 7+(g.players.length-1)*3,'Vote sur '+g.players[g.nom].name+(g.demo?'. À toi de choisir, sans limite de temps.':'. Levez la main avant votre tour.'))
}
function syncButler(g:G){
 const b=g.players.find(x=>works(g,x,13))
 if(b&&b.hand&&!b.counted&&!g.players[g.master]?.hand)b.hand=b.pass=false
}
function count(g:G){
 syncButler(g)
 const a=g.players
 while(g.cursor<a.length&&(g.demo||Date.now()>=g.next)){
 const x=a[(g.nom+1+g.cursor)%a.length]
 if(works(g,x,13)&&!a[g.master]?.hand)x.hand=false
 if(x.hand&&demon(x))g.demonVote=true
 if(x.hand&&!x.alive)x.ghost=false
 x.counted=true;g.cursor++;if(!g.demo)g.next+=3000
 }
 if(g.cursor<a.length)return
 const yes=a.filter(x=>x.hand),n=yes.length
 ;(g.votes??=[]).push({day:g.turn,target:g.nom,voters:yes.map(y=>a.indexOf(y))})
 if(n>=Math.ceil(alive(g).length/2)){
 if(n>g.high){g.high=n;g.block=g.nom}else if(n===g.high)g.block=-1
 }
 g.news.push(a[g.nom].name+' : '+n+' voix'+(n?' ('+yes.map(y=>y.name).join(', ')+')':'')+'.')
 noms(g)
}
function tick(g:G){
 const a=g.players,all=a.every(x=>x.bot||x.pass)
 if(g.masked&&!g.demo&&g.phase==='Discussion')g.call=a.filter(x=>x.pass).length*2>=a.length?g.call||Date.now():0
 const late=!!g.call&&Date.now()>=g.call+GATHER
 switch(g.phase){
 case 'Salon':if(a.length>=5&&a.every(x=>x.ready)){
 if(g.places){
 if(a.length!==g.places||a.some(p=>!p.place)||new Set(a.map(p=>p.place)).size!==a.length)break
 a.sort((p,q)=>p.place-q.place)
 }
 deal(g)
 }break
 case 'Nuit':case 'Dernier regard':
 if(g.ext){advanceMix(g);break}
 for(const x of a)if(x.bot)while(choices(g,x).length)x.targets.push(pick(choices(g,x)))
 if(settled(g)&&a.every(x=>!choices(g,x).length)){
 if(g.phase==='Dernier regard')lateNight(g)
 else if(g.late)clues(g)
 else resolveNight(g)
 }
 break
 case 'Réveil':if(all)day(g);break
 case 'Discussion':if(g.ext)autoDay(g);if(g.phase==='Discussion'&&(all||late)&&!g.players.some(p=>p.extra?.publicChoice))noms(g,true);break
 case 'Nominations':
 if(g.ext&&a.some(p=>p.extra.publicChoice)){autoDay(g);if(a.some(p=>p.extra.publicChoice)||g.phase!=='Nominations')break}
 if(all){
 if(g.demo&&g.botNoms===0&&botAccuse(g))return
 finishDay(g,a[g.block])
 }
 break
 case 'Défense':if(g.ext&&a.some(p=>p.extra.publicChoice)){autoDay(g);if(a.some(p=>p.extra.publicChoice)||g.phase!=='Défense')break}if(all)vote(g);break
 case 'Vote':if(!g.demo)count(g)
 }
}
// Chaque soupçon, gardé avec la vérité du moment : le Démon peut changer de main ensuite. Sert au bilan de fin.
function trace(g:G,x:P,k:'n'|'j',w:number[]){
 const seen=w.map(j=>g.players[j])
 if(x.bot||!w.length||seen.some(p=>!p||p===x)||x.path?.some(s=>s.t===g.turn&&s.k===k))return
 (x.path??=[]).push({t:g.turn,k,w,d:seen.some(demon),e:seen.some(p=>!good(p))})
}
// Le soupçon de la nuit ne change rien à la partie : il sert au palmarès de fin.
function hunch(g:G,x:P,q?:P){if(q&&q!==x&&good(x)){x.hunches=(x.hunches||0)+1;if(demon(q))x.hits=(x.hits||0)+1}}
export function run(g:G,key:string,op:string,value:string,step:number){
 const a=g.players
 for(const q of a)q.extra??={}
 let x=a.find(y=>y.key===key)
 if(!x&&op==='join'){
 const name=value.trim()
 if(g.phase!=='Salon'||a.length>=15||g.demo&&a.length)throw Error('Table complète ou partie commencée.')
 if(!/^[\p{L}\p{N} .’_-]{1,12}$/u.test(name)||a.some(y=>y.name.toLowerCase()===name.toLowerCase()))throw Error('Prénom invalide ou déjà pris.')
 x=seat(key,name);a.push(x)
 if(g.places){g.places=Math.max(g.places,a.length);for(const q of a)q.ready=false}
 if(g.demo)for(const n of ['Iris','Basile','Lou','Sacha','Éloi','Maud'])a.push(seat(crypto.randomUUID(),n,true))
 }
 if(!x)throw Error('Place introuvable. Rejoins à nouveau la table.')
 if(op==='leave'&&g.phase==='Salon'){g.players=a.filter(y=>y.key!==key)
 if(g.places)for(const q of g.players)q.ready=false
 return {left:true}}
 if(!g.marks)g.marks=[]
 if(g.phase==='Vote')tick(g)
 const i=Number(value),y=a[i]
 // Ces deux gestes ne dépendent pas des actions des autres : ils passent même si la nuit a avancé entre-temps.
 if(g.masked&&op==='suspect'&&scene(g)===`Nuit${g.turn}`){
 const [turn,...picks]=value.split(':').map(Number),seen=picks.map(j=>a[j]),q=seen.find(p=>p&&demon(p))||seen[0]
 if(turn!==g.turn||!seen.length||seen.some(p=>!p||p===x))throw Error('Choix invalide.')
 if(x.rode!==g.turn&&!choices(g,x).length&&!(g.ext&&actions(g,x).length)){
 x.rode=g.turn
 hunch(g,x,q);trace(g,x,'n',picks)
 }
 }
 if(g.masked&&op==='armed'&&value===scene(g))x.armed=value
 // Un smiley part sans nom et en retard : rien ne le relie au téléphone qu'on vient de toucher.
 if(op==='smiley'){
 const t=Date.now()
 if(!g.masked||['Salon','Épilogue'].includes(g.phase)||!Number.isInteger(i)||i<0||i>=smileys.length)return view(g,x)
 if(t-(x.smiled||0)<4500)return view(g,x,'Un smiley toutes les cinq secondes.')
 x.smiled=t;x.smiles=smileys.map((_,k)=>(x!.smiles?.[k]||0)+(k===i?1:0))
 g.smileys=[...(g.smileys||[]).filter(e=>e.at>t-6000),{n:(g.smileys?.at(-1)?.n||0)+1,i,at:t+2000+rand(3000)}]
 }
 if(g.paper&&op==='page'&&!['Salon','Épilogue'].includes(g.phase)&&x.pages<999){x.pages=(x.pages||0)+1;if(value===scene(g))x.paged=value}
 if(step===g.step){
 if(g.ext&&op==='action')executeMix(g,x,value)
 if(g.phase==='Salon'&&g.places){
 if(op==='capacity'&&x===a[0]){
 if(!Number.isInteger(i)||i<Math.max(5,a.length)||i>15)throw Error('Effectif invalide.')
 if(i!==g.places){
 g.places=i
 for(const q of a){if(q.place>i)q.place=0;q.ready=false}
 }
 }
 if(op==='place'){
 if(!Number.isInteger(i)||String(i)!==value||i<0||i>g.places)throw Error('Place invalide.')
 if(i&&a.some(q=>q!==x&&q.place===i))throw Error('Cette place vient d’être prise.')
 if(x.place!==i){
 x.place=i
 for(const q of a)q.ready=false
 }
 }
 if(op==='ready'&&(a.length!==g.places||a.some(p=>!p.place)||value!==layout(g)))throw Error('Vérifie les places avant de confirmer.')
 }
 if(op==='ready'&&g.phase==='Salon')x.ready=!x.ready
 if(op==='extensions'&&g.phase==='Salon'&&a[0]===x&&String(i)===value&&validMask(i)&&g.mask!==i){
 g.mask=i
 if(!available(i).includes(g.practice))g.practice=-1
 for(const player of a)player.ready=player.bot
 }
 if(op==='practice'&&g.phase==='Salon'&&g.demo&&Number.isInteger(i)&&(i===-1||available(g.mask).includes(i)))g.practice=i
 if(op==='select'){
 const [picked,guess]=value.split('|'),targets=picked.split(',').map(Number)
 const eligible=choices(g,x)
 if(!value||!eligible.length||targets.length!==need(g,x)||new Set(targets).size!==targets.length||targets.some(t=>!eligible.includes(t)))throw Error('Sélection invalide. Vérifie les cibles.')
 x.targets=targets;x.pass=true;x.rode=g.turn
 if(g.masked&&guess)trace(g,x,'n',guess.split(':').map(Number))
 }
 if(op==='skip'&&g.demo&&g.phase==='Nominations'&&!x.bot){g.botNoms=1;x.pass=true}
 if(op==='pass'&&['Réveil','Discussion','Nominations','Défense'].includes(g.phase))x.pass=value==='yes'

 if(op==='whisper'&&g.masked&&g.phase==='Discussion'){if(!y||y===x)throw Error('Choix invalide.');x.whisper=i;x.pass=true}
 if(op==='nom'&&g.phase==='Nominations'&&x.alive&&!x.nominated&&y&&!y.accused)nominate(g,x,y)
 if(op==='shot'&&!g.ext?.delayed&&['Discussion','Nominations','Défense','Vote'].includes(g.phase)&&x.alive&&y&&!x.shot){
 const hit=works(g,x,10)&&y.alive&&(demon(y)||works(g,y,15)&&rand(4)===0)
 x.shot=true;g.news.push(x.name+' annonce un tir de Briseur de sceaux sur '+y.name+'. '+(hit?y.name+' meurt.':'Aucun effet.'))
 if(hit){kill(g,y);check(g)};for(const player of a)player.pass=false
 }
 if(op==='ballot'&&g.demo&&g.phase==='Vote'&&!x.bot&&(value==='yes'||value==='no')){
 if(!x.counted){
 if(value==='yes'&&!x.alive&&!x.ghost)return view(g,x,'Tu as déjà utilisé ta dernière voix.')
 if(value==='yes'&&works(g,x,13)&&!a[g.master]?.hand)return view(g,x,'Ton maître ne vote pas. Tu dois t’abstenir.')
 x.hand=value==='yes'
 }
 count(g)
 }
 if(op==='hand'&&!g.demo&&g.phase==='Vote'&&!x.counted&&(x.alive||x.ghost)){
 if(!x.hand&&works(g,x,13)&&!a[g.master]?.hand)return view(g,x,'Ton maître doit d’abord lever la main.')
 x.hand=!x.hand;x.pass=false;syncButler(g)
 }
 if(op==='abstain'&&!g.demo&&g.phase==='Vote'&&!x.counted&&(x.alive||x.ghost)){x.hand=false;x.pass=true;syncButler(g)}
 }
 tick(g)
 // Resolve any automatic night steps in the same response, stopping for real choices.
 if(g.ext&&g.phase==='Nuit')advanceMix(g)
 for(let k=0;!g.ext&&k<4&&['Nuit','Dernier regard'].includes(g.phase);k++){
 if(a.some(z=>!z.bot&&choices(g,z).length))break
 const prev=g.step;tick(g);if(prev===g.step)break
 }
 return view(g,x)
}
function layout(g:G){return JSON.stringify(g.players.map(p=>[p.name,p.place]))}
function view(g:G,x:P,notice=''){
 const a=g.players
 const end=g.phase==='Épilogue',v=g.phase==='Vote',nighttime=['Nuit','Dernier regard'].includes(g.phase)
 const visible=(p:P)=>nighttime&&g.ext?g.ext.before[a.indexOf(p)]:p.alive||nighttime&&a[g.dead]===p
 return {call:g.call?Math.max(0,g.call+GATHER-Date.now()):-1,plea:['Défense','Discussion'].includes(g.phase)&&!g.demo?Math.max(0,Date.now()-(g.began||Date.now())):-1,go:!!g.masked&&together(g),armed:a.filter(q=>armed(g,q)).length,slots:slots(g),names:g.masked&&nighttime&&naming(g)?roleNames(g):[],smileys:(g.smileys||[]).filter(e=>e.at>Date.now()-3000).map(e=>({n:e.n,i:e.i,wait:e.at-Date.now()})),places:g.places||0,layout:g.places&&g.phase==='Salon'?layout(g):'',actions:g.ext?actions(g,x):[],host:a[0]===x,morning:g.ext&&g.phase==='Discussion'?morning(g):g.phase==='Discussion'?nightNews(g.dead>=0?[a[g.dead].name]:[]):'',mask:g.mask??0,votes:g.votes??[],botNom:g.demo&&g.botNoms===0&&botTargets(g).length>0,readyCount:a.filter(p=>p.pass||p.bot).length,notice,practice:g.practice??-1,needed:need(g,x),waiting:g.ext?!g.masked&&nighttime&&g.ext.queue.indexOf(a.indexOf(x))>0:!g.masked&&nighttime&&!g.late&&g.turn>1&&g.phase==='Nuit'&&x.alive&&[5,13,26].includes(x.shown),phase:nighttime?'Nuit':g.phase,turn:g.turn,news:g.news,step:g.step,remaining:g.until-Date.now(),demo:g.demo,masked:!!g.masked,paper:!!g.paper,aboard:nighttime&&g.masked?a.filter(q=>aboard(g,q)).length:0,
 roster:a.map(q=>({hits:end?q.hits||0:0,hunches:end?q.hunches||0:0,pages:end?q.pages||0:0,smiles:end?q.smiles||[]:[],path:end?q.path||[]:[],good:end&&good(q),place:q.place||0,name:q.name,role:end?q.role:-1,alive:visible(q),ready:q.ready,ghost:q.ghost,accused:q.accused,hand:v&&q.hand,abstained:v&&!g.demo&&q.pass,counted:v&&q.counted})),
 me:{name:x.name,undead:!!x.extra?.hidden,role:end?x.role:x.shown,good:x.extra?.good??isGood(x.shown),alive:visible(x),notes:x.notes,ready:x.ready,pass:x.pass,hand:x.hand,ghost:x.ghost,counted:x.counted,nominated:x.nominated,shot:x.shot,rode:x.rode===g.turn,armed:armed(g,x),paged:x.paged===scene(g),pages:x.pages||0,scene:scene(g),targets:nighttime?(planned(g,x)?.targets||x.targets).map(j=>a[j].name):[]},
 choices:choices(g,x),total:a.filter(visible).length,block:a[g.block]?.name||'',high:g.high,extended:g.extended,
 next:v?a[(g.nom+1+g.cursor)%a.length].name:'',delay:v?g.next-Date.now():0,nom:a[g.nom]?.name||''}
}

type Extra={good?:boolean,ability?:number,used?:boolean,last?:number,drunk?:number,permanent?:boolean,kept?:boolean,hidden?:boolean,charged?:boolean,previous?:number[],child?:number,twin?:number,publicChoice?:number,acted?:number,guesses?:number,guessCount?:number,claim?:number,seen?:number,notice?:number,insane?:number,source?:number,curse?:number,fresh?:number}
type ExtraState={before:boolean[],queue:number[],law:number,curse:number,inn:number[],poison:number,ban:number,goon:boolean,fang:boolean,dayDeath:boolean,outDeath:boolean,final:number,barber:boolean,gossip:boolean,moon:number[],woke:number[],wrong:number[],nightDead:number[],saved:number[],delayed:boolean,ended?:boolean,plan?:Record<number,Plan>,open?:boolean}
type Plan={id:string,targets:number[],option:string,skip:boolean}
const demon=(p:P)=>category(p.role)==='Démon'
const townie=(p:P)=>category(p.role)==='Médium'
const outsider=(p:P)=>category(p.role)==='Profane'
const power=(p:P)=>p.extra?.ability??p.role
const shownPower=(p:P)=>p.extra?.ability??p.shown
const lives=(p:P)=>p.alive||!!p.extra.hidden
function neighbors(g:G,p:P){
 const a=g.players,i=a.indexOf(p)
 return [-1,1].map(d=>ids(a.length-1).map(j=>a[(i+(j+1)*d+a.length)%a.length]).find(townie)).filter((q):q is P=>!!q)
}
function impaired(g:G,p:P){
 const a=g.players,e=g.ext!,i=a.indexOf(p)
 // Le Créancier ne s'endort pas avec son propre poison : s'il se vise, il en meurt à son choix suivant.
 const base=(q:P)=>q.extra.permanent||(q.extra.drunk??0)>=g.turn||a[g.poison]===q||a[e.poison]===q&&q.role!==48
 return !!(base(p)||a.some(q=>q!==p&&lives(q)&&!base(q)&&(q.extra.ability===p.role||q.role===71&&neighbors(g,q).includes(p)||q.role===68&&a.some(z=>z.extra.kept&&z.extra.source===i))))
}
function dealMix(g:G){
 const a=g.players,pool=available(g.mask),wanted=g.demo?g.practice:-1
 const list=(c:string)=>mix(pool.filter(id=>category(id)===c)).sort((l,r)=>Number(r===wanted)-Number(l===wanted))
 let [t,o,m]=distribution(a.length)
 const level=presetIndex(g.mask),guided=level>=1&&wanted<0
 const demons=list('Démon'),minionPool=list('Adepte')
 if(guided&&a.length<7){
 // Keep three cerclers in the smallest groups and avoid losing the game in one attack.
 const safe=demons.filter(id=>![50,51,69].includes(id))
 if(safe.length)demons.unshift(safe[0])
 minionPool.sort((l,r)=>Number([19,45,46].includes(l))-Number([19,45,46].includes(r)))
 }
 const d=demons[0],ms=minionPool.slice(0,m)
 const outs=list('Profane'),town=list('Médium')
 if(category(wanted)==='Profane'&&o===0&&!ms.includes(19)&&!ms.includes(45)&&d!==69)ms[0]=19
 const delta=(ms.includes(19)?2:0)+(d===69?1:d===68?-1:0)
 const change=ms.includes(45)?(o+delta<=0||category(wanted)==='Profane'&&o+delta===1?1:-1):0
 o=Math.min(t+o-1,Math.max(category(wanted)==='Profane'?1:0,o+delta+change))
 t=a.length-m-o-1
 if(guided){
 const priority:number[]=[]
 const prefer=(eligible:(id:number)=>boolean)=>{
 const candidate=town.find(id=>eligible(id)&&!priority.includes(id))
 if(candidate!==undefined&&priority.length<t)priority.push(candidate)
 }
 prefer(id=>[0,2,3,4,5,25,26].includes(id))
 if(level===1){
 if(!ms.some(id=>intermediate.includes(id))&&!priority.some(id=>intermediate.includes(id)))prefer(id=>intermediate.includes(id))
 prefer(id=>[7,10,11,22,23].includes(id))
 }else{
 const present=[d,...ms,...outs.slice(0,o)]
 const challenge=(id:number)=>Math.max(difficulty[id],impact[id])===level+1
 if(!present.some(challenge))prefer(challenge)
 prefer(id=>[7,11,22,23,32,35,39].includes(id))
 }
 town.splice(0,town.length,...priority,...town.filter(id=>!priority.includes(id)))
 }
 const deck=mix([...town.slice(0,t),...outs.slice(0,o),...ms,d]).sort((l,r)=>Number(r===wanted)-Number(l===wanted))
 a.forEach((p,i)=>{p.extra={};p.role=deck[i];p.shown=p.role===14?town[t]:p.role===41?d:p.role})
 g.ext={before:[],queue:[],law:-1,curse:-1,inn:[],poison:-1,ban:-1,goon:false,fang:false,dayDeath:false,outDeath:false,final:0,barber:false,gossip:false,moon:[],woke:[],wrong:[],nightDead:[],saved:[],delayed:false}
 g.red=a.indexOf(pick(a.filter(good)))
 const boss=a.find(demon)!,helpers=a.filter(sb),lun=a.find(p=>p.role===41)
 const bluffs=()=>mix(pool.filter(id=>isGood(id)&&!a.some(p=>p.role===id||p.shown===id))).slice(0,3).map(i=>roles[i]).join(', ')
 if(a.length>=7){
 for(const p of helpers)p.notes.push('Démon · '+boss.name+'. Autres Adeptes · '+(helpers.filter(q=>q!==p).map(q=>q.name).join(', ')||'aucun'))
 boss.notes.push('Adeptes · '+helpers.map(q=>q.name).join(', ')+'. Rôles absents de la partie · '+bluffs())
 if(lun)lun.notes.push('Adeptes · '+mix(a.filter(q=>q!==lun)).slice(0,m).map(q=>q.name).join(', ')+'. Rôles absents de la partie · '+bluffs())
 }
 if(lun)boss.notes.push('Faux revenant · '+lun.name)
 night(g)
}
function result(g:G){
 const a=g.players,e=g.ext!
 if(g.phase==='Épilogue')return true
 if(e.final)return false
 // Démon mort mais doubles vivants : le Bien attend, et le Mal peut encore gagner à deux survivants.
 if(!a.some(p=>demon(p)&&lives(p))&&!a.some(p=>works(g,p,67)&&a[p.extra.twin??-1]?.alive))win(g,false,'Le Démon est mort.')
 else if(a.filter(lives).length<=2)win(g,true,'Il ne reste que deux survivants.')
 return g.phase==='Épilogue'
}
function transform(g:G,p:P,id:number,team=good(p)){
 p.role=id;p.shown=id===14?pick(available(g.mask).filter(i=>category(i)==='Médium')):id
 p.extra={good:team,fresh:g.turn};p.shot=p.virgin=false
 note(g,p,'Nouveau rôle · '+roles[p.shown]+' · '+(team?'Bien':'Mal'))
}
function dieMix(g:G,p:P,self=false,force=false){
 if(!lives(p))return
 const a=g.players,e=g.ext!,i=a.indexOf(p),n=a.filter(lives).length,active=healthy(g,p),r=power(p)
 const atNight=g.phase==='Nuit'
 if(r===49&&!p.extra.hidden&&active&&!force){p.extra.hidden=true;note(g,p,'Le cercle te croit parmi les morts, mais tu es toujours en jeu. Continue à frapper la nuit.')}
 else p.extra.hidden=false
 if(atNight){
  e.nightDead.push(i)
  // Quelle que soit la cause de la mort, le Dernier Témoin regarde une dernière fois.
  if(shownPower(p)===8){p.targets=[];e.queue.unshift(i)}
 }
 else {e.dayDeath=true;if(outsider(p))e.outDeath=true}
 p.alive=false
 if(r===17)g.poison=-1
 if(r===48)e.poison=-1
 if(active){
 if(r===63){const q=pick(alive(g));if(q)q.extra.permanent=true}
 if(r===61)e.barber=true
 if(r===42||r===62)p.extra.publicChoice=r
 }
 if(demon(p)&&!p.extra.hidden&&!a.some(q=>q!==p&&demon(q)&&lives(q))){
 const next=(n>=5&&a.find(q=>works(g,q,20)))||(self&&r===21&&pick(alive(g).filter(sb)))
 if(next){if(next.role===17)g.poison=-1;transform(g,next,r,false)}
 }
}
function endMix(g:G,v?:P){
 const a=g.players,e=g.ext!
 if(e.delayed)return
 if(e.final){win(g,!!v&&good(v),'Dernier jour du Dernier recours.');return}
 if(v){
 const saved=lives(v)&&survives(g,v,true)
 g.news.push('On exécute '+v.name+(saved?', sans effet.':v.alive?'.':', déjà parmi les morts.'))
 if(a.some(q=>works(g,q,67)&&q.extra.twin===a.indexOf(v))){win(g,true,'Le bon jumeau est exécuté.');return}
 if(lives(v)&&!saved){
 const saint=works(g,v,16),was=v.alive
 kill(g,v)
 if(was)g.executed=a.indexOf(v)
 if(saint){win(g,true,'Le Maître des deux clefs meurt par exécution.');return}
 if(sb(v)){const bard=a.find(p=>works(g,p,38));if(bard)for(const p of a)if(p!==bard)p.extra.drunk=g.turn+1}
 if(demon(v)&&!a.some(p=>lives(p)&&demon(p))&&a.some(p=>works(g,p,47)))e.final=g.turn+1
 }
 }else{
 g.news.push('Aucune exécution.')
 if(alive(g).length===3&&a.some(p=>works(g,p,12))){win(g,false,'Le Régent du cercle sauve le cercle.');return}
 if(a.some(p=>works(g,p,70))){win(g,true,'Aucune exécution sous le Calice du mensonge.');return}
 }
 if(result(g))return
 if(a.some(p=>p.extra.publicChoice)){e.delayed=true;phase(g,'Discussion',0,'Une dernière désignation est attendue.');return}
 night(g)
}
function morning(g:G){
 const e=g.ext!,a=g.players
 const names=(life:boolean)=>a.filter((q,j)=>e.before[j]!==life&&q.alive===life).map(q=>q.name)
 return nightNews(names(false))+(names(true).length?' De retour parmi les vivants · '+list(names(true))+'.':'')
}
function startMix(g:G){
 const e=g.ext!,a=g.players
 Object.assign(e,{before:a.map(q=>q.alive),queue:[],law:-1,curse:-1,inn:[],ban:-1,goon:false,woke:[],nightDead:[],saved:[],delayed:false,plan:{},open:false})
 for(const p of a)delete p.extra.insane
 e.queue=ids(a.length).filter(i=>turnOf(a[i])>=0).sort((i,j)=>turnOf(a[i])-turnOf(a[j]))
 e.ended=false
}
const wakes=[55,30,36,17,35,44,65,64,53,66,32,34,41,21,48,49,50,51,68,69,70,71,46,45,39,56,26,5,13,33]
const turnOf=(p:P)=>wakes.indexOf(p.role===41?41:shownPower(p))
// Une personne qui change de rôle, ou revient à la vie, joue cette nuit si le tour de son rôle n'est pas passé.
function wake(g:G,p:P,after=wakes.indexOf(39)){
 const a=g.players,e=g.ext!,i=a.indexOf(p),mine=turnOf(p)
 e.queue=e.queue.filter(t=>t!==i)
 if(mine<=after)return
 const at=e.queue.findIndex(t=>turnOf(a[t])>mine)
 e.queue.splice(at<0?e.queue.length:at,0,i)
}
type Prompt={id:string,title:string,count:number,people:number[],options:string[],optional:boolean}
function prompt(g:G,p:P,id:string,title:string,count=0,people=ids(g.players.length),options:string[]=[],optional=false):Prompt{
 return {id,title,count,people,options,optional}
}
function roleNames(g:G){return available(g.mask).map(id=>roles[id])}
// Nuit masquée : tant que tout le monde n'a pas choisi, rien n'est joué. Chacun prépare son action, l'ordre des réveils reste celui des règles.
const waiting=(g:G)=>g.masked&&g.phase==='Nuit'&&!!g.ext?.plan&&!g.ext.open
const planned=(g:G,p:P)=>g.ext?.plan?.[g.players.indexOf(p)]
function early(g:G,p:P):Prompt|undefined{
 const e=g.ext!,i=g.players.indexOf(p)
 if(planned(g,p))return
 if(shownPower(p)===8&&g.turn>1&&lives(p))return prompt(g,p,'n8','Si tu meurs cette nuit, de qui veux-tu voir le rôle ?',1)
 if(!e.queue.includes(i))return
 const q=nightPrompt(g,p,true)
 return q&&q.people.length>=q.count?q:undefined
}
function nightPrompt(g:G,p:P,ahead=false):Prompt|undefined{
 const a=g.players,e=g.ext!,i=a.indexOf(p),r=shownPower(p),first=g.turn===1
 if(!ahead&&e.queue[0]!==i)return
 const all=ids(a.length),living=all.filter(j=>a[j].alive),others=all.filter(j=>j!==i),dead=all.filter(j=>!a[j].alive)
 const ask=(title:string,n=1,people=all,options:string[]=[],optional=false)=>prompt(g,p,'n'+r,title,n,people,options,optional)
 if(!ahead&&e.barber&&demon(p)&&lives(p))return prompt(g,p,'barber','Permutateur · échanger les rôles',2,all.filter(j=>j===i||!demon(a[j])),[],true)
 if(r===8&&e.nightDead.includes(i)&&!p.targets.length)return ask('Dernier regard')
 if(!lives(p)&&!p.extra.kept)return
 if(p.extra.used&&[36,39,46,55,56].includes(r))return
 if([7,32,34,35,39,45,46,66].includes(r)&&first)return
 if(category(r)==='Démon'){
 if(i===e.ban||first&&r!==48||r===49&&e.dayDeath)return
 return ask(r===50&&!p.extra.charged?'Attaquer ou préparer une triple attaque':r===48?'Empoisonner':'Choisir les victimes',r===51?2:r===50&&p.extra.charged?3:1,all,[],r===50&&!p.extra.charged)
 }
 switch(r){
 case 5:return ask('Chercher le Démon',2)
 case 7:return ask('Protéger',1,others)
 case 13:return ask('Choisir son maître',1,others)
 case 17:return ask('Empoisonner')
 case 26:return ask('Sonder un rôle',1,others)
 case 30:return ask('Boire avec un vivant',1,living)
 case 32:return ask('Exorciser',1,all.filter(j=>j!==p.extra.last))
 case 33:return ask('Observer deux vivants',2,living.filter(j=>j!==i))
 case 34:return ask('Deviner le rôle',1,all,roleNames(g))
 case 35:return ask('Protéger deux personnes',2)
 case 36:return ask('Enivrer un rôle',0,[],roleNames(g),true)
 case 39:if(dead.length)return ask('Ressusciter',1,dead,[],true);return
 case 44:return ask('Protéger de l’exécution',1,living.filter(j=>j!==p.extra.last))
 case 45:if(e.outDeath)return ask('Venger un Profane');return
 case 46:return ask('Assassiner',1,all,[],true)
 case 53:return ask('Charmer',1,living)
 case 55:return ask('Emprunter un pouvoir',0,[],available(g.mask).filter(id=>isGood(id)&&id!==55).map(id=>roles[id]),true)
 case 56:return ask('Comparer deux camps',2,others,[],true)
 case 64:return ask('Imposer un rôle',1,all,available(g.mask).filter(isGood).map(id=>roles[id]))
 case 65:if(alive(g).length>3)return ask('Maudire');return
 case 66:return ask('Transformer',1,all,roleNames(g))
 }
}

function revive(g:G,p:P){
 if(p.alive)return
 p.alive=true;p.ghost=true;p.extra={good:good(p),fresh:g.turn};p.virgin=p.shot=false
 note(g,p,'Tu reviens à la vie.')
 wake(g,p)
}
function strike(g:G,p:P,y:P,force=false){
 const e=g.ext!,a=g.players,j=a.indexOf(y),byDemon=demon(p)
 if(!y||!lives(y))return
 if(!force){
 if(byDemon&&(g.guard===j||works(g,y,11))||survives(g,y)){e.wrong.push(a.indexOf(p));return}
 if(byDemon&&works(g,y,12)&&rand(3)!==0){
 const alt=pick(a.filter(z=>z!==p&&z!==y&&power(z)!==12))
 if(alt){strike(g,p,alt);return}
 }
 }
 if(byDemon&&p.role===69&&!e.fang&&outsider(y)&&!survives(g,p)){
 e.fang=true;transform(g,y,69,false);kill(g,p);return
 }
 const sage=byDemon&&shownPower(y)===59,clear=works(g,y,59)&&!a.some(q=>works(g,q,70))
 dieMix(g,y,p===y,force)
 if(byDemon&&p.role===68&&sb(y)){
 y.extra.kept=true
 const q=pick(neighbors(g,y));if(q)y.extra.source=a.indexOf(q)
 }
 if(sage){
  const rest=mix(a.filter(z=>z!==p&&z!==y))
  note(g,y,'Démon · '+mix(clear?[p,rest[0]]:rest.slice(0,2)).map(z=>z.name).join(' ou '))
  if(!clear)e.wrong.push(j)
 }
 for(const z of a)if(byDemon&&works(g,z,31)&&z.extra.child===j&&!survives(g,z))kill(g,z)
}
function actNight(g:G,p:P,pr:Prompt,targets:number[],option:string,skip:boolean){
 const e=g.ext!,a=g.players,i=a.indexOf(p),[j,k]=targets,y=a[j],z=a[k],id=roles.indexOf(option),r=shownPower(p)
 e.queue.shift();e.woke.push(i)
 if(e.barber&&demon(p)){
 e.barber=false
 if(!skip){const yr=y.role,zr=z.role;transform(g,y,zr);transform(g,z,yr);if(e.queue.includes(j)!==e.queue.includes(k))e.queue=e.queue.map(t=>t===j?k:t===k?j:t)}
 return
 }
 if(skip){if(r===50)p.extra.charged=true;return}
 p.targets=targets
 if([36,39,46,55,56].includes(r))p.extra.used=true
 if([32,44].includes(r))p.extra.last=j
 if(y)note(g,p,'Choix · '+targets.map(t=>a[t].name).join(', ')+(option?' · '+option:''))
 // La triple attaque est dépensée même si un poison la fait échouer.
 if(r===50)p.extra.charged=false
 if(p.role===41){
 const boss=a.find(q=>demon(q)&&lives(q))
 if(boss)note(g,boss,'Cibles du Faux revenant · '+targets.map(t=>a[t].name).join(', '))
 p.extra.charged=false;return
 }
 const goon=targets.map(j=>a[j]).find(q=>works(g,q,40))
 if(goon&&!e.goon){
 e.goon=true;goon.extra.good=good(p);p.extra.drunk=g.turn
 note(g,goon,good(goon)?'Tu rejoins le Bien.':'Tu rejoins le Mal.')
 }
 const ok=healthy(g,p)
 if(!ok)e.wrong.push(i)
 const vort=a.some(q=>works(g,q,70))
 if(r===56){const same=good(y)===good(z);note(g,p,'Même camp · '+((vort?!same:ok?same:rand(2))?'Oui':'Non'));return}
 if(r===8){note(g,p,y.name+' · '+roles[ok&&!vort?y.role:pick(available(g.mask).filter(l=>l!==y.role))]);return}
 if(!ok)return
 switch(r){
 case 7:g.guard=j;break
 case 13:g.master=j;break
 case 17:g.poison=j;break
 case 30:(y!==p&&townie(y)?y:p).extra.drunk=g.turn;break
 case 32:if(demon(y)){e.ban=j;note(g,y,'Sceau du silence · '+p.name)}break
 case 34:if(y.role!==id)strike(g,p,p);break
 case 35:e.inn=targets;pick([y,z]).extra.drunk=g.turn;break
 case 36:for(const q of a)if(q.role===id)q.extra.drunk=g.turn+2;break
 case 39:if(townie(y))revive(g,y);break
 case 44:e.law=j;break
 case 46:strike(g,p,y,true);break
 case 48:{const prev=a[e.poison];if(prev)strike(g,p,prev);e.poison=lives(p)?j:-1;break}
 case 51:{
 const back=pick((p.extra.previous||[]).map(t=>a[t]).filter(q=>!q.alive&&!demon(q)))
 if(back&&rand(3)===0)revive(g,back)
 p.extra.previous=targets;for(const t of targets)strike(g,p,a[t]);break
 }
 case 50:p.extra.charged=false;for(const t of targets)strike(g,p,a[t]);break
 case 21:case 45:case 49:case 68:case 69:case 70:case 71:strike(g,p,y);break
 case 53:if(demon(y)){
 const team=good(p);transform(g,p,y.role,good(y));transform(g,y,53,team);y.extra.permanent=true
 e.queue=e.queue.filter(t=>t!==j);e.queue.unshift(i)
 }break
 case 55:p.extra.ability=id;p.extra.used=false;p.extra.fresh=g.turn;note(g,p,'Pouvoir acquis · '+roles[id]);if(id!==41)e.queue.unshift(i);break
 case 64:y.extra.insane=id;note(g,y,'Demain, convaincs le groupe que tu es '+roles[id]+' ou risque l’exécution.');break
 case 65:e.curse=j;break
 case 66:if(!a.some(q=>q.role===id)){
 transform(g,y,id)
 if(demon(y)){const old=a.find(q=>q!==y&&lives(q)&&demon(q));if(old)dieMix(g,old,false,true)}
 wake(g,y,wakes.indexOf(66))
 }break
 }
}
function advanceMix(g:G){
 const a=g.players,e=g.ext!
 for(let guard=0;guard<100&&g.phase==='Nuit';guard++){
 // Une victoire acquise pendant la nuit met fin à la séance tout de suite.
 if(result(g))return
 if(waiting(g)){
 if(!settled(g)||a.some(p=>!p.bot&&early(g,p)))return
 e.open=true
 }
 if(e.barber){
 const boss=a.find(q=>demon(q)&&lives(q))
 if(boss&&e.queue[0]!==a.indexOf(boss))e.queue.unshift(a.indexOf(boss))
 if(!boss)e.barber=false
 }
 if(!e.queue.length){
 if(!e.ended){
 e.ended=true
 for(const j of e.moon.splice(0))if(a[j]?.alive&&!survives(g,a[j]))kill(g,a[j])
 if(e.gossip){e.gossip=false;const q=pick(alive(g));if(q&&!survives(g,q))kill(g,q)}
 const tink=a.find(p=>works(g,p,43))
 if(tink&&g.turn>1&&rand(8)===0&&!survives(g,tink))kill(g,tink)
 }
 if(e.barber||e.queue.length)continue
 if(result(g))return
 if(!settled(g))return
 mixInfo(g);return
 }
 const p=a[e.queue[0]],pr=nightPrompt(g,p)
 if(!pr||pr.people.length<pr.count){e.queue.shift();continue}
 const plan=planned(g,p)
 if(plan&&plan.id===pr.id&&(plan.skip?pr.optional:plan.targets.length===pr.count)){
 delete e.plan![a.indexOf(p)]
 actNight(g,p,pr,plan.targets,plan.option,plan.skip);g.step++
 continue
 }
 // Une occasion facultative apparue en cours de nuit attendra la suivante : on ne réveille personne tout seul pour ça.
 if(!p.bot&&e.plan&&g.masked&&pr.optional&&pr.id!=='barber'){e.queue.shift();continue}
 if(!p.bot)return
 const candidates=g.demo&&g.practice>=0&&g.turn===1&&shownPower(p)===53?pr.people.filter(j=>a[j].bot):pr.people
 actNight(g,p,pr,mix(candidates).slice(0,pr.count),pick(pr.options)||'',pr.optional&&rand(3)===0)
 g.step++
 }
}
function mixInfo(g:G){
 const e=g.ext!,a=g.players,live=alive(g),pool=available(g.mask),first=g.turn===1,vort=a.some(p=>works(g,p,70))
 const boss=a.find(p=>demon(p)&&lives(p))
 for(const p of a){
 const r=shownPower(p),i=a.indexOf(p),[j,k]=p.targets,y=a[j],z=a[k]
 if(!p.alive&&!p.extra.kept)continue
 const ok=healthy(g,p)&&!(vort&&townie(p))
 const say=(t:string)=>{note(g,p,t);e.woke.push(i);if(!ok)e.wrong.push(i)}
 const num=(n:number,max:number)=>String(ok?n:(n+1)%(Math.max(1,max)+1))
 const yes=(b:boolean)=>(ok?b:!b)?'Oui':'Non'
 const others=a.filter(q=>q!==p)
 // Indice de départ : la première nuit, ou la nuit où l'on reçoit ce rôle.
 const start=first||p.extra.fresh===g.turn
 if(start&&r<=2){
 const cat=['Médium','Profane','Adepte'][r],group=others.filter(q=>category(q.role)===cat)
 if(!group.length&&ok)say('Aucun '+cat+' en jeu.')
 else{
 const q=pick(group)||pick(others),t=pick(others.filter(x=>x!==q))
 const id=ok?q.role:pick(pool.filter(l=>category(l)===cat&&l!==q.role&&l!==t.role))
 say(mix([q.name,t.name]).join(' ou ')+' : l’un des deux est '+roles[id]+'.')
 }
 }
 if(start&&r===3)say('Paires maléfiques · '+num(a.filter((q,j)=>!good(q)&&!good(a[(j+1)%a.length])).length,a.length))
 if(r===4){const h=live.indexOf(p);say('Voisins maléfiques · '+num([live[(h+1)%live.length],live[(h+live.length-1)%live.length]].filter(q=>!good(q)).length,2))}
 if(r===5&&y&&z)say('Démon parmi tes cibles ? '+yes(p.targets.some(t=>demon(a[t])||t===g.red)))
 if(r===6&&g.executed>=0){const id=a[g.executed].role;say('Mort par exécution · '+roles[ok?id:pick(pool.filter(l=>l!==id))])}
 if(r===18)say('Registre · '+a.map(q=>q.name+' · '+roles[ok?q.role:pick(pool)]+(q.alive?'':' †')+(ok&&!healthy(g,q)?' (affaibli)':'')).join(' / '))
 if(r===25&&start&&boss&&!a.some(sb))say('Aucun Adepte en jeu.')
 else if(r===25&&start&&boss){const d=a.indexOf(boss);say('Distance Démon / Adepte · '+num(Math.min(...a.map((q,t)=>sb(q)?Math.min(Math.abs(t-d),a.length-Math.abs(t-d)):a.length)),a.length))}
 if(r===26&&y)say(y.name+' · '+mix([true,false].map(b=>roles[ok&&isGood(y.role)===b?y.role:pick(pool.filter(l=>isGood(l)===b&&l!==y.role))])).join(' ou '))
 if(!first&&r===27)say('Morts du Mal · '+num(a.filter(q=>!q.alive&&!good(q)).length,a.length-live.length))
 if(!first&&r===28)say('Un Adepte a nommé ? '+yes(g.minionNom))
 if(!first&&r===29)say('Un Démon a voté ? '+yes(g.demonVote))
 if(r===31&&p.extra.child===undefined){
 const child=pick(others.filter(good))||pick(others);p.extra.child=a.indexOf(child)
 say('Petit-enfant · '+child.name+' · '+roles[ok?child.role:pick(pool.filter(l=>l!==child.role&&isGood(l)))])
 }
 if(r===45&&start)say('Profanes · '+(a.filter(outsider).map(q=>roles[q.role]).join(', ')||'aucun'))
 if(r===57&&p.extra.guesses!==undefined){say('Prédictions exactes · '+num(p.extra.guesses,5));delete p.extra.guesses}
 if(r===67&&p.extra.twin===undefined){
 const q=pick(others.filter(q=>good(q)!==good(p)))
 if(q){p.extra.twin=a.indexOf(q);say('Jumeau · '+q.name+' · '+roles[q.role]);note(g,q,'Double hostile · '+p.name)}
 }
 }
 for(const p of live){
 const r=shownPower(p),ok=healthy(g,p)&&!vort
 if(r===52){const n=new Set(e.wrong).size;note(g,p,'Pouvoirs perturbés · '+(ok?n:n+1));e.woke.push(a.indexOf(p))}
 if(r===33&&p.targets.length===2){const n=p.targets.filter(t=>e.woke.includes(t)).length;note(g,p,'Réveils · '+(ok?n:(n+1)%3))}
 }
 e.wrong=[];e.dayDeath=e.outDeath=g.demonVote=g.minionNom=false;g.executed=-1
 phase(g,'Réveil',0,'Consultez votre carte en privé.')
}

function actions(g:G,p:P):Prompt[]{
 if(g.phase==='Nuit'){const q=waiting(g)?early(g,p):nightPrompt(g,p);return q?[q]:[]}
 if(!['Discussion','Nominations','Défense'].includes(g.phase))return []
 const a=g.players,r=shownPower(p),all=ids(a.length),out:Prompt[]=[]
 if(p.extra.publicChoice)return [prompt(g,p,'last','Désignation publique obligatoire',1,all.filter(j=>a[j].alive))]
 if(!p.alive||g.ext!.delayed)return []
 const facts=['est du Mal','est le Démon','est un Adepte','est un Profane','est un Médium']
 if(r===54&&p.extra.seen!==g.turn)out.push(prompt(g,p,'savant','Consulter le Cercle'))
 if(r===58&&!p.extra.used)out.push(prompt(g,p,'artist','Question privée · cette personne…',1,all,facts))
 if(available(g.mask).includes(37)&&p.extra.acted!==g.turn)out.push(prompt(g,p,'gossip','Porte-Parole des morts · déclaration publique ou bluff',1,all,facts))
 if(available(g.mask).includes(57)&&g.turn===1&&(p.extra.guessCount||0)<5)out.push(prompt(g,p,'guess','Devineur de noms · prédiction publique ou bluff',1,all,roleNames(g)))
 if((r===60||p.extra.insane!==undefined)&&p.extra.notice!==g.turn)out.push(prompt(g,p,'mad',r===60?'Signaler avoir prétendu être Profane':'Signaler le non-respect du rôle imposé'))
 return out
}
function executeMix(g:G,p:P,value:string){
 const a=g.players,e=g.ext!,data=JSON.parse(value),pr=actions(g,p).find(q=>q.id===data.id)
 if(!pr)throw Error('Cette action n’est plus disponible.')
 const t:number[]=data.targets,option:string=data.option,skip=data.skip===true
 if(skip?!pr.optional:!Array.isArray(t)||t.length!==pr.count||new Set(t).size!==t.length||!t.every(j=>pr.people.includes(j))||!(pr.options.length?pr.options.includes(option):option===''))throw Error('Choix invalide.')
 if(waiting(g)){
 const i=a.indexOf(p)
 // Le Voleur de dons joue en premier et ne touche que lui : il peut enchaîner tout de suite avec le pouvoir emprunté.
 if(shownPower(p)===55&&e.queue[0]===i&&!skip)actNight(g,p,pr,[],option,false)
 else e.plan![i]={id:pr.id,targets:skip?[]:t,option:skip?'':option,skip}
 if(!early(g,p)){p.rode=g.turn;if(Array.isArray(data.guess))trace(g,p,'n',data.guess.map(Number))}
 return
 }
 if(g.phase==='Nuit'){actNight(g,p,pr,t,option,skip);p.rode=g.turn;g.step++;return}
 const y=a[t[0]],ok=healthy(g,p),r=power(p),vort=a.some(q=>works(g,q,70))
 const fact=y&&[!good(y),demon(y),sb(y),outsider(y),townie(y)][pr.options.indexOf(option)]
 switch(pr.id){
 case 'last':
 g.news.push(p.name+' désigne '+y.name+'.')
 if(p.extra.publicChoice===62&&!good(y))win(g,good(p),'Le Vœu fatal a choisi le Mal.')
 if(p.extra.publicChoice===42&&good(y))e.moon.push(t[0])
 delete p.extra.publicChoice;break
 case 'artist':p.extra.used=true;note(g,p,y.name+' '+option+' ? '+((ok&&!vort?fact:!fact)?'Oui':'Non'));break
 case 'savant':{
 const pair=mix(a).slice(0,2)
 note(g,p,'Double Verre · '+mix(pair.map((q,j)=>q.name+((good(q)===(ok&&!vort&&j===0))?' est du Bien':' est du Mal'))).join(' / '))
 p.extra.seen=g.turn;break
 }
 case 'gossip':p.extra.acted=g.turn;g.news.push(p.name+' déclare que '+y.name+' '+option+'.');if(r===37&&ok&&fact)e.gossip=true;break
 case 'guess':p.extra.guessCount=(p.extra.guessCount||0)+1;g.news.push(p.name+' prédit · '+y.name+' — '+option);if(r===57)p.extra.guesses=(p.extra.guesses||0)+Number(y.role===roles.indexOf(option));break
 case 'mad':p.extra.notice=g.turn;if((r===60&&ok)||p.extra.insane!==undefined)endMix(g,p);break
 }
}
function autoDay(g:G){
 for(const p of g.players)if(p.bot&&p.extra.publicChoice&&['Discussion','Nominations','Défense'].includes(g.phase)){
 const pr=actions(g,p)[0]
 if(pr?.people.length)executeMix(g,p,JSON.stringify({id:'last',targets:[pick(pr.people)],option:''}))
 }
 if(g.phase==='Discussion'&&g.ext!.delayed&&!g.players.some(q=>q.extra.publicChoice))night(g)
}

// Local simulator only. Neither operation is exposed by the network route.
export function testTable(size:number,mask:number,placement=false){
 if(!Number.isInteger(size)||size<5||size>15)throw Error('Effectif invalide')
 const g=game(false,mask,placement?size:0)
 // Le Test PC suit les règles des vraies parties, sans la durée minimale : rien n'y redemande l'heure.
 g.masked=g.lab=true
 const names=['Iris','Basile','Lou','Sacha','Éloi','Maud','Noé','Lise','Hugo','Emma','Jade','Paul','Zoé','Axel','Inès']
 for(let i=0;i<size;i++)run(g,String(i),'join',names[i],g.step)
 if(!placement)for(const p of g.players)run(g,p.key,'ready','',g.step)
 return g
}
export function localViews(g:G){return g.players.map(p=>({...view(g,p),room:'TEST'}))}
export function localMove(g:G,i:number,op:string,value='',step=g.step){
 if(step!==g.step)return ''
 if(g.phase==='Vote'){
 g.next=Number.MAX_SAFE_INTEGER
 if(op==='countAll'){
 g.next=0;count(g);return ''
 }
 }
 const response=run(g,g.players[i].key,op,value,step)
 // No timer here: the last answer closes the vote.
 if(g.phase==='Vote'&&(op==='hand'||op==='abstain')&&g.players.every(p=>p.hand||p.pass||!p.alive&&!p.ghost)){g.next=0;count(g)}
 if(g.phase==='Vote')g.next=Number.MAX_SAFE_INTEGER
 return 'notice' in response?response.notice:''
}
