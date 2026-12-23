import {Skull} from './Icon'
import {Lines} from './Lines'
// L'essentiel d'abord, en grand : un prénom ou un fait. Le contexte, en petit, au-dessus ou en dessous.
type Head = {over?: string; big?: string; under?: string; rest?: string; dead?: boolean; calm?: boolean}
export function headline(t: string): Head {
  let m: RegExpMatchArray | null
  if ((m = t.match(/^On exécute (.+?), sans effet\.$/))) return {big: m[1], under: 'Exécution sans effet'}
  if ((m = t.match(/^On exécute (.+?), déjà parmi les morts\.$/))) return {big: m[1], under: 'Exécution, déjà parmi les morts', dead: true}
  if ((m = t.match(/^On exécute (.+)\.$/))) return {big: m[1], under: 'Mort par exécution', dead: true}
  if (t === 'Aucune exécution.') return {big: 'Aucune exécution', calm: true}
  if (/^La nuit n’a emporté personne\./.test(t)) return {big: 'Personne', over: 'La nuit n’a emporté', rest: t.slice(29).trim(), calm: true}
  if ((m = t.match(/^La nuit a emporté (.+?)\.( .*)?$/))) return {over: 'La nuit a emporté', big: m[1], rest: m[2]?.trim(), dead: true}
  if ((m = t.match(/^Les bruits de couloir disent que (.+) est louche\.$/)))
    return {over: 'Les bruits de couloir disent que', big: m[1], under: 'est louche'}
  if ((m = t.match(/^(.+) nomme (.+?)\. La défense a la parole\.$/))) return {over: m[1] + ' accuse', big: m[2]}
  if ((m = t.match(/^Vote sur (.+?)\. (.+)$/))) return {over: 'Vote contre', big: m[1], rest: m[2]}
  if ((m = t.match(/^(.+) : (\d+ voix)(?: \((.+)\))?\.$/))) return {over: m[1], big: m[2], under: m[3]}
  if ((m = t.match(/^(.+) Victoire du (Bien|Mal) !$/))) return {big: 'Victoire du ' + m[2], under: m[1]}
  if (t === 'Tout le monde revient à sa place. Les nominations sont ouvertes.')
    return {big: 'À vos places', under: 'Les nominations sont ouvertes.', calm: true}
  return {rest: t}
}
export function Headline({text}: {text: string}) {
  const h = headline(text)
  if (!h.big)
    return (
      <p>
        <Lines text={text} />
      </p>
    )
  return (
    <div className={'headline' + (h.calm ? ' calm' : '')} role="status">
      {h.over && <span>{h.over}</span>}
      <strong>
        {h.dead && <Skull />}
        {h.big}
      </strong>
      {h.under && <span>{h.under}</span>}
      {h.rest && (
        <p>
          <Lines text={h.rest} />
        </p>
      )}
    </div>
  )
}
