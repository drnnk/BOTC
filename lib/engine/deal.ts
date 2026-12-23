// Distribution des rôles.
import {ROLE, available, category, difficulty, distribution, impact, intermediate, isGood, presetIndex, roles} from '../script'
import {demon, good, minion, type Game} from './state'
import {shuffle, pick, rand} from './random'
import {night} from './night'

export function deal(g: Game) {
  if (available(g.mask).some(id => id >= 30)) return dealFull(g)
  const a = g.players
  let [t, o, m] = distribution(a.length)
  const wanted = g.demo ? (g.practice ?? -1) : -1
  const guided = g.mask === 4 && wanted < 0
  const min = (
    guided
      ? [...shuffle([ROLE.distillateurDeBrume, ROLE.regentDeLaRoue]), ROLE.globeNoir, ROLE.prestidigitateur]
      : shuffle([ROLE.distillateurDeBrume, ROLE.prestidigitateur, ROLE.globeNoir, ROLE.regentDeLaRoue])
  ).slice(0, m)
  if (category(wanted) === 'Adepte') min[0] = wanted
  if (category(wanted) === 'Profane') min[0] = ROLE.globeNoir
  if (min.includes(ROLE.globeNoir)) {
    t -= 2
    o += 2
  }
  if (guided && m === 3 && o === 4 && rand(2) === 0) {
    min[2] = ROLE.prestidigitateur
    t += 2
    o -= 2
  }
  const town = shuffle(available(g.mask).filter(i => category(i) === 'Médium')),
    outs = shuffle([ROLE.porteClef, ROLE.egare, ROLE.residentDeLaTour, ROLE.maitreDesDeuxClefs])
  const force = (list: number[], r: number) => {
    const j = list.indexOf(r)
    if (j >= 0) [list[0], list[j]] = [list[j], list[0]]
  }
  if (guided) {
    const priority = [
      pick([ROLE.porteEtoile, ROLE.jugeDesOmbres, ROLE.relieurDesAmes]),
      pick([ROLE.radiesthesiste, ROLE.selenite]),
      pick([ROLE.veilleurALaLanterne, ROLE.briseurDeSceaux, ROLE.duellisteDuSeuil]),
      pick([ROLE.masqueMortuaire, ROLE.dernierTemoin]),
      pick([ROLE.diademeScelle, ROLE.regentDuCercle])
    ]
    town.sort((l, r) => {
      const rank = (id: number) => (priority.includes(id) ? priority.indexOf(id) : 5)
      return rank(l) - rank(r)
    })
    outs.sort((l, r) => Number(l === ROLE.egare) - Number(r === ROLE.egare))
  }
  force(town, wanted)
  force(outs, wanted)
  if (t === 1 && town[0] === 0) town.reverse()
  const deck = shuffle([...town.slice(0, t), ...outs.slice(0, o), ...min, ROLE.masqueCornu])
  force(deck, wanted)
  a.forEach((x, i) => {
    x.role = deck[i]
    x.shown = x.role === ROLE.egare ? town[t] : x.role
  })
  g.red = a.indexOf(pick(a.filter(good)))
  if (a.length >= 7) {
    const imp = a.find(x => x.role === ROLE.masqueCornu)!,
      ms = a.filter(minion)
    for (const x of ms)
      x.notes.push(
        'Démon : ' +
          imp.name +
          '. Autres Adeptes : ' +
          (ms
            .filter(y => y !== x)
            .map(y => y.name)
            .join(', ') || 'aucun') +
          '.'
      )
    imp.notes.push(
      'Adeptes : ' +
        ms.map(y => y.name).join(', ') +
        '. Rôles absents de la partie : ' +
        shuffle(
          available(g.mask)
            .filter(isGood)
            .filter(i => !deck.includes(i) && !a.some(z => z.shown === i))
        )
          .slice(0, 3)
          .map(i => roles[i])
          .join(', ') +
        '.'
    )
  }
  night(g)
}

