// La façade de l’hôtel, en haut de l’accueil.
import {Arcane} from './Tarot'
import {hotel} from '../../lib/hotel'

export function Palace({compact}: {compact: boolean}) {
  return (
    <div className={'palace' + (compact ? ' compact' : '')}>
      {!compact && (
        <div className="palacePrint" aria-hidden="true">
          <div className="fan">
            <Arcane i={0} />
            <Arcane i={5} />
            <Arcane i={4} />
          </div>
        </div>
      )}
      <div className="year">
        <i /> RIVIERA · 1956 <i />
      </div>
      <h1>{hotel}</h1>
      <div className="hotelSign">HÔTEL</div>
      {!compact && (
        <p>
          Des démons vous retiennent dans cet hôtel.
          <br />
          Les morts savent qui se cache parmi vous.
        </p>
      )}
    </div>
  )
}
