'use client'
import {Palace,Salon,MiniTable,cardName,hotel} from './Salon'
import {PrivateChoices,HoldCard} from './HoldCard'
import {Guide,PrivateGuide} from './Guide'
import {useEffect,useState,useRef} from 'react'
import {Seating,TownSquare,TravellerSheet} from './Seating'
import Install from './Install'
import {VoteMap} from './VoteMap'
import {MusicPanel,useMusic,duckMusic} from './Music'
import {momentOf} from '../lib/music'
import {Icon,Dead,Skull} from './Icon'
import {Gazette,Prizes,openBook} from './Gazette'
import {NightPick} from './NightPick'
import {Clues} from './Clue'
import {Allies,LoneEvil,alliesRule} from './Allies'
import {Headline} from './Headline'
import {Story} from './Story'
import {Candles} from './Candle'
import {Gather,useCall} from './Gather'
import {useLit} from './useLit'
import {SmileyBar,SmileySky} from './Smileys'
import {useBack} from './useBack'
import {renew,useFresh} from './useFresh'
import {Arrivals,Count,LobbyBar,Steps,waitingFor,type Stop} from './Lobby'
import {roles,category,available,editions,isGood,roleBits,roleBit,flag,has,levels,impact,levelName,presets,presetIndex} from '../lib/script'
import {testTable,localViews,localMove,run,CANDLES} from '../lib/game'
type View=Exclude<ReturnType<typeof run>,{left:boolean}>&{room:string}
import {Coin,RoleGuide,Power} from './RoleGuide'
function Action({q,s,send,pending}:{q:View['actions'][number],s:View,send:(op:string,value:string)=>void,pending:boolean}){
 const [targets,choose]=useState<number[]>([]),[option,setOption]=useState('')
 const submit=(skip=false)=>send('action',JSON.stringify({id:q.id,targets,option,skip}))
 return <div className="picker"><strong>{q.title}</strong>
 {q.count>0&&<><p>{targets.length} / {q.count}{targets.length>0&&' · '+targets.map(i=>s.roster[i].name).join(', ')}</p>
 <div className="targets">{q.people.map(i=><button type="button" disabled={pending} key={i} aria-pressed={targets.includes(i)} onClick={()=>choose(targets.includes(i)?targets.filter(j=>j!==i):[...targets,i].slice(-q.count))}>{targets.includes(i)?'✓ ':''}{s.roster[i].name}{!s.roster[i].alive&&<Dead/>}</button>)}</div></>}
 {!!q.options.length&&<select aria-label={q.title} value={option} onChange={ev=>setOption(ev.target.value)}><option value="">Choisir…</option>{q.options.map(o=><option key={o}>{o}</option>)}</select>}
 <button disabled={pending||targets.length!==q.count||!!q.options.length&&!option} onClick={()=>submit()}>Confirmer</button>
 {q.optional&&<button className="dark" disabled={pending} onClick={()=>submit(true)}>Passer</button>}</div>
}
function Extensions({mask,change,busy,children}:{children?:React.ReactNode,mask:number,change?:(v:number)=>void,busy:boolean}){
 const bits=roleBits(mask),selected=presetIndex(mask)
 return <div className="extensions">
 <div className="levels">{presets.map((preset,i)=><button type="button" className="dark" key={i} disabled={busy||!change} aria-pressed={i===selected} onClick={()=>change?.(preset.mask)}>{levels[i]}<small>{available(preset.mask).length} rôles</small></button>)}</div>
 <p className="presetInfo">{presets[selected]?.description||'Sélection personnalisée · '+available(mask).length+' rôles possibles.'}</p>
 {children}
 <details className="tableRules rolePicker"><summary>Choisir les rôles un par un</summary>
 <small>Estimations de l’appli · Joueur = difficulté du pouvoir. Table = difficulté pour comprendre ses effets.</small>
 {selected===0&&<small>Ajouter un rôle remplace le tirage débutant par un tirage personnalisé.</small>}
 <small>22 rôles de base · {available(mask).length-22} ajoutés</small>
 {editions.map(e=>{
 const group=e.ids.reduce((m,id)=>m+roleBit(id),0)
 const chosen=e.ids.filter(id=>has(bits,id))
 const all=chosen.length===e.ids.length
 return <details key={e.name} className="edition">
 <summary>{e.name} <strong>{chosen.length}/{e.ids.length}</strong></summary>
 <small>Version bêta · ces rôles peuvent être tirés au sort. Les déclarations orales sont à signaler sur la carte. Les questions sont guidées.</small>
 {change&&<button type="button" className="dark" disabled={busy} onClick={()=>change(flag+bits-chosen.reduce((m,id)=>m+roleBit(id),0)+(all?0:group))}>{all?'Tout décocher':'Tout cocher'}</button>}
 {e.ids.map(id=><label key={id}>
 <input type="checkbox" checked={has(bits,id)} disabled={!change||busy} onChange={()=>change?.(flag+bits+(has(bits,id)?-1:1)*roleBit(id))}/>
 <span><strong>{roles[id]} · {category(id)}</strong><small>Joueur : {levelName(id)} · Table : {levels[impact[id]-1]}</small><Power i={id}/></span>
 </label>)}
 </details>
 })}
 </details>
 </div>
}
function Rules({mask}:{mask:number}){return <><details><summary>Les {available(mask).length} personnages</summary><article>{roles.map((x,i)=>available(mask).includes(i)&&<div className="bio" key={x}><Coin i={i}/><div><strong>{x}</strong> · {category(i)} · {levelName(i)}<br/><Power i={i}/></div></div>)}</article></details>
<details><summary>Comment jouer ?</summary><article>
<h3>La séance de minuit</h3>Riviera, 1956. Chaque fois que vous franchissez la porte du Mystique, vous revenez dans le grand salon. Personne ne sortira tant que le Démon sera en vie. Il porte le visage de l’un de vous. Ses Adeptes couvrent ses traces. Chaque soir, la séance de spiritisme est obligatoire. À minuit, les anciens clients morts à l’hôtel répondent à vos questions à travers les cartes. Certains messages sont trompeurs.<h3>Dans l’appli</h3>Asseyez-vous en cercle. Chacun choisit sa place sur le plateau en respectant le sens horaire. Une fois tout le monde inscrit, chacun appuie sur « C’est bon pour moi ». Activez la voix sur un seul téléphone si vous voulez entendre les annonces. Le menu ☰ reste accessible à chaque phase.
<h3>Deux camps</h3>Pour libérer les invités, le Bien doit éliminer le Démon. Le Mal gagne s’il ne reste que deux joueurs vivants. Si les deux camps devaient gagner en même temps, le Bien gagne. Les pouvoirs peuvent modifier ces conditions.
<h3>La nuit</h3>Restez silencieux. Ouvrez votre carte, faites vos choix, puis lisez les indices au réveil. La nuit attend toutes les actions avant le réveil. À partir de sept joueurs, le Mal se reconnaît et le Démon reçoit trois bluffs. Un personnage ivre ou empoisonné perd son pouvoir sans le savoir et peut recevoir de fausses informations.
<h3>Le jour</h3>Parlez librement, mentez ou isolez-vous pour échanger. Pour tirer ou bluffer, ouvre le menu ☰, puis « Tir du Briseur de sceaux ». Tout le monde doit confirmer pour passer aux nominations, y compris les morts. Chaque vivant peut nommer une fois par jour. Chacun peut être nommé une fois, même mort ou par lui-même. Écoutez la défense.
<h3>Le vote</h3>Levez ou baissez votre main à l’écran. Elle est comptée dans le sens horaire, en terminant par l’accusé. Les morts parlent et gagnent avec leur camp. Ils n’ont plus de pouvoir ni de nomination et disposent d’une seule voix pour le reste de la partie.
<p>Il faut au moins la moitié des vivants, arrondie au supérieur. Seul le meilleur score sans égalité entraîne une exécution quand les nominations prennent fin. On peut exécuter à nouveau quelqu’un qui est déjà parmi les morts.</p>
<h3>Cercle automatique</h3>Les arbitrages facultatifs sont programmés. En démo, les six autres sièges jouent automatiquement, sans simuler les conversations. Les cartes de tarot illustrent les personnages. Leurs titres ne changent pas les pouvoirs. </article></details></>}
function QR({url}:{url:string}){
 const [path,set]=useState('')
 useEffect(()=>{const w=window as any;function make(){const q=new w.PhareQR(6,1);q.addData(url);q.make();let d='';q.modules.forEach((row:boolean[],y:number)=>row.forEach((b,x)=>{if(b)d+='M'+x+' '+y+'h1v1h-1z'}));set(d)}
 if(w.PhareQR)make();else{let el=document.createElement('script');el.src='/qr.js';el.onload=make;document.head.appendChild(el)}},[url])
 return path?<svg className="qr" viewBox="-4 -4 49 49" shapeRendering="crispEdges"><path d={path}/></svg>:null
}
type Panel={first:boolean,seat:number,show:boolean,view:View,move:(op:string,value:string)=>string|undefined}
function resetScroll(){
 document.querySelector('.phoneScroll')?.scrollTo(0,0)
 window.scrollTo(0,0)
}
export default function Page(){
 const [test,setTest]=useState<boolean|null>(null)
 const [phone,setPhone]=useState(false)
 useEffect(()=>{
  const params=new URLSearchParams(location.search)
  let compact=params.get('phone')==='1'
  try{if(!params.has('phone'))compact=localStorage.getItem('mystiquePhone')==='1'}catch{}
  setPhone(compact)
  setTest(params.has('test'))
 },[])
 function switchView(){
  setPhone(!phone)
  try{localStorage.setItem('mystiquePhone',phone?'0':'1')}catch{}
  const url=new URL(location.href)
  if(url.searchParams.has('phone')){
   url.searchParams.delete('phone')
   history.replaceState(history.state,'',url)
  }
  resetScroll()
 }
 if(test===null)return <main className="cover"><div className="front">Ouverture du salon…</div></main>
 return <div className={'gameView'+(!test&&phone?' phoneView':'')}>
 {!test&&<button type="button" className="viewSwitch" onClick={switchView}>
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{phone?<path d="M2 4H22V17H2ZM12 17V21M7 21H17"/>:<><rect x="5.5" y="1.5" width="13" height="21" rx="2.5"/><path d="M10 19H14"/></>}</svg>
 {phone?'Vue PC':'Vue smartphone'}</button>}
 {test?<Simulator/>:<div className="phoneShell">
 <div className="phoneGlass">
 <div className="phoneNotch" aria-hidden="true"><i/></div>
 <div className="phoneScroll"><Player/></div>
 <div className="phoneHome" aria-hidden="true"/>
 </div></div>}
 </div>
}
// Un signe double ne commence jamais une ligne.
const typo=(t:string)=>t.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')
function Player({panel}:{panel?:Panel}){
 const [mask,configure]=useState(4)
 const [remote,set]=useState<View|null>(null),[name,N]=useState(''),[code,C]=useState(''),[mode,M]=useState(''),[error,E]=useState(''),[open,O]=useState(false),[voice,V]=useState(false),[now,T]=useState(0),[copied,F]=useState<''|'code'|'lien'>('')
 const s=panel?.view??remote
 // Le tout premier écran où il faut lire sa carte : l'ascenseur y montre le geste. Ensuite, plus jamais de la partie.
 const opening=useRef('')
 const scene=s?s.phase==='Nuit'?s.me.scene:String(s.step):''
 if(!s||s.phase==='Salon')opening.current=''
 else if(!opening.current)opening.current=scene
 const [drawer,D]=useState(false),[readStep,readAt]=useState(-1)
 // The table opens for the current phase only, then tucks back into the bar.
 const [tableStep,spread]=useState(-1)
 const [mounted,mount]=useState(false),generation=useRef(0)
 const [chosen,select]=useState<number[]>([]),[intent,I]=useState(''),[pending,P]=useState(false),[fallback,link]=useState('')
 const sending=useRef(false)
 // Table quittée des yeux en pleine partie : la place reste réservée, l'accueil propose d'y revenir.
 const [poll,asking]=useState(-1),[tally,reveal]=useState(()=>!!panel&&panel.view.phase==='Nominations'&&/ : \d+ voix/.test(panel.view.news.at(-2)||'')),[resume,keep]=useState(''),[leaving,ask]=useState(false)
 const [stop,go]=useState<Stop>('reglages'),[places,seats]=useState(7)
 const move=(to:Stop)=>{go(to);D(false);ask(false);resetScroll()}
 function clear(){I('');select([])}
 const busy=useRef(false),until=useRef(0),last=useRef(0),talk=useRef(false)
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[speaker,setSpeaker]=useState(''),[rate,setRate]=useState(.96)
 useEffect(()=>{
  if(panel||!window.speechSynthesis)return
  const synth=window.speechSynthesis
  const score=(v:SpeechSynthesisVoice)=>(/^fr[-_]FR/i.test(v.lang)?3:0)+(/natural|neural|premium|enhanced|multilingual/i.test(v.name)?6:/google/i.test(v.name)?4:0)
  const refresh=()=>setVoices(synth.getVoices().filter(v=>/^fr($|[-_])/i.test(v.lang)).sort((a,b)=>score(b)-score(a)))
  refresh();synth.addEventListener('voiceschanged',refresh)
  setSpeaker(localStorage.getItem('hotelVoice')||'')
  const saved=Number(localStorage.getItem('hotelRate'));if(saved>=.75&&saved<=1.25)setRate(saved)
  return ()=>{synth.removeEventListener('voiceschanged',refresh);synth.cancel()}
 },[!!panel])
 // Seul le créateur de la table diffuse la musique.
 // Elle part seule chez qui a ouvert la table, pas chez qui en hérite en cours de route.
 const [opener,opened]=useState('')
 useEffect(()=>{if(s?.paper)void openBook()},[!!s?.paper])
 const music=useMusic(!panel&&s?.host?momentOf(s.phase,s.news.at(-1)):null,s&&opener===s.room?opener:'')
 const narrator=voices.find(v=>v.voiceURI===speaker)||voices[0]
 function speak(t:string,preview=false){
  if(!t||document.hidden||(!preview&&!talk.current)||!narrator)return
  const u=new SpeechSynthesisUtterance(t.replace(/Phase jour\. Jour/gi,'Jour').replace(/ · /g,', '))
  u.voice=narrator;u.lang=narrator.lang;u.rate=rate
  u.onstart=()=>duckMusic(true);u.onend=u.onerror=()=>duckMusic(false)
  speechSynthesis.cancel();speechSynthesis.speak(u)
 }
 async function send(op='',value='',room=s?.room||'',demo=false){
 if(panel){
 const quiet=op==='armed'||op==='smiley'
 try{E(panel.move(op,value)||'');if(!quiet){clear();O(false);asking(-1)}}catch(ex){E(ex instanceof Error?ex.message:'Action impossible.')}
 return
 }
 const requestGeneration=generation.current
 if(sending.current)return
 // Ces deux envois se font sans rien fermer ni faire clignoter.
 const quiet=op==='armed'||op==='smiley'
 if(op){sending.current=true;if(!quiet)P(true);while(busy.current)await new Promise(resolve=>setTimeout(resolve,30))}
 else if(busy.current)return
 if(requestGeneration!==generation.current){sending.current=false;P(false);return}
 busy.current=true
 try{
 let key=localStorage.botcKey||(localStorage.botcKey=crypto.randomUUID())
 const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,op,value,step:s?.step||0,room,demo,mask,places}),signal:AbortSignal.timeout(9000)})
 const x=await r.json() as View & {error?:string,left?:boolean,build?:string}
 if(requestGeneration!==generation.current)return
 if(!op&&renew(x.build,x.phase==='Salon'))return
 if(x.error){
 if(x.error.startsWith('Place introuvable')||x.error.startsWith('Table introuvable')){
 const missing=x.error.startsWith('Place')
 const previous=s?.me.name||name
 home();forget()
 if(missing&&room&&!s?.demo){C(room);N(previous);M('join');E('Place libérée. Vérifie ton prénom puis rejoins la table.')}
 else E(x.error)
 return
 }
 E(x.error);if(!s&&op!=='join')localStorage.removeItem('botcRoom');return}
 if(x.left){home();return}
 if(!s&&op==='join')window.history.replaceState(window.history.state,'','/')
 if(op)E(x.notice||'');else if(error.startsWith('Place introuvable')||error.startsWith('Table introuvable'))E('');else if(x.step!==s?.step||error.startsWith('Connexion'))E('');localStorage.botcRoom=x.room
 if(x.me.scene!==s?.me.scene||x.phase!=='Nuit'&&x.step!==s?.step){O(false);D(false);readAt(-1);clear()}else if(op&&!quiet){clear();O(false);if(op==='select'||op==='pass'||op==='shot'){O(false);D(false);resetScroll()}};if(x.me.scene!==s?.me.scene||x.phase!=='Nuit'&&x.step!==s?.step||x.room!==s?.room)resetScroll();if(x.news.length>last.current){speak(x.news.slice(last.current).join(' '));last.current=x.news.length}
 if(!s){opened(x.host?x.room:'');go(x.host&&!x.roster.find(q=>q.name===x.me.name)?.place?'invitation':'place')}
 until.current=Date.now()+x.remaining;T(Date.now());set(x);forget()
 }catch{E('Connexion interrompue. Vérifie ton réseau.')}finally{busy.current=false;if(op){sending.current=false;P(false)}}
 }
 function forget(){localStorage.removeItem('botcLast');keep('')}
 function pause(){ask(false);const room=s!.room;home();localStorage.botcLast=room;keep(room)}
 function home(){ask(false);generation.current++;localStorage.removeItem('botcRoom');window.history.replaceState(window.history.state,'','/');talk.current=false;window.speechSynthesis?.cancel();last.current=0;clear();set(null);M('');E('');C('');F('');link('');O(false);V(false);resetScroll()}
 useEffect(()=>{if(panel)return;mount(true);const c=new URLSearchParams(location.search).get('table')?.toUpperCase()
 if(c){C(c);M('join')}
 keep(localStorage.botcLast||'')
 if(localStorage.botcRoom&&(!c||c===localStorage.botcRoom))send('','',localStorage.botcRoom)
 const hide=()=>{if(document.hidden){window.speechSynthesis?.cancel();O(false);D(false);clear()}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[])
 useEffect(()=>{if(panel||!s||s.phase==='Épilogue')return;const resume=()=>{if(!document.hidden)send()}
 // Prêt et en attente des autres : on demande plus souvent, pour que le bouton s'allume presque au même instant partout.
 let timer=setInterval(()=>send(),s.phase==="Vote"||s.masked&&!s.go&&s.me.armed&&['Nuit','Réveil'].includes(s.phase)?900:2000)
 document.addEventListener('visibilitychange',resume)
 return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',resume)}},[s])
 useEffect(()=>{if(panel)return;let t=setInterval(()=>T(Date.now()),500);return()=>clearInterval(t)},[])
 // Au réveil, chacun ouvre sa carte, indice ou pas : le bouton s'allume ensuite pour tous en même temps.
 useEffect(()=>{if(s?.masked&&!s.demo&&s.phase==='Réveil'&&readStep===s.step&&!s.me.armed)void send('armed',s.me.scene)},[s,readStep])
 useLit(!panel&&!!s&&s.phase!=='Salon'&&s.phase!=='Épilogue')
 const toast=useCall({on:s?.phase==='Discussion',ready:s?.readyCount||0,mine:!!s?.me.pass,calling:(s?.call??-1)>=0,open:s?.phase==='Nominations'&&!s.votes?.some(q=>q.day===s.turn),sound:!panel||panel.seat===0})
 // Un vote vient de se terminer : la table s'ouvre avec les flèches, et reste là jusqu'à ce qu'on la touche.
 const counted=useRef(-1),ballots=s?s.votes?.length||0:-1
 useEffect(()=>{if(counted.current>=0&&ballots>counted.current)reveal(true);counted.current=ballots},[ballots])
 const p=s?.me,lobby=s?.phase==='Salon',end=s?.phase==='Épilogue',url=s?location.origin+'/?table='+s.room:'',seconds=Math.max(0,Math.ceil((until.current-now)/1000))
 const err=<>{error&&<p onClick={()=>E('')} role="alert">{error}</p>}{pending&&<div className="pending" role="status">Enregistrement…</div>}</>
 // Bouton retour du téléphone : fermer ce qui est ouvert, sinon reculer d'un écran, sinon demander.
 const lobbyBack=useRef<()=>void>(()=>{})
 useFresh(!panel,!s&&!mode)
 useBack(!panel&&(!!s||!!mode),()=>{
  if(!s){M('');E('');return 'fermé'}
  if(open){O(false);clear();return 'fermé'}
  if(tally){reveal(false);return 'fermé'}
  if(poll===s.step){asking(-1);clear();return 'fermé'}
  const guide=document.querySelector<HTMLDialogElement>('dialog.guide[open]')
  if(guide){guide.close();return 'fermé'}
  if(document.querySelector('.cardSheet')){document.querySelector<HTMLElement>('.cardSheet .sheetTools .dark')?.click();return 'fermé'}
  if(tableStep===s.step){spread(-1);return 'fermé'}
  if(drawer){D(false);return 'fermé'}
  if(lobby){lobbyBack.current();return !s.demo&&s.total>1&&(!s.host&&stop!=='invitation'||s.host&&stop==='reglages')?'question':'fermé'}
  if(end){home();return 'fermé'}
  if(intent==='nom'){clear();return 'fermé'}
  ask(true);return 'question'
 })
 // En partie, rien n'est perdu : on parle de pause, pas de départ. Au salon, la place est vraiment libérée, on le dit.
 const leaveBox=<div className="leaveVeil"><div className="leaveBox" role="alertdialog" aria-modal="true" aria-label={lobby?'Quitter la table':'Faire une pause'}>
 <strong>{lobby?'Quitter la table ?':'Une petite pause ?'}</strong><p>{lobby?'Ta place sera libérée.':'Ta place est gardée, tu retrouves la partie quand tu veux.'}</p>
 <div><button autoFocus disabled={pending} onClick={()=>ask(false)}>{lobby?'Rester':'Continuer'}</button><button className="dark" disabled={pending} onClick={()=>lobby?send('leave'):pause()}>{lobby?'Quitter':'Faire une pause'}</button></div></div></div>
 if(!s||!p)return <main className="cover"><div className="front">
 <Palace compact={!!mode}/>
 {mounted&&mode!=='create'&&<Guide key={mode} mode={mode}/>}
 {!mounted?<p>Ouverture du salon…</p>:!mode?<><p className="sub">Séance de spiritisme · 5 à 15 joueurs</p>
 {resume&&<button disabled={pending} onClick={()=>send('','',resume)}>Reprendre la partie</button>}
 <button className="checkIn" onClick={()=>M('create')}>Ouvrir une séance</button><button className="dark" onClick={()=>M('join')}>Rejoindre une séance</button><button className="link" onClick={()=>{music.start();send('join','Moi','',true)}}>Essayer en solo</button><a className="pcLink" href={'?test=5&mask='+mask}>Test PC · Joueurs côte à côte</a></>:<form onSubmit={e=>{e.preventDefault();if(mode==='create')music.start();else music.stop();send('join',name,mode==='join'?code:'')}}>
 {mode==='create'&&<Steps now="reglages"/>}
 <input required placeholder="Ton prénom" aria-label="Ton prénom" maxLength={12} value={name} onChange={e=>N(e.target.value)}/>
 {mode==='join'&&<input required aria-label="Code de la table" placeholder="Code de la table" maxLength={7} value={code} onChange={e=>C(e.target.value.trim().toUpperCase())}/>}
 {mode==='create'&&<><Count value={places} change={seats}/><Extensions mask={mask} change={configure} busy={pending}><button className="go" disabled={pending}>Créer la table</button></Extensions></>}
 {mode==='join'&&<button className="go" disabled={pending}>Rejoindre la table</button>}<button type="button" className="link" onClick={()=>{M('');E('')}}>Retour</button></form>}
 {err}<Install/><Rules mask={mask}/></div></main>
 const n=s.phase==='Nuit',v=s.phase==='Vote',nom=s.phase==='Nominations',talking=s.phase==='Discussion',def=s.phase==='Défense'
 const buttons=(op:string,valid:(i:number)=>boolean)=>{
 const list=op===intent?chosen:[],amount=op==='select'?s.needed:1
 const label=op==='nom'?'Nommer':op==='shot'?'Confirmer le tir sur':'Valider'
 const names=list.map(i=>s.roster[i].name).join(' et ')
 return <div className="picker">
 {op==='select'&&p.role===5&&<p>Tu peux te choisir et choisir les morts. Le résultat concerne la paire entière.</p>}
 <strong aria-live="polite">{list.length} / {amount} · {names||'Aucune cible'}</strong>
 <div className="targets">{s.roster.map((q,i)=>valid(i)&&<button type="button" key={i} aria-pressed={list.includes(i)} disabled={pending} onClick={()=>{
 I(op);select(list.includes(i)?list.filter(j=>j!==i):list.length===amount?[...list.slice(0,-1),i]:[...list,i])
 }}>{list.includes(i)?'✓ ':''}{q.name}{!q.alive&&<Dead/>}</button>)}</div>
 {op==='nom'&&list.length===1&&!s.roster[list[0]].alive&&<p role="status">{names} est déjà parmi les morts. Tu peux quand même proposer ce nom. Si le vote aboutit, personne d’autre ne sera exécuté aujourd’hui.</p>}
 <button className="submit" disabled={pending||list.length!==amount} onClick={()=>send(op,list.join(','))}>{list.length===amount?label+' '+names:'Choisis '+(amount-list.length)+' cible'+(amount-list.length>1?'s':'')}</button>
 {list.length>0&&<button className="dark" onClick={clear}>Effacer la sélection</button>}
 </div>}
 const dawn=s.phase==='Réveil'
 const nextLabel=dawn?'Passer au jour':talking?'Passer aux nominations':def?'Passer au vote':s.botNom?'Laisser un bot accuser quelqu’un':'Passer sans nommer'
 const unread=dawn&&p.alive&&readStep!==s.step&&!p.pass
 const sync=dawn&&s.masked&&!s.demo
 const pass=<div className="advance">
 <button className={p.pass?'dark':''} disabled={pending||s.paper&&dawn&&!p.paged||sync&&!s.go&&!p.pass} onClick={()=>talking&&s.masked&&!p.pass?(clear(),asking(s.step)):send('pass',p.pass?'no':'yes')}>{p.pass?'C’est noté ✓ · Annuler':sync&&!s.go?p.armed||readStep===s.step?'On attend tout le monde · '+s.armed+' / '+s.roster.length:'Ouvre d’abord ta carte':nextLabel}</button>
 <div className="progress" aria-live="polite">{talking&&s.masked&&!s.demo?<><span className="readyDots" aria-hidden="true">{s.roster.map((_,i)=><i key={i} className={i<s.readyCount?'on':''}/>)}</span>{s.readyCount} / {s.roster.length} {s.readyCount>1?'attendent':'attend'} les nominations{s.call<0?<small>À {Math.ceil(s.roster.length/2)}, il restera une minute pour revenir à table.</small>:null}</>:<>{s.readyCount} / {s.roster.length} ont confirmé{p.pass?' · En attente du groupe':''}</>}</div></div>
 const row=(q:View['roster'][number],i:number)=><div className="seat" key={i}><span>{i+1} · {q.name}{q.name===p.name?' (toi)':''}{!q.alive&&<Dead/>}</span><span>{lobby?(q.ready?'OK ✓':'En attente'):end?roles[q.role]:v?(q.hand?'Main levée':q.abstained?'Abstention':'—')+(q.counted?' ✓':''):q.alive?'En vie':q.ghost?'1 voix':'0 voix'}</span></div>
 const mine=!!(s.choices.length||s.actions.length)
 // Sans pouvoir à utiliser, on désigne un soupçon : même bouton, même panneau, mêmes gestes.
 const hunch=s.masked&&n&&!p.rode&&!mine
 const canAct=mine||hunch
 const page=()=>send('page',p.scene)
 const card=<><HoldCard key={scene} fresh={(n||dawn)&&s.turn===1&&(panel?panel.first:opening.current===scene)} preview={panel?.show} seat={panel?.seat} onChoose={canAct?()=>{clear();O(true)}:undefined} onRead={()=>{readAt(s.step);O(false);clear()}} extra={s.masked&&<SmileyBar send={i=>send('smiley',String(i))}/>}><Coin i={p.role}/><span className="arcTitle" data-camp={p.good?"bien":"mal"}>{cardName(p.role)}</span><h3>{roles[p.role]}</h3><b>{category(p.role)} · {p.good?'Bien':'Mal'}</b>
 {!p.alive&&<p className="gone"><Skull/>{p.undead?'Le cercle te croit parmi les morts, mais tu es toujours en jeu.':'Tu as rejoint les morts.'} {p.ghost?'Il te reste une voix.':'Tu as utilisé ta voix.'}</p>}
 <Clues notes={p.notes} people={s.roster.map(q=>q.name)} turn={s.turn} phase={s.phase} alive={p.alive}/>
 {!p.good&&!end&&<LoneEvil n={s.roster.length} role={p.role}/>}
 <Power i={p.role} privateCard/>
 {s.paper&&dawn&&<Gazette pages={p.pages} busy={pending} right={page} done={p.paged} more={false}/>}
 <PrivateGuide state={s}/>
 {p.role===10&&<p>Le jour, ouvre le menu ☰ → Tir du Briseur de sceaux et confirme ta cible.</p>}
 {n&&p.targets.length>0&&<p>Choix · {p.targets.join(', ')}</p>}
 <div className="cardLevels"><span>Joueur : {levelName(p.role)}</span><span>Table : {levels[impact[p.role]-1]}</span></div>
 </HoldCard>
 {open&&canAct&&<PrivateChoices close={()=>{O(false);clear()}}>
 {n&&s.masked?<NightPick key={p.scene+(s.actions[0]?.id||'')} s={s} send={send} pending={pending}/>:<>
 {s.actions?.map(q=><Action key={s.step+q.id+(q.id==='guess'?s.news.length:0)} q={q} s={s} send={send} pending={pending}/>)}
 {s.choices.length>0&&buttons('select',i=>s.choices.includes(i))}
 </>}
 </PrivateChoices>}
 {poll===s.step&&talking&&!p.pass&&<PrivateChoices close={()=>{asking(-1);clear()}}><div className="picker">
 <div className="choiceHead"><strong>{p.good?'Qui est le Démon, d’après toi\u00a0?':'Sur qui veux-tu faire peser les soupçons\u00a0?'}</strong><small>{!p.good&&'Tu ne nommes personne. '}Personne ne verra ta réponse. Si un nom sort du lot, la rumeur circulera.</small></div>
 <div className="targets">{s.roster.map((q,i)=><button type="button" key={i} aria-pressed={chosen[0]===i} disabled={pending||q.name===p.name} onClick={()=>select([i])}>{q.name}{!q.alive&&<Dead/>}</button>)}</div>
 <button className="submit" disabled={pending||!chosen.length} onClick={()=>send('whisper',String(chosen[0]))}>{chosen.length?'Valider':'Choisis un nom'}</button></div></PrivateChoices>}</>
 const voiceButton=<button className="link" aria-pressed={voice} disabled={!narrator} onClick={()=>{talk.current=!voice;V(!voice);if(!voice)speak(s.news.at(-1)||'Bienvenue au Mystique.');else window.speechSynthesis?.cancel()}}>Voix {voice?'✓':'○'}</button>
 const voiceOptions=<details className="voiceOptions"><summary>Voix du narrateur</summary>{narrator?<><label>Voix française<select value={narrator.voiceURI} onChange={e=>{speechSynthesis.cancel();setSpeaker(e.target.value);localStorage.setItem('hotelVoice',e.target.value)}}>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}</select></label>
 <label>Débit · {Math.round(rate*100)} %<input type="range" min=".75" max="1.25" step=".01" value={rate} onChange={e=>{setRate(+e.target.value);localStorage.setItem('hotelRate',e.target.value)}}/></label>
 <button className="dark" onClick={()=>speak('Minuit. Les portes du Mystique sont scellées. Esprits de cet hôtel, êtes-vous là ?',true)}>Écouter un extrait</button></>:<p>Aucune voix française disponible sur cet appareil.</p>}</details>
 const musicBox=!panel&&s.host&&<details className="musicBox" open={music.on||undefined}><summary>Musique de la séance</summary><MusicPanel music={music}/></details>
 const circle=<><h3>Grand salon</h3>{s.roster.map(row)}</>
 async function copy(what:'code'|'lien',text:string){try{await navigator.clipboard.writeText(text);link('');F(what);setTimeout(()=>F(c=>c===what?'':c),2500)}catch{link(text)}}
 // Seul à table, on sort directement. À plusieurs, un geste malheureux ne doit pas coûter la place.
 const exit=()=>s.demo||s.total<2?send('leave'):(ask(true),resetScroll())
 const quit=!panel&&(end||s.demo||lobby||error)&&<button className="link" onClick={()=>lobby?exit():home()}>{end?'Nouvelle partie':'Quitter la table'}</button>
 const setPlace=(n:number)=>send('place',String(n))
 // Test PC : une colonne par joueur, tout sur le même écran.
 if(lobby&&panel)return <main className="play">{err}<section><h2>{p.name}</h2>
 <Guide state={s} pc/>
 <Seating name={p.name} people={s.roster} size={s.places} busy={pending} choose={setPlace}/>
 <TravellerSheet size={s.places||Math.max(5,s.total)}/>
 <button disabled={pending||s.total!==s.places||s.roster.some(q=>!q.place)} onClick={()=>send('ready',s.layout)}>{p.ready?'C’est noté ✓ · Annuler':'C’est bon pour moi'}</button><Rules mask={s.mask}/></section></main>
 if(lobby){
 const at:Stop=s.host||stop==='invitation'?stop:'place'
 const back=()=>s.demo?exit():at==='place'&&s.host?move('invitation'):at==='place'?exit():at==='invitation'&&s.host?move('reglages'):at==='invitation'?move('place'):exit()
 lobbyBack.current=back
 const wait=waitingFor(s.roster,s.places,p.name)
 const levelChoice=(action:React.ReactNode)=><Extensions mask={s.mask} busy={pending} change={s.host?v=>send('extensions',String(v)):undefined}>{action}</Extensions>
 return <main className="play lobby">
 <LobbyBar title={hotel} back={back} busy={pending} music={s.host&&<button type="button" className={'link iconButton musicToggle'+(music.on?'':' off')} aria-pressed={music.on} aria-label={music.on?'Couper la musique':'Lancer la musique'} onClick={music.toggle}><Icon name="music"/></button>} menu={<button type="button" className="link iconButton" aria-expanded={drawer} aria-label={drawer?'Fermer le menu':'Menu'} onClick={()=>{D(!drawer);resetScroll()}}><Icon name={drawer?'close':'menu'}/></button>}/>
 {leaving&&leaveBox}
 {err}
 {drawer?<section className="drawer"><RoleGuide mask={s.mask}/><Install/><Guide state={s}/><TravellerSheet size={s.places||Math.max(5,s.total)}/>{musicBox}{voiceButton}{voiceOptions}<Rules mask={s.mask}/>{quit}</section>
 :s.demo?<section><h2>Partie d’essai</h2><p>Les six autres joueurs sont simulés.</p>{levelChoice(<><label>Rôle à tester<select value={s.practice} disabled={pending} onChange={e=>send('practice',e.target.value)}><option value="-1">Au hasard</option>{roles.map((r,i)=>available(s.mask).includes(i)&&<option key={i} value={i}>{r} · {levelName(i)}</option>)}</select></label>
 <button className="go" disabled={pending} onClick={()=>send('ready',s.layout)}>Commencer</button></>)}</section>
 :at==='reglages'?<><Steps now={at}/><section><h2>Réglages de la table</h2>
 <Count value={s.places} min={s.total} busy={pending} change={n=>send('capacity',String(n))}/>{levelChoice(<>{s.roster.some(q=>q.ready)&&<small>Un changement annule les confirmations déjà données.</small>}
 <button className="go" disabled={pending} onClick={()=>move('invitation')}>Continuer</button></>)}</section></>
 :at==='invitation'?<>{s.host&&<Steps now={at}/>}<section className="invite"><h2>Invite ta table</h2><p>Chacun scanne avec l’appareil photo, ou entre le code.</p>
 <QR url={url}/>
 <button className="roomCode" aria-label={'Copier le code '+s.room.split('').join(' ')} onClick={()=>copy('code',s.room)}><b>{s.room}</b><span>{copied==='code'?'Copié ✓':<><Icon name="copy"/>Copier</>}</span></button>
 <button className="link" onClick={()=>copy('lien',url)}>{copied==='lien'?'Lien copié ✓':'Copier le lien d’invitation'}</button>
 {fallback&&<input readOnly aria-label="À copier à la main" value={fallback} onFocus={e=>e.target.select()}/>}
 <Arrivals people={s.roster} size={s.places}/>
 {s.host&&music.on&&<small>La musique sort de ce téléphone. Relie-le à l’enceinte et garde l’écran allumé.</small>}
 <button className="go" onClick={()=>move('place')}>{s.roster.find(q=>q.name===p.name)?.place?'Revenir à ma place':'Choisir ma place'}</button></section></>
 :<>{s.host&&<Steps now={at}/>}<section><h2>Ta place à table</h2><p>Mettez-vous d’accord sur la place 1, puis comptez dans le sens des aiguilles d’une montre.</p>
 <Seating slim name={p.name} people={s.roster} size={s.places} busy={pending} choose={setPlace}/>
 <button className={p.ready?'dark':'go'} disabled={pending||s.total<5||s.total!==s.places||s.roster.some(q=>!q.place)} onClick={()=>send('ready',s.layout)}>{p.ready?'C’est noté ✓ · Annuler':'C’est bon pour moi'}</button>
 {wait&&<p className="waiting" role="status">{wait}</p>}
 {s.host&&s.total>=5&&s.total<s.places&&<button className="dark" disabled={pending} onClick={()=>send('capacity',String(s.total))}>Jouer à {s.total}</button>}
 {!s.host&&<button className="link" onClick={()=>move('invitation')}>Inviter quelqu’un</button>}</section></>}
 </main>
 }
 const dayNote=s.news.at(-1)||'',table=tableStep===s.step
 const title=talking?'Jour '+s.turn:dawn?'Réveil '+s.turn:n?'Nuit '+s.turn:s.phase
 return <main className={'stage '+(n?'moon':dawn?'sun dawn':end?'moon':'sun')+(!p.alive&&!end?' departed':'')} key={scene}>
 {err}{leaving&&leaveBox}
 <div className="topbar"><div className="stagebar"><div className="stageTitle"><strong>{title}</strong><small>{s.demo?'Démo · ':''}{s.roster.filter(q=>q.alive).length} / {s.roster.length} en vie</small></div>
 <MiniTable people={s.roster} name={p.name} nom={v||def?s.nom:''} vote={v} day={!n} open={table} toggle={()=>spread(table?-1:s.step)}/>
 <button aria-expanded={drawer} className="link iconButton" aria-label={drawer?'Fermer le menu':'Menu'} onClick={()=>{D(!drawer);O(false);clear()}}><Icon name={drawer?'close':'menu'}/></button></div>
 <Salon people={s.roster} name={p.name} title={title} nom={v||def?s.nom:''} vote={v} day={!n} open={table} close={()=>spread(-1)}/></div>
 {drawer?<section className="drawer"><RoleGuide mask={s.mask} hide={()=>O(false)}/>
 {!panel&&<Install/>}
 <TownSquare people={s.roster} name={p.name}/>
 <TravellerSheet size={s.roster.length}/>
 <Guide state={s} pc={!!panel}/>
  {(def||talking||nom||v)&&p.alive&&!p.shot&&<details><summary>Tir du Briseur de sceaux</summary><p>Choisis une cible puis confirme. Le tir sera annoncé à tous. Exemple fictif : Iris tire sur Lou. Si Lou survit, Iris a pu bluffer ou simplement manquer le Démon. Seul le vrai Briseur de sceaux peut tuer, les autres peuvent bluffer. Même raté, le tir est dépensé.</p>{buttons('shot',()=>true)}</details>}

 {musicBox}{!panel&&voiceButton}{!panel&&voiceOptions}
 {s.votes?.length>0&&<details><summary>Historique des votes</summary><VoteMap votes={s.votes} roster={s.roster}/></details>}
 <details><summary>Journal de la séance</summary>{s.news.map((x,i)=><p key={i}>{typo(x)}</p>)}</details>
 <Rules mask={s.mask}/>{quit}{!panel&&!quit&&<button className="link" onClick={pause}>Retour à l’accueil · ta place est gardée</button>}</section>
 :<div className="phaseContent">
 <h2 className="screenTitle">{title}</h2>
 {!p.alive&&!end&&<div className="ghostBanner" role="status"><Skull/><div><strong>Tu as rejoint les morts</strong><p>Tu peux parler et gagner avec ton équipe. {p.ghost?'Il te reste une voix pour toute la partie.':'Tu as utilisé ta dernière voix.'}</p></div></div>}
 <Guide state={s} pc={!!panel}/>
 {talking?<><Headline text={s.morning||dayNote}/>{!dayNote.startsWith('Phase jour.')&&dayNote!==s.morning&&<p>{dayNote}</p>}{s.plea>=0&&(s.call>=0?<Gather key={'retour'+s.step} left={s.call} end={()=>void send()}/>:<Candles key={s.step} elapsed={s.plea} count={Math.max(1,s.total-2)} text={'Une bougie par minute, '+(s.total>3?s.total-2+' conseillées':'une seule conseillée')+' à '+s.total+' vivants. Juste pour se repérer.'}/>)}{pass}{s.turn===1?<p className="alliesLine">{alliesRule(s.roster.length)}</p>:s.masked&&<p className="hint">Des smileys t’attendent sous ta carte.</p>}</>:
 end?<><Headline text={dayNote}/>{circle}{s.masked&&<Story people={s.roster} votes={s.votes||[]}/>}{s.masked&&<Prizes people={s.roster} paper={s.paper}/>}{quit}</>:
 <>
 {(n||dawn)&&<>
 {s.turn>1&&n&&!p.rode&&<Headline text={s.news.filter(x=>x.startsWith('Aucune exécution')||x.startsWith('On exécute ')).at(-1)||''}/>}
 {n&&!s.masked&&<p>Le cercle fait silence. Consulte ta carte en privé et vérifie si un esprit te répond.</p>}
 {n&&s.masked&&<>
 {p.rode?s.paper?<Gazette pages={p.pages} busy={pending} right={page} done={p.paged}/>:<p>Ton choix est fait. Garde le silence, le jour se lève quand tout le monde a choisi.</p>:<p>Fais monter la cabine, lis ta carte et touche « Faire mon choix ». Tout le monde touche {s.slots===3?'trois':'deux'} noms, puis valide en même temps.</p>}
 <div className="progress" aria-live="polite">{s.aboard} / {s.roster.length} sont prêts pour le réveil.{p.rode&&(p.paged||!s.paper)?' Garde un œil sur ta carte.':''}</div>
 {s.turn===1&&<Allies n={s.roster.length}/>}
 </>}
 {s.paper&&dawn?!p.paged&&<p>Ouvre ta carte. Tes indices et une page de la gazette t’y attendent.</p>:unread&&<p>Tes indices de la nuit sont sur ta carte.</p>}
 {dawn&&pass}
 </>}
 {(def||nom||v)&&<>
 <div className="score"><span>{s.total} vivants</span><em>✦</em><span>{v?'Vote sur '+s.nom:'Jour '+s.turn}</span></div>
 {s.news.slice(nom&&s.nom&&!s.votes?.length?-2:-1).flatMap(x=>x.split(/ (?=Les bruits de couloir)/)).map((x,i)=><Headline key={i} text={x}/>)}
  {def&&s.plea>=0&&<Candles key={s.step} elapsed={s.plea} count={CANDLES} text={(s.nom===p.name?'C’est à toi de te défendre.':'La parole est à '+s.nom+'.')+' Une bougie par minute, juste pour se repérer.'}/>}
  {v&&s.demo&&<>
 {p.counted||!p.alive&&!p.ghost?<><p>{p.counted?'Ton tour est déjà passé.':'Tu as déjà utilisé ta dernière voix.'}</p>
 <button disabled={pending} onClick={()=>send('ballot','no')}>Voir le résultat</button></>:<>
 {!p.alive&&<p>Il te reste une voix. Si tu t’abstiens, tu la gardes.</p>}
 <button disabled={pending} onClick={()=>send('ballot','yes')}>{p.alive?'Voter pour l’exécution de ':'Utiliser ma dernière voix contre '}{s.nom}</button>
 <button className="dark" disabled={pending} onClick={()=>send('ballot','no')}>M’abstenir</button></>}
 <p>Seuil · {Math.ceil(s.total/2)} voix</p>{s.roster.map(row)}</>}
 {v&&!s.demo&&<>{!panel&&<p>Prochaine voix · {s.next} · {Math.max(0,Math.ceil((s.delay+until.current-s.remaining-now)/1000))} s</p>}
 <button disabled={pending||p.counted||!p.alive&&!p.ghost} onClick={()=>send('hand')}>{p.counted?(p.hand?'Voix comptée':'Abstention'):!p.alive&&!p.ghost?'Voix épuisée':p.hand?'Baisser la main':p.alive?'Lever la main':'Utiliser mon dernier vote'}</button>
 {!p.counted&&(p.alive||p.ghost)&&<button className="dark" aria-pressed={p.pass} disabled={pending||p.pass} onClick={()=>send('abstain')}>{p.pass?'Abstention ✓':'M’abstenir'}</button>}
 <p>{s.roster.filter(q=>q.counted&&q.hand).length} voix comptées · seuil {Math.ceil(s.total/2)}</p>{s.roster.map(row)}</>}
 {nom&&<><p>Seuil · {Math.ceil(s.total/2)} voix. {s.high?s.block?s.block+' en tête avec '+s.high+' voix.':'Égalité à '+s.high+' voix.':'Aucune exécution prévue.'}</p>
 {p.alive&&<p>{p.nominated?'Tu as déjà nommé quelqu’un aujourd’hui. Tu pourras recommencer demain.':'Tu peux nommer une seule personne par jour.'}</p>}
 {p.alive&&!p.nominated&&<><button aria-expanded={intent==='nom'} onClick={()=>{clear();if(intent!=='nom')I('nom')}}>{intent==='nom'?'Annuler la nomination':'Nommer une personne'}</button>{intent==='nom'&&buttons('nom',i=>!s.roster[i].accused)}</>}</>}

 {/* « Passer » reste collé à « Nommer » : nommer n'est jamais obligatoire. Le schéma du dernier vote vient après. */}
 {nom&&s.botNom&&<button disabled={pending} onClick={()=>send('skip')}>Passer sans nommer</button>}
 {!v&&pass}
 {nom&&s.votes?.at(-1)?.day===s.turn&&intent!=='nom'&&<VoteMap votes={s.votes} roster={s.roster}/>}
 </>}
 </>}
 {s.paper&&!n&&!dawn&&!end&&<details className="pastime"><summary>Lire la gazette de l’hôtel</summary><Gazette pages={p.pages} busy={pending} right={page}/></details>}
 </div>}
 {toast&&<div className="callToast" role="status">{toast}</div>}
 {tally&&ballots>0&&<button type="button" className="tally" onClick={()=>reveal(false)}><VoteMap votes={s.votes.slice(-1)} roster={s.roster}/><span className="tallyHint">Touche la table pour continuer</span></button>}
 {!end&&<div className="cardDock">{card}</div>}
 <SmileySky list={s.smileys}/>
 </main>
}

// Le test survit à un rechargement de la page : sans ça, les rôles sont redistribués sans prévenir.
const testKey='mystiqueTest'
const shape=(t:ReturnType<typeof testTable>)=>Object.keys(t).join()+Object.keys(t.players[0]).join()
function savedTest(){
 try{
  const s=JSON.parse(sessionStorage.getItem(testKey)||'')
  if(s.query===location.search&&s.table.lab&&shape(s.table)===shape(testTable(5,0)))return s.table as ReturnType<typeof testTable>
 }catch{}
}
function Simulator(){
 const [saved]=useState(savedTest)
 const url=new URLSearchParams(location.search)
 const [size,resize]=useState(()=>saved?.players.length??Math.max(5,Math.min(15,Math.trunc(Number(url.get('test'))||5))))
 const [mask,configure]=useState(()=>saved?.mask??Number(url.get('mask')??4))
 const [table,update]=useState(()=>saved??testTable(size,mask,url.has('places')))
 useEffect(()=>{try{sessionStorage.setItem(testKey,JSON.stringify({query:location.search,table}))}catch{}},[table])
 const [round,reset]=useState(0)
 const [config,settings]=useState(false)
 const [player,showPlayer]=useState(false)
 const music=useMusic(momentOf(table.phase,table.news.at(-1)))
 const [revealedStep,showRoles]=useState(-1)
 const views=localViews(table),first=views[0]
 const opening=useRef(-1)
 if(first.phase==='Salon')opening.current=-1
 else if(opening.current<0)opening.current=first.step
 const show=revealedStep===first.step
 useEffect(()=>{
  const hide=()=>showRoles(-1)
  window.addEventListener('blur',hide)
  window.addEventListener('keydown',escape)
  function escape(e:KeyboardEvent){if(e.code==='Escape')hide()}
  return ()=>{window.removeEventListener('blur',hide);window.removeEventListener('keydown',escape)}
 },[])
 const move=(i:number,op:string,value='')=>{
 const copy=structuredClone(table)
 const message=localMove(copy,i,op,value,first.step)
 update(copy)
 return message
 }
 function start(place=false){
 showRoles(-1);opening.current=-1;update(testTable(size,mask,place));reset(r=>r+1);settings(false)
 history.replaceState(null,'','?test='+size+'&mask='+mask+(place?'&places=1':''))
 }
 const ready=['Salon','Réveil','Discussion','Défense','Nominations'].includes(table.phase)
 function everyone(){
 const copy=structuredClone(table)
 if(copy.phase==='Salon'){
 for(const player of [...copy.players])if(!player.ready)run(copy,player.key,'ready',first.layout,first.step)
 }else for(const [i,p] of copy.players.entries())if(!p.pass&&copy.step===first.step)localMove(copy,i,'pass','yes',first.step)
 update(copy)
 }
 return <div className="lab">
 <div className="labbar"><a href="/" onClick={()=>{try{sessionStorage.removeItem(testKey)}catch{}}}>‹ Accueil</a><strong>Test PC · {views.length} joueurs</strong>
 <button className="dark" onClick={()=>{resize(views.length);configure(table.mask);settings(!config)}}>{config?'‹ Retour':'Nouvelle partie'}</button>
 <button className="dark" aria-pressed={show} disabled={config||table.phase==='Salon'||table.phase==='Épilogue'} onClick={()=>showRoles(show?-1:first.step)}>{show?'Masquer les rôles':'Afficher les rôles'}</button>
 <button className="dark" aria-expanded={player} onClick={()=>showPlayer(!player)}>♪ Musique</button>
 {ready&&<button disabled={table.phase==='Salon'&&table.players.some(p=>!p.place)||views.some(v=>v.actions.some(q=>q.id==='last'))} onClick={everyone}>{table.phase==='Nominations'?'Tous passent':'Tout le monde confirme'}</button>}
 {table.phase==='Vote'&&<button onClick={()=>move(0,'countAll')}>Compter les voix</button>}</div>
 {player&&<div className="labMusic"><MusicPanel music={music} wide/></div>}
 {config?<section className="labConfig"><button type="button" className="link backLink" onClick={()=>settings(false)}>‹ Retour à la partie</button><h2>Nouvelle partie</h2><label>Joueurs<select value={size} onChange={ev=>resize(Number(ev.target.value))}>{Array.from({length:11},(_,i)=><option key={i}>{i+5}</option>)}</select></label>
 <Extensions mask={mask} change={configure} busy={false}/><button onClick={()=>start(true)}>Choisir les places</button><button className="dark" onClick={()=>start()}>Remplacer la partie et distribuer</button></section>:
 <><div className="labHelp">{table.phase==='Vote'?'Chaque joueur lève la main ou s’abstient. La dernière réponse clôt le vote. « Compter les voix » le clôt tout de suite.': 'Sans bots · Chaque téléphone défile séparément. « Nouvelle partie » redistribue les rôles.'}</div>
 <div className="boards" key={round+':'+first.step}>{views.map((v,i)=>{
 const active=v.phase==='Nuit'?!v.me.rode:show&&v.actions.some(q=>q.id==='last')
 return <div className={'board'+(active?' active':'')} key={i}>
 <div className="phoneShell"><div className="phoneGlass"><div className="phoneNotch" aria-hidden="true"><i/></div><div className="seatTitle"><strong>{table.phase==='Salon'?(v.roster[i].place||'—'):i+1} · {v.me.name}{!v.me.alive&&<Dead/>}</strong>
 <span>{active?'À toi':v.phase==='Vote'?v.me.hand?'✓ Pour':v.me.pass?'✓ Abstention':'—':v.phase!=='Nuit'&&v.me.pass?'✓ OK':''}</span>
 </div>
 <div className="screen"><Player panel={{first:opening.current===v.step,seat:i,show,view:v,move:(op,value)=>move(i,op,value)}}/></div><div className="phoneHome" aria-hidden="true"/></div></div></div>
 })}</div></>}
 </div>
}
