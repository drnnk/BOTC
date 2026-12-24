// Affiche chaque situation dans l'ancienne et la nouvelle appli, fait les mêmes gestes, et compare tout : contenu, position, style calculé de chaque élément.
// usage : tsx ecrans.mts <urlA> <urlB> <part> <parts> <filtre>
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
const [A, B] = process.argv.slice(2, 4),
  part = Number(process.argv[4] || 0),
  parts = Number(process.argv[5] || 1),
  filtre = process.argv[6] || ''
const all = JSON.parse(readFileSync('/tmp/mystique/situations.json', 'utf8')) as any[]
const T0 = 1.8e12
// SANS=a,b : champs retirés exprès de la partie depuis l'ancienne version.
const neuve = (t: any) => {
  const c = structuredClone(t)
  for (const k of (process.env.SANS || '').split(',')) delete c[k]
  return c
}
const init = (o: any) => {
  let seed = 99
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return (t ^ (t >>> 14)) >>> 0
  }
  Math.random = () => next() / 4294967296
  crypto.getRandomValues = ((a: any) => {
    for (let i = 0; i < a.length; i++) a[i] = next()
    return a
  }) as any
  let ids = 0
  crypto.randomUUID = (() => '00000000-0000-4000-8000-' + String(ids++).padStart(12, '0')) as any
  Object.defineProperty(window, 'speechSynthesis', {value: undefined})
  HTMLMediaElement.prototype.play = () => Promise.resolve()
  // L'horloge est arrêtée : l'écran ne dépend que de la situation.
  const D = Date
  ;(window as any).Date = class extends D {
    constructor(...a: any[]) {
      super(...((a.length ? a : [o.T0]) as []))
    }
    static now() {
      return o.T0
    }
  }
  try {
    localStorage.clear()
    sessionStorage.clear()
    for (const k in o.local) localStorage.setItem(k, o.local[k])
    for (const k in o.session) sessionStorage.setItem(k, o.session[k])
  } catch {}
}
// Tout ce que le navigateur sait de l'écran. detail : la liste des éléments à raconter en entier.
const releve = (detail: number[] | null) => {
  const norme = (s: string) =>
    s
      .replace(/foil[\w«»_-]*?(sky)?(?=["')])/g, 'foil$1')
      .replace(/https?:\/\/localhost:\d+/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/\/assets\/[\w.-]+/g, '/assets/x')
  const h = (s: string) => {
    let a = 2166136261,
      b = 5381
    for (let i = 0; i < s.length; i++) {
      a = Math.imul(a ^ s.charCodeAt(i), 16777619)
      b = (Math.imul(b, 33) + s.charCodeAt(i)) | 0
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36)
  }
  const els = [document.documentElement, document.body, ...document.body.querySelectorAll('*:not(script):not(style)')] as Element[]
  const style = (e: Element, p?: string) => {
    const c = getComputedStyle(e, p)
    if (p && (c.content === 'none' || c.content === 'normal') && p !== '::backdrop') return ''
    let s = ''
    for (const k of (window as any).PROPS) s += k + ':' + c.getPropertyValue(k) + ';'
    if (c.backgroundImage === 'none') s = s.replace(/background-position-[xy]:[^;]*;/g, '')
    return norme(s)
  }
  const raconte = (e: Element) => {
    const r = e.getBoundingClientRect()
    return [
      e.tagName + '.' + (e.getAttribute('class') || ''),
      [r.x, r.y, r.width, r.height].map(v => v.toFixed(2)).join(),
      style(e),
      style(e, '::before'),
      style(e, '::after'),
      e.matches('dialog') ? style(e, '::backdrop') : ''
    ]
  }
  if (detail) return detail.map(i => raconte(els[i]))
  const body = document.body.cloneNode(true) as HTMLElement
  body.querySelectorAll('script,style').forEach(x => x.remove())
  return {html: norme(body.innerHTML), els: els.map(e => h(raconte(e).join('|')))}
}
// Toutes les propriétés employées par l'une ou l'autre feuille de style (et elles seules peuvent changer).
const proprietes = () => {
  const s = new Set<string>(['width', 'height', 'display', 'color', 'font-size'])
  const lire = (rs: any) => {
    for (const r of rs) {
      if (r.style) for (let i = 0; i < r.style.length; i++) if (!r.style[i].startsWith('--')) s.add(r.style[i])
      if (r.cssRules) lire(r.cssRules)
    }
  }
  for (const f of document.styleSheets) lire(f.cssRules)
  return [...s]
}
const nav = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none']})
const props0 = new Set<string>()
for (const u of [A, B]) {
  const p = await nav.newPage()
  await p.addInitScript('globalThis.__name=f=>f')
  await p.goto(u)
  for (const k of await p.evaluate(proprietes)) props0.add(k)
  await p.close()
}
const PROPS = [...props0].sort()
console.log(PROPS.length, 'propriétés suivies')
let vus = 0,
  ko = 0
const sortes: Record<string, number> = {},
  exemples: string[] = []
async function jeu(cas: any, ecran: any) {
  const pages = await Promise.all(
    [A, B].map(async (url, w) => {
      const ctx = await nav.newContext({
        viewport: ecran.v,
        reducedMotion: ecran.anime ? 'no-preference' : 'reduce',
        hasTouch: !!ecran.touch,
        isMobile: !!ecran.touch,
        locale: 'fr-FR'
      })
      await ctx.addInitScript('globalThis.__name=f=>f;window.PROPS=' + JSON.stringify(PROPS))
      await ctx.addInitScript(init, {
        T0,
        local: {botcKey: '00000000-0000-4000-8000-00000000000a', ...(cas.view?.phase ? {botcRoom: 'ABCDEF1'} : {}), ...cas.local},
        session: cas.table ? {mystiqueTest: JSON.stringify({query: cas.query.slice(1), table: w ? neuve(cas.table) : cas.table})} : {}
      })
      const p = await ctx.newPage()
      p.setDefaultTimeout(5000)
      const err: string[] = []
      p.on('pageerror', e => err.push(String(e).slice(0, 200)))
      const envois: string[] = [],
        vue = structuredClone(cas.view)
      await p.route('**/api/game', r => {
        if (r.request().method() === 'GET') return r.fulfill({json: {}})
        const b = r.request().postDataJSON()
        if (b.op) {
          const l = [b.op, b.value, b.step, b.room, b.demo, b.mask, b.places].join('~')
          if (envois.at(-1) !== l) envois.push(l)
        }
        if (b.op && cas.refus) return r.fulfill({json: {error: cas.refus}})
        // Un faux serveur qui retient l'essentiel : prêt, confirmé, choix fait.
        const m = vue?.me
        if (m) {
          if (b.op === 'armed') m.armed = true
          if (b.op === 'page') m.paged = true
          if (b.op === 'whisper') m.pass = true
          if (b.op === 'pass') m.pass = b.value === 'yes'
          if (['select', 'action', 'suspect'].includes(b.op)) {
            m.rode = true
            vue.choices = []
            vue.actions = []
          }
        }
        return r.fulfill({json: vue})
      })
      await p.goto(url + (cas.query || '/') + (ecran.phone ? (cas.query ? '&' : '?') + 'phone=1' : ''))
      await p.waitForFunction(() => !/Ouverture du salon…/.test(document.body.innerText) && !!document.querySelector('main'))
      if (process.env.SABOTAGE && w) await p.addStyleTag({content: process.env.SABOTAGE})
      if (cas.view?.phase)
        await p.waitForSelector('.play,.stage').catch(async () => {
          err.push('pas de partie : ' + (await p.evaluate(() => document.body.innerText)).slice(0, 200))
        })
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(60)
      return {p, err, envois, ctx, w}
    })
  )
  const nom = (etape: string) => ecran.nom + ' / ' + cas.nom + ' / ' + etape
  async function regarde(etape: string) {
    vus++
    for (const {p} of pages)
      await p.evaluate(() => {
        ;(document.activeElement as HTMLElement)?.blur?.()
        for (const a of document.getAnimations())
          try {
            if (a instanceof CSSTransition) a.finish()
            else {
              a.pause()
              a.currentTime = 0
            }
          } catch {}
      })
    let a: any, b: any
    for (let essai = 0; essai < 4; essai++) {
      ;[a, b] = (await Promise.all(pages.map(x => x.p.evaluate(releve, null)))) as any[]
      if (a.html === b.html && a.els.join() === b.els.join()) break
      await pages[0].p.waitForTimeout(120)
    }
    const pb: string[] = []
    if (a.html !== b.html) {
      let i = 0
      while (a.html[i] === b.html[i]) i++
      pb.push('CONTENU …' + a.html.slice(Math.max(0, i - 60), i + 90) + ' ≠ …' + b.html.slice(Math.max(0, i - 60), i + 90))
    }
    if (a.els.length !== b.els.length) pb.push('NOMBRE ' + a.els.length + ' ≠ ' + b.els.length)
    else {
      const d = a.els.map((h: string, i: number) => (h === b.els[i] ? -1 : i)).filter((i: number) => i >= 0)
      if (d.length) {
        const [x, y] = (await Promise.all(pages.map(q => q.p.evaluate(releve, d.slice(0, 400))))) as any[]
        const props = new Map<string, string>()
        x.forEach((ex: string[], k: number) =>
          ex.forEach((s, z) => {
            const t = y[k][z]
            if (s === t) return
            if (z < 2) {
              props.set((z ? 'position ' : 'classe ') + ex[0], s + ' → ' + t)
              return
            }
            const m = (q: string) =>
              new Map(
                q.split(';').map(r => {
                  const c = r.indexOf(':')
                  return [r.slice(0, c), r.slice(c + 1)] as [string, string]
                })
              )
            const ms = m(s),
              mt = m(t)
            for (const key of new Set([...ms.keys(), ...mt.keys()]))
              if (ms.get(key) !== mt.get(key))
                props.set(
                  ex[0] + ['', '', '', '::before', '::after', '::backdrop'][z] + ' { ' + key + ' }',
                  (ms.get(key) + ' → ' + mt.get(key)).slice(0, 160)
                )
          })
        )
        for (const [k, v] of props) {
          const key = k
          sortes[key] = (sortes[key] || 0) + 1
          if (sortes[key] === 1) exemples.push(key + ' : ' + v + '   [' + nom(etape) + ']')
        }
        pb.push('STYLE ' + d.length + ' éléments')
      }
    }
    const [e0, e1] = pages.map(x => x.err.join() + '#' + x.envois.join('\n'))
    if (e0 !== e1) pb.push('ENVOIS ' + e0 + ' ≠ ' + e1)
    if (pages[1].err.length) pb.push('ERREUR ' + pages[1].err)
    if (pb.length) {
      ko++
      console.log('KO', nom(etape), '\n   ', pb.join('\n    ').slice(0, 900))
    }
  }
  // Le même geste des deux côtés. S'il est impossible dans l'ancienne, il doit l'être dans la nouvelle.
  async function geste(f: (p: any) => Promise<any>) {
    const r = await Promise.all(
      pages.map(x =>
        f(x.p).then(
          (v: any) => v ?? true,
          (e: any) => false
        )
      )
    )
    if (JSON.stringify(r[0]) !== JSON.stringify(r[1])) {
      ko++
      console.log('KO geste', nom('?'), r, String(f).slice(0, 120))
    }
    for (const x of pages) await x.p.waitForTimeout(40)
    return r[0]
  }
  const clic = (sel: string, n = 0) =>
    geste(async p => {
      const l = p.locator(sel).nth(n)
      if (!(await l.count()) || !(await l.isVisible()) || !(await l.isEnabled())) return false
      await l.evaluate((e: any) => e.click())
      return true
    })
  try {
    await cas.pas({regarde, geste, clic, pages})
  } catch (e: any) {
    ko++
    console.log('KO script', nom(''), String(e).slice(0, 300))
  }
  for (const x of pages) await x.ctx.close()
}
const carte = (p: any) =>
  p
    .locator('.holdCard')
    .first()
    .evaluate((e: any) => e.click())
async function partie({regarde, geste, clic}: any) {
  await regarde('repos')
  if (await clic('.stagebar .iconButton[aria-expanded]')) {
    await geste(p => p.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true))))
    await regarde('menu ouvert')
    await clic('.guideButton')
    await regarde('rôles')
    await geste(p => p.evaluate(() => (document.querySelector('dialog.guide[open]') as any)?.close()))
    await clic('.stagebar .iconButton[aria-expanded]')
  }
  if (await clic('.miniTable')) {
    await regarde('table')
    await clic('.miniTable')
  }
  if (await clic('.coach > button')) {
    await regarde('aide')
  }
  if (await geste(carte)) {
    await regarde('carte')
    await geste(p => p.evaluate(() => document.querySelectorAll('.cardSheet details').forEach((d: any) => (d.open = true))))
    await regarde('carte détails')
    if (await clic('.sheetTools button:not(.dark)')) {
      await regarde('choix')
      for (let k = 0; k < 3; k++)
        if (await clic('.choiceBox .targets button:not(:disabled):not([aria-pressed=true])', k)) await regarde('choix ' + (k + 1))
      await clic('.choiceBox .submit')
      await clic('.choiceBox aside > button')
    } else await clic('.sheetTools .dark')
  }
  if (await clic('.advance button')) {
    await regarde('confirmer')
    if (await clic('.choiceBox .targets button:not(:disabled)', 1)) {
      await regarde('soupçon')
      await clic('.choiceBox .submit')
    }
  }
  if (await clic('button[aria-expanded]:text("Nommer une personne")')) {
    await regarde('nommer')
    if (await clic('.picker .targets button:not(:disabled)', 2)) await regarde('nommer 1')
    await clic('.picker .submit')
  }
  await geste(p => p.evaluate(() => window.dispatchEvent(new PopStateEvent('popstate'))))
  await regarde('fin')
}
async function salon({regarde, geste, clic}: any) {
  await regarde('repos')
  if (await clic('.go')) await regarde('suite 1')
  if (await clic('.invite .roomCode')) await regarde('copie')
  if (await clic('.invite .go')) await regarde('place')
  if (await clic('.chair:not(:disabled)', 1)) await regarde('chaise')
  await clic('.go')
  await clic('.lobbyBar .iconButton[aria-expanded]')
  await geste(p => p.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true))))
  await regarde('menu')
  await clic('.lobbyBar .iconButton[aria-expanded]')
  for (let k = 0; k < 3; k++) {
    await clic('.backLink')
    await regarde('retour ' + k)
  }
}
async function accueil({regarde, geste, clic}: any) {
  await regarde('repos')
  await clic('.coach > button')
  await regarde('aide')
  await clic('.checkIn')
  await regarde('ouvrir')
  await geste(p => p.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true))))
  await regarde('ouvrir, tout déplié')
  for (let k = 0; k < 4; k++) {
    await clic('.levels button', k)
    await regarde('niveau ' + k)
  }
  await clic('.edition input', 3)
  await regarde('rôle à la carte')
  await geste(p => p.fill('input[aria-label="Ton prénom"]', 'Zed'))
  await clic('.go')
  await regarde('envoyé')
}
async function rejoindre({regarde, geste, clic}: any) {
  await clic('.dark:text("Rejoindre")')
  await regarde('formulaire')
  await geste(p => p.fill('input[aria-label="Ton prénom"]', 'Zed'))
  await geste(p => p.fill('input[aria-label="Code de la table"]', 'abcdef1'))
  await clic('.go')
  await regarde('envoyé')
}
async function labo({regarde, geste, clic}: any) {
  await regarde('repos')
  await clic('.labbar button:text("rôles")')
  await regarde('rôles')
  await clic('.labbar button:text("rôles")')
  for (let k = 0; k < 2; k++) {
    await clic('.board .stagebar .iconButton[aria-expanded]', k)
    await clic('.board .miniTable', k + 1)
  }
  await regarde('menus')
  await clic('.labbar button:text("Musique")')
  await regarde('musique')
  await clic('.labbar button:text("Tout le monde confirme"),.labbar button:text("Tous passent"),.labbar button:text("Compter")')
  await regarde('avance')
  await clic('.labbar button:text("Nouvelle partie")')
  await regarde('réglages')
  await clic('.labConfig button:text("Choisir les places")')
  await regarde('places')
  await clic('.board .chair:not(:disabled)', 2)
  await regarde('chaise')
}
const mobile = {nom: 'téléphone', v: {width: 390, height: 844}, touch: true},
  petit = {nom: 'petit', v: {width: 360, height: 640}, touch: true},
  grand = {nom: 'grand écran', v: {width: 1280, height: 900}},
  cadre = {nom: 'cadre', v: {width: 1280, height: 900}, phone: true},
  pc = {nom: 'PC', v: {width: 1720, height: 900}}
