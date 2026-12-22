// Musique du Mystique : un seul thème, huit arrangements.
// Tous les morceaux sont au même tempo et sur la même grille de 16 mesures.
// Changer de moment garde donc la mesure : un simple fondu suffit, jamais une coupure.
export const BPM=104,BAR=3*60/BPM,FORM=16
// Chaque fichier déborde d'une demi-seconde de part et d'autre de sa boucle, pour que la couture soit inaudible.
const PAD=.5
export type Moment='salon'|'nuit'|'reveil'|'discussion'|'nominations'|'vote'|'bien'|'mal'
export const MOMENTS:Record<Moment,{nom:string,style:string,bars:number,level:number,next?:Moment}>={
 salon:{nom:'Salon',style:'Ascenseur',bars:32,level:.5,next:'nuit'},
 nuit:{nom:'Nuit',style:'Comptine',bars:48,level:.5,next:'reveil'},
 reveil:{nom:'Réveil',style:'Cloches',bars:32,level:.5,next:'discussion'},
 // Bien plus bas que les autres : on doit pouvoir se parler.
 discussion:{nom:'Discussion',style:'Petit jazz',bars:48,level:.2,next:'nominations'},
 nominations:{nom:'Nominations et défense',style:'Épique',bars:32,level:.55,next:'vote'},
 vote:{nom:'Vote',style:'Martial',bars:48,level:.8,next:'nominations'},
 bien:{nom:'Victoire du Bien',style:'Lever du jour',bars:32,level:.75},
 mal:{nom:'Victoire du Mal',style:'Orgue',bars:32,level:.75}
}
export function momentOf(phase:string,lastNews=''):Moment|null{
 if(phase==='Épilogue')return lastNews.includes('Victoire du Mal')?'mal':'bien'
 // Le « Dernier regard » est affiché comme la nuit : la musique ne doit rien trahir.
 return ({Salon:'salon',Nuit:'nuit','Dernier regard':'nuit',Réveil:'reveil',Discussion:'discussion',Nominations:'nominations',Défense:'nominations',Vote:'vote'} as Record<string,Moment>)[phase]??null
}
// Où entrer dans le morceau pour tomber sur la même mesure du thème que celui qui s'en va.
export const entry=(bar:number)=>PAD+(bar%FORM)*BAR
export const nextBar=(elapsed:number)=>Math.max(0,Math.ceil(elapsed/BAR-1e-6))

type Voice={source:AudioBufferSourceNode,gain:GainNode}
export class Music{
 private out:GainNode;private ducker:GainNode
 private files=new Map<Moment,Promise<AudioBuffer>>()
 private voice:Voice|null=null;private origin=-1;private wanted:Moment|null=null
 constructor(public ctx:AudioContext,volume:number,private base='/musique/'){
  this.out=ctx.createGain();this.out.gain.value=volume;this.ducker=ctx.createGain()
  this.out.connect(this.ducker).connect(ctx.destination)
 }
 private load(id:Moment){
  let file=this.files.get(id)
  if(!file){
   file=fetch(this.base+id+'.mp3').then(r=>{if(!r.ok)throw Error('Musique introuvable.');return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b))
   file.catch(()=>this.files.delete(id))
  }
  // Le plus récent en dernier. On n'en garde que trois en mémoire, un téléphone n'en veut pas plus.
  this.files.delete(id);this.files.set(id,file)
  for(const old of [...this.files.keys()].slice(0,-3))this.files.delete(old)
  return file
 }
 async play(id:Moment,fade=3){
  if(id===this.wanted)return
  this.wanted=id
  let buffer:AudioBuffer
  try{buffer=await this.load(id)}catch(e){if(this.wanted===id)this.wanted=null;throw e}
  if(this.wanted!==id||this.ctx.state==='closed')return // on a changé d'avis pendant le chargement
  const {bars,level,next}=MOMENTS[id],now=this.ctx.currentTime+.08
  if(this.origin<0)this.origin=now
  const bar=nextBar(now-this.origin),at=this.origin+bar*BAR,first=!this.voice
  if(first)fade=1
  const gain=this.ctx.createGain(),source=this.ctx.createBufferSource()
  source.buffer=buffer;source.loop=true;source.loopStart=PAD;source.loopEnd=PAD+bars*BAR
  source.connect(gain).connect(this.out)
  const curve=(from:number,to:number)=>Float32Array.from({length:33},(_,i)=>{const x=i/32*Math.PI/2;return from*Math.cos(x)+to*Math.sin(x)})
  gain.gain.value=0;gain.gain.setValueCurveAtTime(curve(0,level),at,fade)
  source.start(at,entry(bar))
  if(this.voice)this.leave(this.voice,at,fade)
  this.voice={source,gain}
  if(next)void this.load(next).catch(()=>{})
 }
 private leave({source,gain}:Voice,at:number,fade:number){
  const g=gain.gain
  // Un fondu d'entrée peut être en cours : on repart de là où il en est.
  if('cancelAndHoldAtTime' in g)g.cancelAndHoldAtTime(at)
  else{const v=(g as AudioParam).value;(g as AudioParam).cancelScheduledValues(0);(g as AudioParam).setValueAtTime(v,this.ctx.currentTime)}
  gain.gain.setTargetAtTime(0,at,fade/4)
  source.stop(at+fade*1.6)
 }
 duck(on:boolean){this.ducker.gain.setTargetAtTime(on?.3:1,this.ctx.currentTime,.25)}
 volume(v:number){this.out.gain.setTargetAtTime(v,this.ctx.currentTime,.05)}
 stop(){
  this.wanted=null;this.volume(0)
  setTimeout(()=>void this.ctx.close().catch(()=>{}),500)
 }
}
