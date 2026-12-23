import {Dead} from '../parts/Icon'
import {useSession} from '../session'
// Une grille de prénoms à toucher, puis un bouton qui dit exactement ce qui va se passer.
export function Targets({op, valid}: {op: 'select' | 'nom' | 'shot'; valid: (i: number) => boolean}) {
  const {s, p, send, pending, panels} = useSession(),
    {intent, chosen, choose, clear} = panels
  const list = op === intent ? chosen : [],
    amount = op === 'select' ? s.needed : 1
  const label = op === 'nom' ? 'Nommer' : op === 'shot' ? 'Confirmer le tir sur' : 'Valider'
  const names = list.map(i => s.roster[i].name).join(' et ')
  const tap = (i: number) =>
    choose(op, list.includes(i) ? list.filter(j => j !== i) : list.length === amount ? [...list.slice(0, -1), i] : [...list, i])
  return (
    <div className="picker">
      {op === 'select' && p.role === 5 && <p>Tu peux te choisir et choisir les morts. Le résultat concerne la paire entière.</p>}
      <strong aria-live="polite">
        {list.length} / {amount} · {names || 'Aucune cible'}
      </strong>
      <div className="targets">
        {s.roster.map(
          (q, i) =>
            valid(i) && (
              <button type="button" key={i} aria-pressed={list.includes(i)} disabled={pending} onClick={() => tap(i)}>
                {list.includes(i) ? '✓ ' : ''}
                {q.name}
                {!q.alive && <Dead />}
              </button>
            )
        )}
      </div>
      {op === 'nom' && list.length === 1 && !s.roster[list[0]].alive && (
        <p role="status">
          {names} est déjà parmi les morts. Tu peux quand même proposer ce nom. Si le vote aboutit, personne d’autre ne sera exécuté
          aujourd’hui.
        </p>
      )}
      <button className="submit" disabled={pending || list.length !== amount} onClick={() => send(op, list.join(','))}>
        {list.length === amount
          ? label + ' ' + names
          : 'Choisis ' + (amount - list.length) + ' cible' + (amount - list.length > 1 ? 's' : '')}
      </button>
      {list.length > 0 && (
        <button className="dark" onClick={clear}>
          Effacer la sélection
        </button>
      )}
    </div>
  )
}
