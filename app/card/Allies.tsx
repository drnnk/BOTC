import {category, distribution} from '../../lib/script'
// À 5 ou 6, le Démon et son Adepte ne se connaissent pas. À partir de 7, ils se voient dès la première nuit.
// La règle est la même pour tous et ne dépend que du nombre de joueurs : la rappeler ne trahit personne.
export const KNOWN = 7
export const alliesRule = (n: number) =>
  n < KNOWN
    ? 'À ' + n + ' joueurs, le Démon et son Adepte ne se connaissent pas.'
    : 'À ' +
      n +
      ' joueurs, le Démon et ' +
      (distribution(n)[2] > 1 ? 'ses Adeptes' : 'son Adepte') +
      ' se connaissent depuis la première nuit.'
export const Allies = ({n}: {n: number}) => (
  <div className="allies">
    <strong>Rappel</strong>
    <p>{alliesRule(n)}</p>
    <p>{n < KNOWN ? 'À 7 ou plus, ils se connaîtraient.' : 'À 5 ou 6, ils ne se connaîtraient pas.'}</p>
  </div>
)
// Sur la carte du Mal, à 5 ou 6 : à la place des noms, ce qu'il lui reste à faire.
export const LoneEvil = ({n, role}: {n: number; role: number}) =>
  n < KNOWN ? (
    <section className="clue team">
      <div>
        <span className="clueLabel">À {n} joueurs, le Mal ne se connaît pas</span>
        <strong className="clueNames">
          <b>{category(role) === 'Démon' ? 'Trouve ton Adepte' : 'Trouve le Démon'}</b>
        </strong>
        <span className="clueEcho">Sans te faire repérer par les autres.</span>
      </div>
    </section>
  ) : null
