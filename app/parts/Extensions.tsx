// Choix de la difficulté, et des rôles un par un.
import {Power} from './RoleGuide'
import {
  available,
  category,
  editions,
  flag,
  has,
  impact,
  levelName,
  levels,
  presetIndex,
  presets,
  roleBit,
  roleBits,
  roles
} from '../../lib/script'

export function Extensions({
  mask,
  change,
  busy,
  children
}: {
  children?: React.ReactNode
  mask: number
  change?: (v: number) => void
  busy: boolean
}) {
  const bits = roleBits(mask),
    selected = presetIndex(mask)
  return (
    <div className="extensions">
      <div className="levels">
        {presets.map((preset, i) => (
          <button
            type="button"
            className="dark"
            key={i}
            disabled={busy || !change}
            aria-pressed={i === selected}
            onClick={() => change?.(preset.mask)}
          >
            {levels[i]}
            <small>{available(preset.mask).length} rôles</small>
          </button>
        ))}
      </div>
      <p className="presetInfo">
        {presets[selected]?.description || 'Sélection personnalisée · ' + available(mask).length + ' rôles possibles.'}
      </p>
      {children}
      <details className="tableRules rolePicker">
        <summary>Choisir les rôles un par un</summary>
        <small>Estimations de l’appli · Joueur = difficulté du pouvoir. Table = difficulté pour comprendre ses effets.</small>
        {selected === 0 && <small>Ajouter un rôle remplace le tirage débutant par un tirage personnalisé.</small>}
        <small>22 rôles de base · {available(mask).length - 22} ajoutés</small>
        {editions.map(e => {
          const group = e.ids.reduce((m, id) => m + roleBit(id), 0)
          const chosen = e.ids.filter(id => has(bits, id))
          const all = chosen.length === e.ids.length
          return (
            <details key={e.name} className="edition">
              <summary>
                {e.name}{' '}
                <strong>
                  {chosen.length}/{e.ids.length}
                </strong>
              </summary>
              <small>
                Version bêta · ces rôles peuvent être tirés au sort. Les déclarations orales sont à signaler sur la carte. Les questions
                sont guidées.
              </small>
              {change && (
                <button
                  type="button"
                  className="dark"
                  disabled={busy}
                  onClick={() => change(flag + bits - chosen.reduce((m, id) => m + roleBit(id), 0) + (all ? 0 : group))}
                >
                  {all ? 'Tout décocher' : 'Tout cocher'}
                </button>
              )}
              {e.ids.map(id => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={has(bits, id)}
                    disabled={!change || busy}
                    onChange={() => change?.(flag + bits + (has(bits, id) ? -1 : 1) * roleBit(id))}
                  />
                  <span>
                    <strong>
                      {roles[id]} · {category(id)}
                    </strong>
                    <small>
                      Joueur : {levelName(id)} · Table : {levels[impact[id] - 1]}
                    </small>
                    <Power i={id} />
                  </span>
                </label>
              ))}
            </details>
          )
        })}
      </details>
    </div>
  )
}