const jobs: [any, any][] = []
for (const e of [mobile, petit, grand, cadre]) {
  jobs.push(
    [{nom: 'accueil', pas: accueil, refus: 'Prénom invalide ou déjà pris.'}, e],
    [{nom: 'rejoindre', pas: rejoindre, refus: 'Table introuvable.'}, e],
    [{nom: 'invité par lien', query: '/?table=abcdef1', pas: rejoindre, refus: 'x'}, e],
    [{nom: 'reprendre', local: {botcLast: 'ABCDEF1'}, pas: accueil, refus: 'Table introuvable.'}, e]
  )
}
let s = 0
for (const x of all) {
  if (x.nom.startsWith('salon-labo')) {
    jobs.push([{nom: x.nom, table: x.table, query: '/?test=8&places=1', pas: labo}, pc])
    continue
  }
  if (x.nom.startsWith('salon')) {
    for (const e of [mobile, grand, cadre]) jobs.push([{nom: x.nom, view: x.view, pas: salon}, e])
    continue
  }
  s++
  if (x.table && s % 9 === 0) jobs.push([{nom: x.nom, table: x.table, query: '/?test=' + x.n + '&mask=' + x.table.mask, pas: labo}, pc])
  else if (!x.table && s % 3 === 0)
    jobs.push([
      {nom: x.nom, view: x.view, pas: partie},
      [mobile, mobile, petit, grand, cadre, {...mobile, nom: 'animé', anime: true}][Math.floor(s / 3) % 6]
    ])
}
const mes = jobs.filter((_, i) => i % parts === part).filter(([c, e]) => (e.nom + ' ' + c.nom).includes(filtre))
console.log(mes.length, 'parcours')
const t = Date.now()
for (const [k, [c, e]] of mes.entries()) {
  await jeu(c, e)
  if (k % 20 === 19) console.log('…', k + 1, Math.round((Date.now() - t) / 1000) + ' s')
}
console.log('=== écrans comparés', vus, '· différences', ko, '·', Math.round((Date.now() - t) / 1000) + ' s')
for (const x of exemples.slice(0, 80)) console.log('  ', x)
await nav.close()
