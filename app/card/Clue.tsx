import {Fragment} from 'react'
import {sentences} from '../parts/Lines'
import {ROLE_HINT, RoleLink, withRoles} from '../parts/RoleLink'
import {roles} from '../../lib/script'
// Un indice se lit d'un coup d'œil : la nuit, puis les noms en grand, puis ce qu'on apprend. Le reste s'efface.
export type Clue = {
  over?: string
  names?: string[]
  join?: string
  under?: string
  roles?: string[]
  big?: string
  rows?: [string, string][]
  text?: string
  echo?: boolean
}
const role = (t: string) => roles.includes(t)
export function readClue(raw: string, people: string[]): Clue {
  const t = raw.trim().replace(/\.$/, ''),
    who = (x: string) => people.includes(x)
  let m: RegExpMatchArray | null
  if ((m = t.match(/^(.+) ou (.+) : l’un des deux est (.+)$/)))
    return {names: [m[1], m[2]], join: 'ou', under: 'L’un des deux est', roles: [m[3]]}
  if ((m = t.match(/^(.+) et (.+) · Démon \? (Oui|Non)$/)))
    return {names: [m[1], m[2]], join: 'et', under: 'Un Démon parmi eux ?', big: m[3]}
  if ((m = t.match(/^Démon · (.+) ou (.+)$/))) return {over: 'Le Démon est', names: [m[1], m[2]], join: 'ou'}
  if ((m = t.match(/^Choix · (.+)$/))) return {echo: true, text: 'Ton choix : ' + m[1]}
  if ((m = t.match(/^Registre · ([\s\S]+)$/))) {
    const ext = m[1].includes(' / '),
      parts = m[1].split(ext ? ' / ' : ' · '),
      rows: [string, string][] = [],
      more: string[] = []
    for (const part of parts) {
      const k = part.indexOf(ext ? ' · ' : ' : '),
        a = part.slice(0, k)
      if (k > 0 && who(a)) rows.push([a, part.slice(k + 3)])
      else more.push(part)
    }
    return {over: 'Le registre', rows, text: more.join(' · ') || undefined}
  }
  if ((m = t.match(/^Double Verre · (.+) (est du .+) \/ (.+) (est du .+)$/)))
    return {
      over: 'L’un dit vrai, l’autre ment',
      rows: [
        [m[1], m[2]],
        [m[3], m[4]]
      ]
    }
  if ((m = t.match(/^Tu deviens le (.+)$/)) && role(m[1])) return {over: 'Tu deviens', roles: [m[1]]}
  if ((m = t.match(/^Nouveau rôle · (.+) · (Bien|Mal)$/))) return {over: 'Nouveau rôle', roles: [m[1]], text: 'Camp : ' + m[2]}
  if ((m = t.match(/^(.+?) [:·] (.+)$/))) {
    const [, a, b] = m
    if (who(a)) {
      if (role(b)) return {names: [a], under: 'a pour rôle', roles: [b]}
      const pair = b.split(' ou ')
      if (pair.length === 2 && pair.every(role)) return {names: [a], under: 'a l’un de ces deux rôles', roles: pair}
    }
    const over = a === 'Cible' ? 'Ta cible' : a === 'Maître' ? 'Ton maître' : a,
      chain = b.split(' · ')
    if (chain.length === 2 && who(chain[0]) && role(chain[1])) return {over, names: [chain[0]], under: 'a pour rôle', roles: [chain[1]]}
    const list = b.split(', ')
    if (list.every(who)) return {over, names: list, join: ','}
    if (list.every(role)) return {over, roles: list}
    if (/^\d+$/.test(b) || /^(Oui|Non|aucun)$/.test(b)) return {over, big: b === 'aucun' ? 'Aucun' : b}
  }
  if ((m = t.match(/^(.+\?) (Oui|Non)$/))) return {over: m[1], big: m[2]}
  return {text: raw.trim()}
}
const Names = ({list, join}: {list: string[]; join?: string}) => (
  <strong className="clueNames">
    {list.map((x, i) => (
      <Fragment key={i}>
        {i > 0 && (join === ',' ? ', ' : <small> {join} </small>)}
        <b>{x}</b>
      </Fragment>
    ))}
  </strong>
)
const Roles = ({list}: {list: string[]}) => (
  <strong className="clueRoles">
    {list.map((x, i) => (
      <RoleLink key={i} i={roles.indexOf(x)} big />
    ))}
  </strong>
)
function Body({c}: {c: Clue}) {
  return (
    <>
      {c.over && <span className="clueLabel">{c.over}</span>}
      {c.names && <Names list={c.names} join={c.join} />}
      {c.under && <span className="clueLabel">{c.under}</span>}
      {c.roles && <Roles list={c.roles} />}
      {c.big && <strong className="clueBig">{c.big}</strong>}
      {c.rows && (
        <ul className="clueRows">
          {c.rows.map(([a, b], i) => (
            <li key={i}>
              <b>{a}</b>
              <span>{withRoles(b.replace(' †', ' · mort'))}</span>
            </li>
          ))}
        </ul>
      )}
      {c.text &&
        (c.echo ? (
          <span className="clueEcho">{withRoles(c.text)}</span>
        ) : (
          <span className="lines clueText">
            {sentences(c.text).map((x, i) => (
              <span key={i}>{withRoles(x.replace(/ ([:;?!»])/g, '\u00a0$1'))} </span>
            ))}
          </span>
        ))}
    </>
  )
}
const split = (z: string) => {
  const m = z.match(/^Nuit (\d+) · ([\s\S]*)$/)
  return {night: m ? +m[1] : 0, text: m ? m[2] : z}
}
export function Clues({
  notes,
  people,
  turn,
  phase,
  alive
}: {
  notes: string[]
  people: string[]
  turn: number
  phase: string
  alive: boolean
}) {
  const all = notes.map(split),
    last = Math.max(0, ...all.map(z => z.night)),
    now = phase === 'Nuit' ? last : turn
  // Le résultat d'abord, le rappel de son propre choix ensuite.
  const fresh = all
    .filter(z => z.night && z.night === now)
    .map(z => readClue(z.text, people))
    .sort((a, b) => Number(!!a.echo) - Number(!!b.echo))
  const team = all.filter(z => !z.night),
    old = all.filter(z => z.night && z.night !== now)
  // Un seul rappel, sous le premier indice qui nomme un rôle.
  const hint = notes.some(z => roles.some(r => z.includes(r)))
  const none = phase !== 'Nuit' && alive && !fresh.length
  return (
    <>
      {(fresh.length > 0 || none) && (
        <section className="clue" aria-label={'Nuit ' + now}>
          <span className="clueNight">Nuit {now}</span>
          {none ? (
            <span className="clueText">Aucun indice cette nuit.</span>
          ) : (
            fresh.map((c, i) => (
              <div key={i}>
                <Body c={c} />
              </div>
            ))
          )}
        </section>
      )}
      {team.map((z, i) => (
        <section className="clue team" key={i}>
          {z.text.split(/\. (?=[A-ZÀ-Ý])/).map((x, k) => (
            <div key={k}>
              <Body c={readClue(x, people)} />
            </div>
          ))}
        </section>
      ))}
      {hint && <span className="roleHint">{ROLE_HINT}</span>}
      {old.length > 0 && (
        <section className="oldClues">
          <span className="clueNight">Nuits d’avant</span>
          {old.map((z, i) => (
            <p key={i}>
              <b>{z.night}</b>
              <span>{withRoles(z.text.replace(/ ([:;?!»])/g, '\u00a0$1'))}</span>
            </p>
          ))}
        </section>
      )}
    </>
  )
}
