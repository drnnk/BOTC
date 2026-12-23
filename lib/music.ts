// Musique du Mystique : un seul thème, huit arrangements.
// Tous les morceaux sont au même tempo et sur la même grille de 16 mesures.
// Changer de moment garde donc la mesure et la note : un fondu enchaîné suffit, jamais une coupure.
export const BPM = 104,
  BAR = (3 * 60) / BPM,
  FORM = 16
// Chaque fichier déborde d'une demi-seconde de part et d'autre de sa boucle, pour que la couture soit inaudible.
const PAD = 0.5
export type Moment = 'salon' | 'nuit' | 'reveil' | 'discussion' | 'nominations' | 'vote' | 'bien' | 'mal'
export const MOMENTS: Record<Moment, {nom: string; style: string; bars: number; level: number; next?: Moment}> = {
  salon: {nom: 'Salon', style: 'Ascenseur', bars: 32, level: 0.5, next: 'nuit'},
  nuit: {nom: 'Nuit', style: 'Comptine', bars: 48, level: 0.5, next: 'reveil'},
  reveil: {nom: 'Réveil', style: 'Cloches', bars: 32, level: 0.5, next: 'discussion'},
  // Bien plus bas que les autres : on doit pouvoir se parler.
  discussion: {nom: 'Discussion', style: 'Petit jazz', bars: 48, level: 0.3, next: 'nominations'},
  nominations: {nom: 'Nominations et défense', style: 'Épique', bars: 32, level: 0.55, next: 'vote'},
  vote: {nom: 'Vote', style: 'Martial', bars: 48, level: 0.8, next: 'nominations'},
  bien: {nom: 'Victoire du Bien', style: 'Lever du jour', bars: 32, level: 0.75},
  mal: {nom: 'Victoire du Mal', style: 'Orgue', bars: 32, level: 0.75}
}
export function momentOf(phase: string, lastNews = ''): Moment | null {
  if (phase === 'Épilogue') return lastNews.includes('Victoire du Mal') ? 'mal' : 'bien'
  // Le « Dernier regard » est affiché comme la nuit : la musique ne doit rien trahir.
  return (
    (
      {
        Salon: 'salon',
        Nuit: 'nuit',
        'Dernier regard': 'nuit',
        Réveil: 'reveil',
        Discussion: 'discussion',
        Nominations: 'nominations',
        Défense: 'nominations',
        Vote: 'vote'
      } as Record<string, Moment>
    )[phase] ?? null
  )
}
// Où entrer dans le morceau pour tomber sur la même note du thème que celui qui s'en va.
export const BEAT = 60 / BPM
export const entry = (beat: number) => PAD + (beat % (FORM * 3)) * BEAT
export const nextBeat = (elapsed: number) => Math.max(0, Math.ceil(elapsed / BEAT - 1e-6))
// Fondu enchaîné à puissance constante : l'un descend exactement comme l'autre monte, jamais de creux.
export const fadeIn = (x: number) => Math.sin((x * Math.PI) / 2),
  fadeOut = (x: number) => Math.cos((x * Math.PI) / 2)
const curve = (f: (x: number) => number) => Float32Array.from({length: 65}, (_, i) => f(i / 64))
const major = (id: Moment) => id === 'salon' || id === 'bien'
// Majeur contre mineur, ça frotte : on passe plus vite de l'un à l'autre.
export const fadeTime = (from: Moment | null, to: Moment) => (!from ? 1 : major(from) === major(to) ? 4.5 : 2.2)

