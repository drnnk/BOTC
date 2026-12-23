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
// La nuit, le même panneau pour tout le monde : même grille de noms, même nombre de touches, même bouton allumé au même moment.
// Chaque nom touché va dans une case. Les premières servent au pouvoir (✦), les autres au soupçon (?), et chacune a sa croix pour se corriger.
// Les deux sortes ont la même taille et la même couleur : seuls le signe et le mouvement changent. De loin, rien ne dit qui a un pouvoir.
export function NightPick({s, send, pending}: {s: View; send: (op: string, value: string) => void; pending: boolean}) {
  const p = s.me,
    self = s.roster.findIndex(q => q.name === p.name)
  const [cells, fill] = useState<(number | undefined)[]>([]),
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
  const all = Array.from({length: size}, (_, k) => cells[k]),
    free = all.indexOf(undefined),
    // La case que remplira le prochain nom. Tout est plein : c'est la dernière qui change.
    next = free < 0 ? size - 1 : free
  const mine = (k: number) => k < real
  const can = (i: number) => (mine(next) ? act!.people.includes(i) : i !== self)
  const wantsRole = !!act?.options.length || s.names.length > 0,
    full = free < 0 && (!wantsRole || !!role)
  // Prêt une fois, prêt pour la nuit : changer d'avis ne fait pas attendre les autres. Redemandé à chaque nouvelle si l'envoi s'est perdu.
  useEffect(() => {
    if (full && !p.armed) send('armed', p.scene)
  }, [full, s])
  const put = (k: number, i: number | undefined) => fill(all.map((c, j) => (j === k ? i : c)))
  const tap = (i: number) => (all.includes(i) ? put(all.indexOf(i), undefined) : put(next, i))
  // Un nom de soupçon ne change rien à la partie, et on le dit : il fait seulement bouger tous les doigts pareil.
  const title = mine(next)
    ? asks[act!.id] || act!.title
    : p.good
      ? 'Sur qui as-tu des soupçons ?'
      : 'Sur qui veux-tu faire peser les soupçons ?'
  const count = size === 3 ? 'trois' : 'deux'
  const hint = mine(next)
    ? 'C’est ton pouvoir : ' + (real > 1 ? 'ces noms comptent' : 'ce nom compte') + ' vraiment.'
    : real
      ? 'Rien à voir avec ton pouvoir. Tout le monde le fait, pour que personne ne se fasse repérer.'
      : 'Touche ' + count + ' noms. Sans effet sur la partie : tout le monde le fait, pour que personne ne se fasse repérer.'
  function submit() {
    const targets = all.slice(0, real),
      guess = all.slice(real)
    if (!act && !skip) send('suspect', s.turn + ':' + all.join(':'))
    else if (power!.id === 'base') send('select', targets.join(',') + (guess.length ? '|' + guess.join(':') : ''))
    else send('action', JSON.stringify({id: power!.id, targets, option: act?.options.length ? role : '', skip, guess}))
  }
  const missing = all.filter(c => c === undefined).length
  return (
    <div className="picker nightPick">
      <div className="choiceHead">
        <strong>{title.replace(/ \?/g, '\u00a0?')}</strong>
        <small>{hint}</small>
      </div>
      <div className="targets">
        {s.roster.map((q, i) => {
          const k = all.indexOf(i)
          return (
            <button
              type="button"
              key={i}
              aria-pressed={k >= 0}
              data-kind={k < 0 ? undefined : mine(k) ? 'pouvoir' : 'soupçon'}
              disabled={pending || (k < 0 && !can(i))}
              onClick={() => tap(i)}
            >
              {k >= 0 && <i>{mine(k) ? '✦' : '?'}</i>}
              {q.name}
              {!q.alive && <Dead />}
            </button>
          )
        })}
      </div>
      {wantsRole && (
        <select aria-label={act?.options.length ? act.title : 'Son rôle, d’après toi'} value={role} onChange={e => name(e.target.value)}>
          <option value="">{act?.options.length ? 'Choisis le rôle…' : 'Son rôle, d’après toi…'}</option>
          {(act?.options.length ? act.options : s.names).map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      <div className="cells" aria-live="polite">
        {all.map((i, k) => (
          <button
            type="button"
            key={k + ':' + i}
            data-kind={mine(k) ? 'pouvoir' : 'soupçon'}
            disabled={pending || i === undefined}
            aria-label={i === undefined ? undefined : 'Annuler ' + s.roster[i].name}
            onClick={() => put(k, undefined)}
          >
            <small>{mine(k) ? '✦ Pouvoir' : '? Soupçon'}</small>
            <b>{i === undefined ? '…' : s.roster[i].name}</b>
            <em>{i === undefined ? '' : '✕'}</em>
          </button>
        ))}
      </div>
      {power?.optional && (
        <button
          type="button"
          className="link"
          disabled={pending}
          onClick={() => {
            pass(!skip)
            fill([])
            name('')
          }}
        >
          {skip ? 'Finalement, utiliser mon pouvoir' : 'Garder mon pouvoir pour plus tard'}
        </button>
      )}
      <button type="button" className={'submit' + (full && s.go ? ' lit' : '')} disabled={pending || !full || !s.go} onClick={submit}>
        {!full
          ? 'Choisis ' + (missing ? missing + ' nom' + (missing > 1 ? 's' : '') : 'un rôle')
          : s.go
            ? 'Valider'
            : 'On attend tout le monde · ' + s.armed + ' / ' + s.roster.length}
      </button>
    </div>
  )
}
