// L'état d'une partie : ce qui est enregistré dans la base, et les questions simples qu'on peut lui poser.
// Attention : une partie en cours survit à une mise en ligne. Ajouter un champ est sans danger, en renommer un casse les parties ouvertes.
import {category, isGood, validMask} from '../script'
import type {Mind} from './bots'

type Extra = {
  good?: boolean // camp actuel, s’il a changé
  ability?: number // pouvoir emprunté
  used?: boolean // pouvoir unique déjà dépensé
  last?: number // cible de la nuit précédente
  drunk?: number // ivre jusqu’à cette nuit comprise
  permanent?: boolean // ivre pour toujours
  kept?: boolean // garde son pouvoir après la mort
  hidden?: boolean // passe pour mort, mais joue encore
  charged?: boolean // triple attaque prête
  previous?: number[]
  child?: number // petit-enfant
  twin?: number // double hostile
  publicChoice?: number // doit désigner quelqu’un devant tous
  acted?: number
  guesses?: number
  guessCount?: number
  claim?: number
  seen?: number
  notice?: number
  insane?: number // rôle à prétendre être
  source?: number
  curse?: number
  fresh?: number // nuit où ce rôle a été reçu
}

type ExtraState = {
  before: boolean[] // qui était en vie au coucher
  queue: number[] // qui doit encore jouer, dans l’ordre
  law: number // protégé de l’exécution
  curse: number // meurt s’il nomme
  inn: number[] // protégés de la nuit
  poison: number // poison du Créancier
  ban: number // Démon empêché de tuer
  goon: boolean
  fang: boolean
  dayDeath: boolean
  outDeath: boolean
  final: number // le dernier jour, quand il y en a un
  barber: boolean
  gossip: boolean
  moon: number[] // mourront à la fin de la nuit
  woke: number[] // réveillés cette nuit
  wrong: number[] // pouvoirs perturbés
  nightDead: number[]
  saved: number[]
  delayed: boolean // une désignation publique est attendue
  ended?: boolean
  plan?: Record<number, Plan> // choix préparés, joués ensuite dans l’ordre
  open?: boolean // tout le monde a choisi, la nuit se joue
}

type Plan = {id: string; targets: number[]; option: string; skip: boolean}

export function seat(key: string, name: string, bot = false) {
  return {
    place: 0, // numéro de siège
    extra: {} as Extra,
    key,
    name,
    bot,
    ready: bot,
    role: -1, // son vrai rôle
    shown: -1, // le rôle qu’il croit avoir
    alive: true,
    ghost: true, // sa dernière voix de mort
    notes: [] as string[],
    targets: [] as number[],
    shot: false, // tir de Briseur de sceaux dépensé
    virgin: false, // Diadème scellé déjà déclenché
    accused: false, // déjà nommé aujourd’hui
    nominated: false, // a déjà nommé quelqu’un aujourd’hui
    hand: false, // main levée au vote
    counted: false, // voix comptée
    pass: false, // a confirmé
    rode: 0, // dernière nuit où son choix est fait
    paged: '', // gazette lue
    pages: 0,
    hunches: 0, // soupçons de la nuit
    hits: 0, // dont justes
    tally: null as [number, number] | null, // soupçons et réussites d'avant cette nuit, pour pouvoir annuler
    mind: null as Mind | null, // ce que pense un bot, à une table à plusieurs
    whisper: -1, // nom soufflé avant les nominations
    armed: '', // prêt pour cet écran
    smiled: 0, // début de la rafale de smileys
    burst: 0, // smileys déjà partis dans cette rafale
    smiles: [] as number[],
    path: [] as {t: number; k: 'n' | 'j'; w: number[]; d: boolean; e: boolean}[] // chaque soupçon, pour le bilan de fin
  }
}

export type Player = ReturnType<typeof seat>

export function game(demo = false, mask = 0, places = 0) {
  return {
    places, // nombre de sièges choisi par l’hôte
    ext: null as ExtraState | null, // présent aux niveaux supérieurs seulement
    demo,
    mask: validMask(mask) ? mask : 0, // rôles possibles, voir script.ts
    foolUsed: false,
    minionNom: false, // un Adepte a nommé
    demonVote: false, // un Démon a voté
    votes: [] as {day: number; target: number; voters: number[]}[],
    players: [] as Player[],
    phase: 'Salon',
    step: 0, // change à chaque nouvel écran
    turn: 0, // numéro de la nuit et du jour
    news: [] as string[],
    poison: -1,
    guard: -1,
    master: -1, // maître du Porte-Clef
    red: -1, // fausse piste de la Sélénite
    executed: -1,
    dead: -1, // mort de la nuit
    block: -1, // en tête du vote
    high: 0, // avec combien de voix
    nom: -1, // la personne accusée
    cursor: 0, // voix déjà comptées
    next: 0, // heure de la prochaine voix
    masked: false, // nuit masquée, voir masked.ts
    botNoms: 0,
    botHistory: [] as number[],
    spoken: 0, // jour où les bots ont pris la parole
    rumor: -1, // la personne visée par les bruits de couloir
    by: -1, // qui vient d’accuser
    practice: -1, // rôle à tester en démo
    late: false, // deuxième temps de la nuit
    paper: false, // gazette de l’hôtel
    lab: false, // Test PC
    began: 0, // début de cet écran
    lead: 0, // heure où un premier humain a confirmé cet écran, à une table avec des bots
    call: 0, // début du compte à rebours vers la table
    smileys: [] as {n: number; i: number; at: number}[],
    haunt: 0, // heure du prochain smiley de personne
    ghosts: 0, // combien sont partis tout seuls
    marks: [] as string[]
  }
}

export type Game = ReturnType<typeof game>

export const alive = (g: Game) => g.players.filter(x => x.alive)

export const lives = (p: Player) => p.alive || !!p.extra.hidden

export const good = (x: Player) => x.extra?.good ?? isGood(x.role)

export const minion = (x: Player) => category(x.role) === 'Adepte'

export const demon = (p: Player) => category(p.role) === 'Démon'

export const townie = (p: Player) => category(p.role) === 'Médium'

export const outsider = (p: Player) => category(p.role) === 'Profane'

export const power = (p: Player) => p.extra?.ability ?? p.role

export const shownPower = (p: Player) => p.extra?.ability ?? p.shown

export function phase(g: Game, name: string, msg: string) {
  g.phase = name
  g.step++
  g.began = Date.now()
  g.call = g.lead = 0
  if (msg) g.news.push(msg)
  for (const x of g.players) x.pass = false
}

export const note = (g: Game, x: Player, t: string) => x.notes.unshift('Nuit ' + g.turn + ' · ' + t)

export function win(g: Game, evil: boolean, why: string) {
  phase(g, 'Épilogue', why + ' Victoire du ' + (evil ? 'Mal' : 'Bien') + ' !')
}

// Aucune phrase n'accorde un prénom : on ne sait pas qui est une femme ou un homme, et on n'a pas à le demander.
export const list = (names: string[]) => (names.length > 1 ? names.slice(0, -1).join(', ') + ' et ' + names.at(-1) : names.join(''))

export const nightNews = (names: string[]) => (names.length ? 'La nuit a emporté ' + list(names) + '.' : 'La nuit n’a emporté personne.')
