'use client'
import {useEffect, useState} from 'react'
import type {View} from '../../lib/engine/view'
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
  n30: 'Avec qui veux-tu boire ?',
  n32: 'Quel Démon veux-tu empêcher de tuer ?',
  n33: 'Quelles deux personnes veux-tu observer ?',
  n34: 'De qui devines-tu le rôle ?',
  n35: 'Quelles deux personnes veux-tu protéger ?',
  n36: 'Quel rôle veux-tu rendre ivre ?',
  n39: 'Qui veux-tu ramener à la vie ?',
  n44: 'Qui veux-tu sauver du vote de demain ?',
  n45: 'Qui veux-tu tuer pour te venger ?',
  n46: 'Qui veux-tu tuer cette nuit ?',
  n48: 'Qui veux-tu empoisonner ?',
  n49: 'Qui veux-tu tuer cette nuit ?',
  n50: 'Qui veux-tu tuer cette nuit ?',
  n51: 'Quelles deux personnes veux-tu tuer ?',
  n53: 'Qui veux-tu charmer ?',
  n55: 'Quel pouvoir veux-tu emprunter ?',
  n56: 'Quelles deux personnes veux-tu comparer ?',
  n64: 'À qui veux-tu imposer un rôle ?',
  n65: 'Qui veux-tu maudire ?',
  n66: 'Qui veux-tu transformer ?',
  n68: 'Qui veux-tu tuer cette nuit ?',
  n69: 'Qui veux-tu tuer cette nuit ?',
  n70: 'Qui veux-tu tuer cette nuit ?',
  n71: 'Qui veux-tu tuer cette nuit ?'
}
// La nuit, le même panneau pour tout le monde : même grille de noms, même nombre de touches, même bouton allumé au même moment.
// Un pouvoir prend les premières touches, un nom sans importance complète.
export function NightPick({s, send, pending}: {s: View; send: (op: string, value: string) => void; pending: boolean}) {
  const p = s.me,
    self = s.roster.findIndex(q => q.name === p.name)
  const [picked, pick] = useState<number[]>([]),
    [role, name] = useState(''),
    [skip, pass] = useState(false)
  const power: Quiz | undefined =
    s.actions[0] ??
    (s.choices.length
      ? {id: 'base', title: asks['n' + p.role] || 'Qui vises-tu ?', count: s.needed, people: s.choices, options: [], optional: false}
      : undefined)
  const act = skip ? undefined : power,
    real = act?.count || 0,
    size = Math.max(s.slots, real)
  const mine = (k: number) => k < real
  const can = (i: number, k: number) => (mine(k) ? act!.people.includes(i) : i !== self)
  const step = Math.min(picked.length, size - 1),
    wantsRole = !!act?.options.length || s.names.length > 0
  const full = picked.length === size && (!wantsRole || !!role)
  // Prêt une fois, prêt pour la nuit : changer d'avis ne fait pas attendre les autres. Redemandé à chaque nouvelle si l'envoi s'est perdu.
  useEffect(() => {
    if (full && !p.armed) send('armed', p.scene)
  }, [full, s])
  const tap = (i: number) => {
    const at = picked.indexOf(i)
    if (at >= 0) pick(picked.slice(0, at))
    else if (picked.length < size) pick([...picked, i])
    else pick([...picked.slice(0, -1), i])
  }
  // Un nom de soupçon ne change rien à la partie, et on le dit : il fait seulement bouger tous les doigts pareil.
  const title = mine(step)
    ? asks[act!.id] || act!.title
    : p.good
      ? 'Sur qui as-tu des soupçons ?'
      : 'Sur qui veux-tu faire peser les soupçons ?'
  const count = size === 3 ? 'trois' : 'deux'
  const hint = mine(step)
    ? real === size
      ? 'Tous ces noms comptent.'
      : (real > 1 ? 'Tes ' + real + ' premiers noms comptent. ' : 'Ce nom compte. ') +
        (p.good ? 'Ensuite, tu diras sur qui tu as des soupçons' : 'Ensuite, tu diras sur qui faire peser les soupçons') +
        ', juste pour ne pas te faire repérer.'
    : real
      ? 'Ça ne change rien à la partie. Tout le monde touche ' + count + ' noms, pour que personne ne se fasse repérer.'
      : 'Touche ' + count + ' noms. Ça ne change rien à la partie, c’est juste pour que personne ne se fasse repérer.'
  const said = (from: number, to: number) =>
    picked
      .slice(from, to)
      .map(i => s.roster[i].name)
      .join(' et ')
  const rest = picked.slice(real)
  function submit() {
    if (!act && !skip) send('suspect', s.turn + ':' + picked.join(':'))
    else if (power!.id === 'base') send('select', picked.slice(0, real).join(',') + (rest.length ? '|' + rest.join(':') : ''))
    else
      send(
        'action',
        JSON.stringify({id: power!.id, targets: picked.slice(0, real), option: act?.options.length ? role : '', skip, guess: rest})
      )
  }
  const label = p.good ? 'Tes soupçons : ' : 'Soupçons sur : '
  return (
    <div className="picker nightPick">
      <div className="choiceHead">
        <strong>{title.replace(/ \?/g, '\u00a0?')}</strong>
        <small>{hint}</small>
      </div>
      <div className="targets">
        {s.roster.map((q, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={picked.includes(i)}
            disabled={pending || (!picked.includes(i) && !can(i, step))}
            onClick={() => tap(i)}
          >
            {picked.includes(i) ? picked.indexOf(i) + 1 + ' · ' : ''}
            {q.name}
            {!q.alive && <Dead />}
          </button>
        ))}
      </div>
      {wantsRole && (
        <select aria-label={act?.options.length ? act.title : 'Son rôle, d’après toi'} value={role} onChange={e => name(e.target.value)}>
          <option value="">{act?.options.length ? 'Choisis le rôle…' : 'Son rôle, d’après toi…'}</option>
          {(act?.options.length ? act.options : s.names).map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      <p className="recap" aria-live="polite">
        <span>{real ? 'Ton choix : ' + (said(0, real) || '…') : label + (said(0, size) || '…')}</span>
        <span>{real && real < size ? label + (said(real, size) || '…') : '\u00a0'}</span>
      </p>
      {power?.optional && (
        <button
          type="button"
          className="link"
          disabled={pending}
          onClick={() => {
            pass(!skip)
            pick([])
            name('')
          }}
        >
          {skip ? 'Finalement, utiliser mon pouvoir' : 'Garder mon pouvoir pour plus tard'}
        </button>
      )}
      <button type="button" className={'submit' + (full && s.go ? ' lit' : '')} disabled={pending || !full || !s.go} onClick={submit}>
        {!full
          ? 'Choisis ' + (picked.length < size ? size - picked.length + ' nom' + (size - picked.length > 1 ? 's' : '') : 'un rôle')
          : s.go
            ? 'Valider'
            : 'On attend tout le monde · ' + s.armed + ' / ' + s.roster.length}
      </button>
    </div>
  )
}