type Voice = {id: Moment; source: AudioBufferSourceNode; exit: GainNode}
export class Music {
  private out: GainNode
  private ducker: GainNode
  private hush: GainNode
  private nap: ReturnType<typeof setTimeout> | undefined
  private files = new Map<Moment, Promise<ArrayBuffer>>()
  private decoded = new Map<Moment, Promise<AudioBuffer>>()
  private voice: Voice | null = null
  private origin = -1
  private wanted: Moment | null = null
  constructor(
    public ctx: AudioContext,
    volume: number,
    private base = '/musique/'
  ) {
    this.out = ctx.createGain()
    this.out.gain.value = volume
    this.ducker = ctx.createGain()
    this.hush = ctx.createGain()
    this.out.connect(this.ducker).connect(this.hush).connect(ctx.destination)
  }
  private fetch(id: Moment) {
    let file = this.files.get(id)
    if (!file) {
      file = fetch(this.base + id + '.mp3').then(r => {
        if (!r.ok) throw Error('Musique introuvable.')
        return r.arrayBuffer()
      })
      this.files.set(id, file)
      file.catch(() => this.files.delete(id))
    }
    return file
  }
  private load(id: Moment) {
    const buffer = this.decoded.get(id) ?? this.fetch(id).then(b => this.ctx.decodeAudioData(b.slice(0)))
    buffer.catch(() => this.decoded.delete(id))
    // Le plus récent en dernier. Trois morceaux décodés au plus, un téléphone n'en veut pas davantage.
    this.decoded.delete(id)
    this.decoded.set(id, buffer)
    for (const old of [...this.decoded.keys()].slice(0, -3)) this.decoded.delete(old)
    return buffer
  }
  async play(id: Moment) {
    if (id === this.wanted) return
    this.wanted = id
    let buffer: AudioBuffer
    // L'ancien morceau continue tant que le nouveau n'est pas prêt.
    try {
      buffer = await this.load(id)
    } catch (e) {
      if (this.wanted === id) this.wanted = this.voice?.id ?? null
      throw e
    }
    if (this.wanted !== id || this.voice?.id === id || this.ctx.state === 'closed') return
    const {bars, level, next} = MOMENTS[id],
      now = this.ctx.currentTime + 0.06
    if (this.origin < 0) this.origin = now
    const beat = nextBeat(now - this.origin),
      at = this.origin + beat * BEAT,
      fade = fadeTime(this.voice?.id ?? null, id)
    // Une manette pour l'entrée, une autre pour la sortie : elles ne se gênent jamais.
    const source = this.ctx.createBufferSource(),
      enter = this.ctx.createGain(),
      exit = this.ctx.createGain()
    source.buffer = buffer
    source.loop = true
    source.loopStart = PAD
    source.loopEnd = PAD + bars * BAR
    source.connect(enter).connect(exit).connect(this.out)
    enter.gain.value = 0
    enter.gain.setValueCurveAtTime(
      curve(x => level * fadeIn(x)),
      at,
      fade
    )
    source.start(at, entry(beat))
    if (this.voice) {
      this.voice.exit.gain.setValueCurveAtTime(curve(fadeOut), at, fade)
      this.voice.source.stop(at + fade + 0.05)
    }
    this.voice = {id, source, exit}
    if (next) void this.load(next).catch(() => {})
    // Le reste arrive en tâche de fond, pour que chaque changement soit immédiat.
    for (const other of Object.keys(MOMENTS) as Moment[]) void this.fetch(other).catch(() => {})
  }
  duck(on: boolean) {
    this.ducker.gain.setTargetAtTime(on ? 0.3 : 1, this.ctx.currentTime, 0.25)
  }
  volume(v: number) {
    this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }
  // Appli réduite ou écran éteint : silence. Le morceau reste où il en est et reprend au retour, en douceur.
  sleep() {
    clearTimeout(this.nap)
    this.hush.gain.cancelScheduledValues(this.ctx.currentTime)
    this.hush.gain.setTargetAtTime(0, this.ctx.currentTime, 0.025)
    this.nap = setTimeout(() => void this.ctx.suspend().catch(() => {}), 120)
  }
  awake() {
    clearTimeout(this.nap)
    void this.ctx.resume().catch(() => {})
    this.hush.gain.cancelScheduledValues(this.ctx.currentTime)
    this.hush.gain.setTargetAtTime(1, this.ctx.currentTime, 0.3)
  }
  stop() {
    clearTimeout(this.nap)
    this.wanted = null
    this.volume(0)
    setTimeout(() => void this.ctx.close().catch(() => {}), 500)
  }
}
