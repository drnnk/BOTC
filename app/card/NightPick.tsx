'use client'
import {useState} from 'react'
import type {View} from '../../lib/engine/view'
import {category} from '../../lib/script'
import {Dead} from '../parts/Icon'
type Quiz = {id: string; title: string; count: number; people: number[]; options: string[]; optional: boolean}
const asks: Record<string, string> = {
  n5: 'Le Démon est-il parmi ces deux noms ?',
  n7: 'Qui veux-tu protéger cette nuit ?',
  n8: 'Si tu meurs cette nuit, de qui veux-tu voir le rôle ?',
  n13: 'Qui sera ton maître demain ?',
  n17: 'Qui veux-tu empoisonner ?',
  n21: 'Qui veux-tu tuer cette nuit ?',
  n26: 'De qui veux-tu deviner le rôle ?',
  n30: 'Avec qui veux-tu boire un verre ?',
  n32: 'Qui veux-tu empêcher d’agir ?',
  n33: 'Quelles deux personnes veux-tu observer ?',
  n34: 'De qui devines-tu le rôle ?',
  n35: 'Quelles deux personnes veux-tu protéger ?',
  n36: 'Quel rôle veux-tu bloquer ?',
  n39: 'Qui veux-tu ramener à la vie ?',
  n44: 'Qui veux-tu sauver du vote de demain ?',
  n45: 'Qui veux-tu tuer pour te venger ?',
  n46: 'Qui veux-tu tuer cette nuit ?',
  n48: 'Qui veux-tu empoisonner ?',
  n49: 'Qui veux-tu tuer cette nuit ?',
  n50: 'Qui veux-tu tuer cette nuit ?',
  n51: 'Quelles deux personnes veux-tu tuer ?',
  n53: 'Avec qui tentes-tu l’échange ?',
  n55: 'Quel pouvoir veux-tu prendre ?',
  n56: 'Quelles deux personnes veux-tu comparer ?',
  n64: 'À qui veux-tu imposer un rôle ?',
  n65: 'Qui veux-tu maudire ?',
  n66: 'Qui veux-tu transformer ?',
  n68: 'Qui veux-tu tuer cette nuit ?',
  n69: 'Qui veux-tu tuer cette nuit ?',
  n70: 'Qui veux-tu tuer cette nuit ?',
  n71: 'Qui veux-tu tuer cette nuit ?'
}
const verbs: Record<string, string> = {
  n7: 'Protéger',
  n17: 'Empoisonner',
  n32: 'Bloquer',
  n35: 'Protéger',
  n48: 'Empoisonner',
  n65: 'Maudire',
  n66: 'Transformer'
}
// La nuit, une question à la fois, et le même nombre d'étapes pour tout le monde : un nom, un bouton, étape suivante.
// Le pouvoir passe en premier, seul à l'écran, et son bouton dit ce qu'il fait (« Tuer Hugo »). Les soupçons viennent après.
// Sans pouvoir, toutes les étapes sont des soupçons : les gestes sont les mêmes, et de loin rien ne dit qui a un pouvoir.
// La couleur reste sur de petites surfaces : rouge pour le Démon, violet pour les autres pouvoirs, bleu gris pour un soupçon.
export function NightPick({s, send, pending}: {s: View; send: (op: string, value: string) => void; pending: boolean}) {
  const p = s.me,
    self = s.roster.findIndex(q => q.name === p.name)
  const [cells, fill] = useState<(number | undefined)[]>([]),
    [step, go] = useState(0),
    [role, name] = useState(''),
    [skip, pass] = useState(false)
  const power: Quiz | undefined =
    s.actions[0] ??
    (s.choices.length
      ? {id: 'base', title: asks['n' + p.role] || 'Qui vises-tu ?', count: s.needed, people: s.choices, options: [], optional: false}
      : undefined)
  const act = skip ? undefined : power,
    real = act?.count || 0,
    size = Math.max(s.slots, real),
    all = Array.from({length: size}, (_, k) => cells[k]),
    here = all[step],
    last = step === size - 1
  // Quelques pouvoirs demandent seulement un rôle : le nom touché avec reste un soupçon.
  const mine = (k: number) => k < real,
    asking = mine(step) || (!!act && !real && step === 0),
    demon = category(p.role) === 'Démon'
  const can = (i: number) => !all.some((c, k) => k !== step && c === i) && (mine(step) ? act!.people.includes(i) : i !== self)
  const wantsRole = step === 0 && (!!act?.options.length || s.names.length > 0),
    ready = here !== undefined && (!wantsRole || !!role)
  const title = asking
    ? asks[act!.id === 'base' ? 'n' + p.role : act!.id] || act!.title
    : p.good
      ? 'Sur qui as-tu des soupçons ?'
      : 'Sur qui veux-tu faire peser les soupçons ?'
  const hint = asking
    ? !real
      ? 'Choisis le rôle dans la liste. Le nom touché est un simple soupçon.'
      : real > 1
        ? (step ? 'La deuxième personne.' : 'La première personne.') + ' Ton choix compte vraiment.'
        : 'Ton choix compte vraiment.'
    : p.good
      ? 'Aucun effet cette nuit. Un bon soupçon peut faire de toi le meilleur enquêteur à la fin.'
      : 'Aucun effet cette nuit. Tout le monde le fait, pour que personne ne se fasse repérer.'
  const verb =
    asking && real ? (/ tuer /.test(title) ? 'Tuer' : verbs[act!.id === 'base' ? 'n' + p.role : act!.id] || 'Choisir') : 'Soupçonner'
  const put = (i: number) => fill(all.map((c, k) => (k === step ? (c === i ? undefined : i) : c)))
  function submit() {
    if (!last) {
      go(step + 1)
      return
    }
    const targets = all.slice(0, real),
      guess = all.slice(real)
    if (!act && !skip) send('suspect', s.turn + ':' + all.join(':'))
    else if (power!.id === 'base') send('select', targets.join(',') + (guess.length ? '|' + guess.join(':') : ''))
    else send('action', JSON.stringify({id: power!.id, targets, option: act?.options.length ? role : '', skip, guess}))
  }
  return (
    <div className="picker nightPick" data-kind={asking ? (demon ? 'demon' : 'pouvoir') : 'soupçon'}>
      <div className="choiceHead" key={step} aria-live="polite">
        <span className="kind">
          {step + 1} / {size} · {asking ? '✦ Ton pouvoir' : '? Simple soupçon'}
        </span>
        <strong>{title.replace(/ \?/g, '\u00a0?')}</strong>
        <small>{hint}</small>
      </div>
      <div className="targets">
        {s.roster.map((q, i) => (
          <button type="button" key={i} aria-pressed={here === i} disabled={pending || !can(i)} onClick={() => put(i)}>
            {here === i && <i>{mine(step) ? '✦' : '?'}</i>}
            {q.name}
            {!q.alive && <Dead />}
          </button>
        ))}
      </div>
      {(act?.options.length || s.names.length > 0) && (
        <select
          aria-label={act?.options.length ? act.title : 'Son rôle, d’après toi'}
          value={role}
          disabled={step > 0}
          onChange={e => name(e.target.value)}
        >
          <option value="">{act?.options.length ? 'Choisis le rôle…' : 'Son rôle, d’après toi…'}</option>
          {(act?.options.length ? act.options : s.names).map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      <button type="button" className="submit" disabled={pending || !ready} onClick={submit}>
        {ready ? verb + ' ' + s.roster[here!].name : here === undefined ? 'Choisis un nom' : 'Choisis un rôle'}
      </button>
      <button type="button" className="link back" disabled={pending || !step} onClick={() => go(step - 1)}>
        {step ? 'Étape d’avant' : 'Ensuite : ' + (mine(1) ? 'un autre nom' : 'un soupçon')}
      </button>
      {power?.optional && (
        <button
          type="button"
          className="link"
          disabled={pending}
          onClick={() => {
            pass(!skip)
            fill([])
            go(0)
            name('')
          }}
        >
          {skip ? 'Finalement, utiliser mon pouvoir' : 'Garder mon pouvoir pour plus tard'}
        </button>
      )}
    </div>
  )
}
