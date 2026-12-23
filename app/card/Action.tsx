'use client'
// Un pouvoir à utiliser hors de la nuit masquée : des noms, parfois un rôle, puis confirmer.
import {useState} from 'react'
import {Dead} from '../parts/Icon'
import type {View} from '../session'

export function Action({
  q,
  s,
  send,
  pending
}: {
  q: View['actions'][number]
  s: View
  send: (op: string, value: string) => void
  pending: boolean
}) {
  const [targets, choose] = useState<number[]>([]),
    [option, setOption] = useState('')
  const submit = (skip = false) => send('action', JSON.stringify({id: q.id, targets, option, skip}))
  return (
    <div className="picker">
      <strong>{q.title}</strong>
      {q.count > 0 && (
        <>
          <p>
            {targets.length} / {q.count}
            {targets.length > 0 && ' · ' + targets.map(i => s.roster[i].name).join(', ')}
          </p>
          <div className="targets">
            {q.people.map(i => (
              <button
                type="button"
                disabled={pending}
                key={i}
                aria-pressed={targets.includes(i)}
                onClick={() => choose(targets.includes(i) ? targets.filter(j => j !== i) : [...targets, i].slice(-q.count))}
              >
                {targets.includes(i) ? '✓ ' : ''}
                {s.roster[i].name}
                {!s.roster[i].alive && <Dead />}
              </button>
            ))}
          </div>
        </>
      )}
      {!!q.options.length && (
        <select aria-label={q.title} value={option} onChange={ev => setOption(ev.target.value)}>
          <option value="">Choisir…</option>
          {q.options.map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      <button disabled={pending || targets.length !== q.count || (!!q.options.length && !option)} onClick={() => submit()}>
        Confirmer
      </button>
      {q.optional && (
        <button className="dark" disabled={pending} onClick={() => submit(true)}>
          Passer
        </button>
      )}
    </div>
  )
}
