// Les règles du jeu et la liste des personnages.
import {Coin, Power} from './RoleGuide'
import {withRoles} from './RoleLink'
import {available, category, families, levelName, roles} from '../../lib/script'

export function Rules({mask}: {mask: number}) {
  return (
    <>
      <details>
        <summary>Les {available(mask).length} personnages</summary>
        <article>
          {roles.map(
            (x, i) =>
              available(mask).includes(i) && (
                <div className="bio" key={x}>
                  <Coin i={i} />
                  <div>
                    <strong>{x}</strong> · {category(i)} · {levelName(i)}
                    <br />
                    <Power i={i} />
                  </div>
                </div>
              )
          )}
        </article>
      </details>
      <details>
        <summary>Comment jouer ?</summary>
        <article>
          <h3>La séance de minuit</h3>Riviera, 1956. Chaque fois que vous franchissez la porte du Mystique, vous revenez dans le grand
          salon. Personne ne sortira tant que le Démon sera en vie. Il porte le visage de l’un de vous. Ses Adeptes couvrent ses traces.
          Chaque soir, la séance de spiritisme est obligatoire. À minuit, les anciens clients morts à l’hôtel répondent à vos questions à
          travers les cartes. Certains messages sont trompeurs.<h3>Dans l’appli</h3>Asseyez-vous en cercle. Chacun choisit sa place sur le
          plateau en respectant le sens horaire. Une fois tout le monde inscrit, chacun appuie sur « C’est bon pour moi ». Activez la voix
          sur un seul téléphone si vous voulez entendre les annonces. Le menu ☰ reste accessible à chaque phase.
          <h3>Deux camps</h3>Pour libérer les invités, le Bien doit éliminer le Démon. Le Mal gagne s’il ne reste que deux joueurs vivants.
          Si les deux camps devaient gagner en même temps, le Bien gagne. Les pouvoirs peuvent modifier ces conditions.
          <h3>Quatre catégories de rôles</h3>Chaque rôle appartient à une catégorie. Quand une carte dit « un Médium », ça ne désigne pas un
          rôle précis : ça veut dire n’importe quel rôle de cette catégorie.
          <ul className="families">
            {Object.entries(families).map(([k, f]) => (
              <li key={k}>
                <b>{f.plural}</b> : {withRoles(f.what)}
              </li>
            ))}
          </ul>
          <h3>La nuit</h3>Restez silencieux. Ouvrez votre carte, faites vos choix, puis lisez les indices au réveil. La nuit attend toutes
          les actions avant le réveil. À partir de sept joueurs, le Mal se reconnaît et le Démon reçoit trois bluffs. Un personnage ivre ou
          empoisonné perd son pouvoir sans le savoir et peut recevoir de fausses informations.
          <h3>Le jour</h3>Parlez librement, mentez ou isolez-vous pour échanger. Pour tirer ou bluffer, ouvre le menu ☰, puis « Tir du
          {withRoles('Briseur')} ». Tout le monde doit confirmer pour passer aux nominations, y compris les morts. Chaque vivant peut nommer
          une fois par jour. Chacun peut être nommé une fois, même mort ou par lui-même. Écoutez la défense.
          <h3>Le vote</h3>Levez ou baissez votre main à l’écran. Elle est comptée dans le sens horaire, en terminant par l’accusé. Un mort
          devient un fantôme : c’est une séance de spiritisme, alors tout le monde l’entend encore. Il parle, gagne avec son camp et garde
          un seul vote jusqu’à la fin. Il n’a plus de pouvoir et ne nomme plus.
          <p>
            Il faut au moins la moitié des vivants, arrondie au supérieur. Seul le meilleur score sans égalité entraîne une exécution quand
            les nominations prennent fin. On peut exécuter à nouveau quelqu’un qui est déjà parmi les morts.
          </p>
          <h3>Cercle automatique</h3>Les arbitrages facultatifs sont programmés. En démo, les six autres sièges jouent automatiquement, sans
          simuler les conversations. Les cartes de tarot illustrent les personnages. Leurs titres ne changent pas les pouvoirs.{' '}
        </article>
      </details>
    </>
  )
}