function dealFull(g: Game) {
  const a = g.players,
    pool = available(g.mask),
    wanted = g.demo ? g.practice : -1
  const list = (c: string) => shuffle(pool.filter(id => category(id) === c)).sort((l, r) => Number(r === wanted) - Number(l === wanted))
  let [t, o, m] = distribution(a.length)
  const level = presetIndex(g.mask),
    guided = level >= 1 && wanted < 0
  const demons = list('Démon'),
    minionPool = list('Adepte')
  if (guided && a.length < 7) {
    // Keep three cerclers in the smallest groups and avoid losing the game in one attack.
    const safe = demons.filter(id => ![ROLE.puitsDesTroisSoifs, ROLE.devoreurDeLiens, ROLE.possesseur].includes(id))
    if (safe.length) demons.unshift(safe[0])
    minionPool.sort(
      (l, r) =>
        Number([ROLE.globeNoir, ROLE.princeDesOublies, ROLE.veninAbsolu].includes(l)) -
        Number([ROLE.globeNoir, ROLE.princeDesOublies, ROLE.veninAbsolu].includes(r))
    )
  }
  const d = demons[0],
    ms = minionPool.slice(0, m)
  const outs = list('Profane'),
    town = list('Médium')
  if (
    category(wanted) === 'Profane' &&
    o === 0 &&
    !ms.includes(ROLE.globeNoir) &&
    !ms.includes(ROLE.princeDesOublies) &&
    d !== ROLE.possesseur
  )
    ms[0] = ROLE.globeNoir
  const delta = (ms.includes(ROLE.globeNoir) ? 2 : 0) + (d === ROLE.possesseur ? 1 : d === ROLE.medaillonMaudit ? -1 : 0)
  const change = ms.includes(ROLE.princeDesOublies) ? (o + delta <= 0 || (category(wanted) === 'Profane' && o + delta === 1) ? 1 : -1) : 0
  o = Math.min(t + o - 1, Math.max(category(wanted) === 'Profane' ? 1 : 0, o + delta + change))
  t = a.length - m - o - 1
  if (guided) {
    const priority: number[] = []
    const prefer = (eligible: (id: number) => boolean) => {
      const candidate = town.find(id => eligible(id) && !priority.includes(id))
      if (candidate !== undefined && priority.length < t) priority.push(candidate)
    }
    prefer(id =>
      [
        ROLE.porteEtoile,
        ROLE.jugeDesOmbres,
        ROLE.relieurDesAmes,
        ROLE.radiesthesiste,
        ROLE.selenite,
        ROLE.penduleVivant,
        ROLE.lecteurDeReflets
      ].includes(id)
    )
    if (level === 1) {
      if (!ms.some(id => intermediate.includes(id)) && !priority.some(id => intermediate.includes(id)))
        prefer(id => intermediate.includes(id))
      prefer(id =>
        [ROLE.veilleurALaLanterne, ROLE.briseurDeSceaux, ROLE.duellisteDuSeuil, ROLE.miracule, ROLE.gardienDuCordon].includes(id)
      )
    } else {
      const present = [d, ...ms, ...outs.slice(0, o)]
      const challenge = (id: number) => Math.max(difficulty[id], impact[id]) === level + 1
      if (!present.some(challenge)) prefer(challenge)
      prefer(id =>
        [
          ROLE.veilleurALaLanterne,
          ROLE.duellisteDuSeuil,
          ROLE.miracule,
          ROLE.gardienDuCordon,
          ROLE.sceauDuSilence,
          ROLE.traceurDeCercle,
          ROLE.rappele
        ].includes(id)
      )
    }
    town.splice(0, town.length, ...priority, ...town.filter(id => !priority.includes(id)))
  }
  const deck = shuffle([...town.slice(0, t), ...outs.slice(0, o), ...ms, d]).sort((l, r) => Number(r === wanted) - Number(l === wanted))
  a.forEach((p, i) => {
    p.extra = {}
    p.role = deck[i]
    p.shown = p.role === ROLE.egare ? town[t] : p.role === ROLE.fauxRevenant ? d : p.role
  })
  g.ext = {
    before: [],
    queue: [],
    law: -1,
    curse: -1,
    inn: [],
    poison: -1,
    ban: -1,
    goon: false,
    fang: false,
    dayDeath: false,
    outDeath: false,
    final: 0,
    barber: false,
    gossip: false,
    moon: [],
    woke: [],
    wrong: [],
    nightDead: [],
    saved: [],
    delayed: false
  }
  g.red = a.indexOf(pick(a.filter(good)))
  const boss = a.find(demon)!,
    helpers = a.filter(minion),
    lun = a.find(p => p.role === ROLE.fauxRevenant)
  const bluffs = () =>
    shuffle(pool.filter(id => isGood(id) && !a.some(p => p.role === id || p.shown === id)))
      .slice(0, 3)
      .map(i => roles[i])
      .join(', ')
  if (a.length >= 7) {
    for (const p of helpers)
      p.notes.push(
        'Démon · ' +
          boss.name +
          '. Autres Adeptes · ' +
          (helpers
            .filter(q => q !== p)
            .map(q => q.name)
            .join(', ') || 'aucun')
      )
    boss.notes.push('Adeptes · ' + helpers.map(q => q.name).join(', ') + '. Rôles absents de la partie · ' + bluffs())
    if (lun)
      lun.notes.push(
        'Adeptes · ' +
          shuffle(a.filter(q => q !== lun))
            .slice(0, m)
            .map(q => q.name)
            .join(', ') +
          '. Rôles absents de la partie · ' +
          bluffs()
      )
  }
  if (lun) boss.notes.push('Faux revenant · ' + lun.name)
  night(g)
}
