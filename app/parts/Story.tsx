import {roles} from '../../lib/script'
// Le bilan : qui avait raison, depuis quand, et qui a changé d'avis. Tout est calculé sur les soupçons et les votes réellement donnés.
export type Step = {t: number; k: 'n' | 'j'; w: number[]; d: boolean; e: boolean}
type Guest = {name: string; role: number; good: boolean; path: Step[]}
type Ballot = {day: number; target: number; voters: number[]}
export type Award = {title: string; who: string; why: string}
const all = (l: string[]) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1))
const when = (s: Step) => (s.k === 'n' ? 'la nuit ' : 'le jour ') + s.t
const times = (n: number) => (n === 1 ? 'une fois' : n + ' fois')
export function story(people: Guest[], votes: Ballot[]): Award[] {
  const out: Award[] = [],
    bien = people.filter(p => p.good),
    at = (p: Guest) => people.indexOf(p)
  const best = <T,>(l: T[], f: (x: T) => number) => {
    const m = Math.max(0, ...l.map(f))
    return {m, l: m > 0 ? l.filter(x => f(x) === m) : []}
  }
  // L'avis du jour : c'est lui qui dit si quelqu'un a tenu bon ou changé.
  const day = (p: Guest) => p.path.filter(s => s.k === 'j')
  const loyal = bien.filter(p => p.path.length > 1 && p.path[0].d && p.path.every(s => s.d))
  if (loyal.length)
    out.push({
      title: 'Raison depuis le départ',
      who: all(loyal.map(p => p.name)),
      why: 'Le Démon dans le viseur dès ' + when(loyal[0].path[0]) + ', sans jamais changer d’avis.'
    })
  else {
    const found = bien.flatMap(p => {
        const s = p.path.find(x => x.d)
        return s ? [{p, s, r: s.t * 2 + (s.k === 'j' ? 1 : 0)}] : []
      }),
      r = Math.min(...found.map(x => x.r)),
      first = found.filter(x => x.r === r)
    if (first.length)
      out.push({title: 'A vu le Démon en premier', who: all(first.map(x => x.p.name)), why: 'Dès ' + when(first[0].s) + '.'})
    else if (bien.some(p => p.path.length))
      out.push({
        title: 'Démon parfait',
        who: all(
          people
            .filter(p => roles[p.role] && p.role >= 21 && !p.good)
            .slice(0, 1)
            .map(p => p.name)
        ),
        why: 'Personne du Bien n’a jamais soupçonné le Démon.'
      })
  }
  const lost = bien.flatMap(p => {
    const d = day(p),
      i = d.findIndex(s => s.d),
      j = i < 0 ? -1 : d.findIndex((s, k) => k > i && !s.d)
    return j < 0 || d.at(-1)!.d ? [] : [{p, a: d[i], b: d[j]}]
  })
  if (lost.length)
    out.push({
      title: 'Avait raison, puis a changé d’avis',
      who: all(lost.map(x => x.p.name)),
      why: lost.length === 1 ? 'Bon nom ' + when(lost[0].a) + ', autre nom ' + when(lost[0].b) + '.' : 'Le bon nom, puis un autre.'
    })
  const won = bien.filter(p => {
    const d = day(p)
    return d.length > 1 && !d[0].d && d.at(-1)!.d
  })
  if (won.length) out.push({title: 'A fini par trouver', who: all(won.map(p => p.name)), why: 'Mauvais nom au début, le bon à la fin.'})
  const moves = (p: Guest) => day(p).filter((s, i, l) => i > 0 && s.w[0] !== l[i - 1].w[0]).length,
    wind = best(bien, moves)
  if (wind.m > 1) out.push({title: 'Girouette', who: all(wind.l.map(p => p.name)), why: 'A changé d’avis ' + times(wind.m) + '.'})
  const cast = (p: Guest, evil: boolean) => votes.filter(v => v.voters.includes(at(p)) && people[v.target].good !== evil).length
  const hand = best(bien, p => cast(p, true) - cast(p, false))
  if (hand.l.length)
    out.push({
      title: 'Main la plus juste',
      who: all(hand.l.map(p => p.name)),
      why:
        hand.l.length === 1
          ? times(cast(hand.l[0], true))[0].toUpperCase() +
            times(cast(hand.l[0], true)).slice(1) +
            ' contre le Mal, ' +
            (cast(hand.l[0], false) ? times(cast(hand.l[0], false)) + ' contre le Bien.' : 'jamais contre le Bien.')
          : 'Plus de votes contre le Mal que contre le Bien.'
    })
  const picks = (p: Guest) => people.reduce((n, q) => n + q.path.filter(s => s.w.includes(at(p))).length, 0),
    wrong = best(bien, picks)
  if (wrong.m > 1)
    out.push({title: 'Soupçons injustes', who: all(wrong.l.map(p => p.name)), why: 'Dans le viseur ' + times(wrong.m) + ', à tort.'})
  return out
}
export function Story({people, votes}: {people: Guest[]; votes: Ballot[]}) {
  const awards = story(people, votes),
    cols = [...new Set(people.flatMap(p => p.path.map(s => s.t * 2 + (s.k === 'j' ? 1 : 0))))].sort((a, b) => a - b)
  if (!cols.length && !votes.length) return null
  const sorted = [...people].sort((a, b) => Number(b.good) - Number(a.good))
  return (
    <section className="story">
      <h3>Qui avait raison ?</h3>
      {awards.length > 0 && (
        <ul className="awards">
          {awards.map(a => (
            <li key={a.title}>
              <span>{a.title}</span>
              <strong>{a.who}</strong>
              <small>{a.why}</small>
            </li>
          ))}
        </ul>
      )}
      {cols.length > 0 && (
        <>
          <h4>Le fil des soupçons</h4>
          <div className="threads" tabIndex={0} role="region" aria-label="Le fil des soupçons">
            <table>
              <thead>
                <tr>
                  <th />
                  {cols.map(c => (
                    <th key={c}>{(c % 2 ? 'Jour ' : 'Nuit ') + (c >> 1)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map(p => (
                  <tr key={p.name}>
                    <th data-camp={p.good ? 'bien' : 'mal'}>{p.name}</th>
                    {cols.map(c => {
                      const s = p.path.find(x => x.t * 2 + (x.k === 'j' ? 1 : 0) === c)
                      return (
                        <td key={c} className={s ? (s.d ? 'demon' : s.e ? 'evil' : '') : 'none'}>
                          {s ? s.w.map(j => people[j]?.name).join(', ') : '·'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="threadKey">
            <span className="demon">Le Démon</span>
            <span className="evil">Un Adepte</span>
            <span>Quelqu’un du Bien</span>
          </p>
        </>
      )}
    </section>
  )
}
