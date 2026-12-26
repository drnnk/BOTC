import {withRoles} from './RoleLink'
import type {View as State} from '../../lib/engine/view'
import {situations} from '../../lib/situations'
import {useState} from 'react'
type Lesson = [string, ...string[]]
export function lesson(mode: string, s?: State, pc = false): Lesson {
  if (!s) {
    if (mode === 'create')
      return [
        'Crée la table sur un seul téléphone.',
        'Choisis un prénom que les autres reconnaîtront, puis le nombre de joueurs. Pour une première partie, garde le niveau Débutant. Les personnages proposés sont les rôles possibles, pas la distribution réelle.',
        'Appuie sur « Créer la table ». Montre ensuite le QR code à tes amis ou copie le lien. Tu joues aussi et tu ne verras pas leurs cartes.'
      ]
    if (mode === 'join')
      return [
        'Entre ton prénom et le code de la table.',
        'Utilise un prénom unique. Si tu as scanné le QR code, vérifie le code déjà rempli. Sinon, recopie celui affiché sur le téléphone qui a créé la table.',
        'Appuie sur « Rejoindre la table ». Garde ce téléphone et ce navigateur pour toute la partie. Si le code est refusé, vérifie-le avec le groupe.'
      ]
    return [
      'Première partie ? Commence ici.',
      'Installez-vous en cercle, à 5–15, chacun avec son téléphone. Une seule personne crée la table. Les autres la rejoignent avec le QR code. L’appli fait le Cercle, tout le monde joue.',
      'Le Bien cherche à tuer le Démon. Le Mal cherche à garder le Démon en vie jusqu’à ce qu’il ne reste que deux survivants. Certains pouvoirs changent ces règles. Tu découvriras ton camp sur ta carte secrète.',
      'La nuit, reste silencieux et suis les instructions de ta carte. Le jour, parle aux autres pour comparer vos indices. Tu peux dire la vérité, mentir ou garder un secret. Ne montre pas ton écran.',
      'Ensuite, vous pouvez proposer des suspects et voter pour une exécution. Une nouvelle nuit commence si personne n’a gagné. Si tu meurs, tu deviens un fantôme : la séance te permet de continuer à parler, de voter encore une fois, et de gagner.',
      'Pour apprendre en solo, choisis « Essayer en solo ». Sur ordinateur, le test côte à côte permet de jouer toi-même tous les personnages.'
    ]
  }
  const p = s.me,
    dead = p.alive
      ? ''
      : p.ghost
        ? 'Tu es un fantôme. Comme c’est une séance de spiritisme, tout le monde t’entend encore : tu peux parler et gagner avec ton équipe. Tu ne peux plus nommer, et il te reste un seul vote. Garde-le pour un moment décisif.'
        : 'Tu es un fantôme et tu as utilisé ton vote. La séance continue : tu peux toujours discuter, participer aux confirmations et gagner avec ton équipe.'
  const waiting =
    'Tu as confirmé. Attends les autres ou appuie sur « C’est noté ✓ · Annuler » pour revenir sur ton choix tant que la phase continue.'
  const threshold = Math.ceil(s.total / 2)
  const votes =
    'Avec ' +
    s.total +
    ' vivants, il faut au moins ' +
    threshold +
    ' voix pour envisager une exécution. Les votes des fantômes comptent aussi. Exemple à 7 vivants, 4 contre Lou puis 4 contre Iris donnent une égalité. Si personne ne fait mieux, personne n’est exécuté.'
  const flow = pc
    ? 'Dans chaque colonne, lève la main du joueur ou touche « M’abstenir ». Le vote se termine dès que tout le monde a répondu. « Compter les voix », en haut de l’écran, le termine tout de suite.'
    : s.demo
      ? 'Choisis de voter pour l’exécution ou de t’abstenir. L’appli fait voter les autres joueurs.'
      : 'Le décompte démarre dès que tout le monde a choisi, ou après 20 secondes. Il avance toutes les 3 secondes dans le sens horaire, à partir de la personne qui suit le suspect. Le suspect vote en dernier. Prépare ta main avant ton tour.'
  switch (s.phase) {
    case 'Salon':
      return s.demo
        ? [
            'Choisis un rôle ou laisse faire le hasard.',
            'Tu joues avec six joueurs simulés. Pour apprendre, essaie le Porte-Étoile. Tu recevras un indice dès la première nuit.',
            'Appuie sur « Commencer » pour distribuer les rôles. Les joueurs simulés font leurs choix, sans simuler les conversations.'
          ]
        : [
            p.ready
              ? 'Ta place est confirmée. Attends les autres.'
              : s.roster.find(q => q.name === p.name)?.place
                ? 'Vérifie tes deux voisins avant de confirmer.'
                : 'Touche ta place sur le plateau.',
            pc
              ? 'Choisis une place différente dans chaque colonne. « Tout le monde confirme » distribue ensuite les rôles.'
              : s.host
                ? 'Montre le QR code à chacun ou partage le lien. « ‹ Retour » te ramène aux invitations, puis au nombre de joueurs et au niveau.'
                : 'Attends que tous les joueurs aient rejoint la même table. L’ordre de connexion ne détermine pas les places.',
            'Décidez ensemble qui est assis à la place 1. En regardant la table du dessus, numérotez les places dans le sens des aiguilles d’une montre. Si ta place est prise, demande à la personne de la libérer.',
            'Compare les noms à gauche et à droite avec tes voisins réels. Certains pouvoirs en dépendent. En cas d’erreur, touche une place libre ou « Libérer ma place ». Un changement annule les confirmations.',
            'Quand toutes les places sont occupées et que vous êtes au moins cinq, chacun appuie sur « C’est bon pour moi ». La dernière confirmation lance la partie.'
          ]
    case 'Nuit':
      return [
        'Garde le silence et consulte ta carte en privé.',
        'Cache ton écran. Glisse d’un coup de pouce vers le haut depuis la flèche du bas pour voir ton personnage, ton camp et ton pouvoir. Ne dis pas si tu as une action. Les réveils se font dans un ordre précis.',
        'Un geste vif suffit, même court. Si tu glisses lentement, monte jusqu’au tiers de l’écran, sinon la carte redescend. Pour la fermer, glisse vers le bas, n’importe où sur la carte, ou touche « Masquer ». Touche « Faire mon choix » sur la carte. Tout le monde répond au même nombre de questions, une à la fois : d’abord ton pouvoir si tu en as un, puis tes soupçons. Valide dès que tu es prêt, l’appli attend les autres. Au clavier, appuie sur Entrée pour ouvrir et Échap pour masquer.',
        'À la première nuit, certains personnages reçoivent uniquement un indice. Le Masque cornu n’attaque pas encore.',
        (s?.paper
          ? 'Lis ensuite une page de la gazette et réponds à sa question. Une bonne réponse fait monter la cabine d’un étage. '
          : '') +
          'Garde un œil sur ta carte jusqu’au réveil, un pouvoir peut agir plus tard. Le jour se lève quand tout le monde a choisi' +
          (s?.paper ? ' et lu une page.' : '.'),
        dead
      ]
    case 'Réveil':
      return [
        p.pass ? waiting : p.alive ? 'Lis tes indices en privé, puis confirme.' : 'Confirme quand tu es prêt pour le jour.',
        'Pour lire ta carte, glisse d’un coup de pouce vers le haut depuis la flèche en bas de l’écran. ' +
          (s?.paper
            ? 'Tes indices de la nuit sont là, avec une page de la gazette.'
            : 'Tout le monde le fait, même sans indice, et « Passer au jour » s’allume pour toute la table en même temps.'),
        'Ouvre ta carte et lis les informations de cette nuit. Un indice peut être faux, notamment en cas d’ivresse ou de poison. Si tu ne reçois rien, relis quand ton pouvoir agit.',
        ...(s?.paper
          ? [
              'Réponds aussi à la question de la gazette, sans elle tu ne peux pas passer au jour. Ce n’est qu’une histoire, aucun indice ne s’y cache.'
            ]
          : []),
        'Touche « Masquer » avant de montrer ton écran. Appuie sur « Passer au jour ». Attends que tout le monde ait confirmé avant de parler. Les morts de la nuit seront annoncées au début du jour.',
        dead
      ]
    case 'Discussion':
      return [
        p.pass
          ? waiting
          : s.demo
            ? 'En vraie partie, vous parleriez en groupes de 2 ou 3.\nIci, passe aux nominations.'
            : s.call >= 0
              ? 'Revenez vous asseoir, les nominations arrivent.'
              : s.talk.length
                ? 'Lis ce que disent les bots' + (s.humans > 1 ? ' et parlez-en entre vous.' : '.')
                : 'Levez-vous, parlez en groupes de 2 ou 3.',
        s.talk.length > 0
          ? 'Les bots annoncent un rôle et leurs indices. Ceux du Mal mentent. Ils n’entendent pas ce que vous dites, mais ils écoutent la rumeur : le nom que tu touches avant les nominations compte pour eux.'
          : '',
        'On a le droit de quitter sa chaise, de chuchoter ou de s’isoler. Qui parle avec qui, c’est déjà un indice. À partir de sept joueurs, le Mal se connaît et peut en profiter. À cinq ou six, il doit se trouver.',
        'Lisez le bilan de la nuit. Une mort ne révèle pas le personnage. Si la nuit n’a emporté personne, une protection est une explication possible.',
        'Pour commencer, demande « Qui a obtenu un indice cette nuit ? ». Compare les réponses. Si tu es du Bien, cherche les contradictions. Si tu es du Mal, tu peux prétendre être un autre personnage.',
        'Ouvre le guide des personnages pour comprendre les pouvoirs possibles. Pour annoncer un tir ou bluffer, va dans le menu ☰ puis Tirer sur quelqu’un. Si ta carte demande une action de jour, ouvre-la et touche « Faire mon choix ».',
        'Pour réagir sans parler, ouvre ta carte et touche jusqu’à cinq smileys. Ils s’envolent sur tous les téléphones, sans ton nom. L’appli dit qui les envoyait à la fin de la partie.',
        'Relis ta carte quand tu veux : la refermer envoie toujours un smiley, et parfois il en part un de personne. Impossible de savoir qui lisait et qui plaisantait.',
        'Quand la discussion est terminée, appuie sur « Passer aux nominations » et touche un nom : ton Démon si tu es du Bien, la personne à faire soupçonner si tu es du Mal. Personne ne verra ta réponse. Si un nom sort vraiment du lot, une rumeur circule. C’est aussi le bon moment pour relire ta carte. Chaque personne prête est signalée à toute la table. À la moitié, il reste une minute pour revenir s’asseoir.',
        dead
      ]
    case 'Nominations':
      return [
        p.pass ? waiting : !p.alive || p.nominated ? 'Passe pour laisser les autres proposer un suspect.' : 'Propose un suspect ou passe.',
        'Pour accuser, touche « Nommer une personne », choisis un nom puis confirme. Explique tes raisons à voix haute. Nommer ouvre un débat, sans donner automatiquement ta voix.',
        'Chaque vivant peut nommer une fois par jour. Chaque personne peut être nommée une fois par jour. Tu peux te nommer ou nommer un mort. Une exécution sur un mort consomme celle du jour.',
        s.botNom
          ? 'En solo, « Passer sans nommer » conclut les nominations. L’autre bouton laisse un joueur simulé proposer une accusation.'
          : 'Si personne ne veut nommer, tout le monde appuie sur « Passer sans nommer ». Si quelqu’un nomme, tu pourras voter même si tu avais passé.',
        votes,
        s.block
          ? 'Si vous clôturez maintenant, ' + s.block + ' est en tête avec ' + s.high + ' voix.'
          : 'Si vous clôturez maintenant, personne ne sera exécuté.',
        dead
      ]
    case 'Défense':
      return [
        p.pass
          ? waiting
          : s.demo
            ? (p.name === s.nom
                ? 'En vraie partie, tu te défendrais à voix haute.'
                : 'En vraie partie, ' + s.nom + ' se défendrait à voix haute.') + '\nIci, passe au vote.'
            : p.name === s.nom
              ? 'C’est à toi de te défendre.'
              : s.roster.find(q => q.name === s.nom)?.bot
                ? 'Lis ce que dit ' + s.nom + ', puis passe au vote.'
                : 'La parole est à ' + s.nom + '.',
        'La personne qui accuse explique ses soupçons. La personne nommée répond, donne un alibi ou conteste les indices. Elle peut mentir. Une bougie brûle chaque minute, juste pour se repérer : rien ne se passe quand elles s’éteignent, laissez-la terminer.',
        'Appuie sur « Passer au vote » quand tu as fini d’écouter. Tu n’as pas encore voté.',
        flow,
        votes,
        dead
      ]
    case 'Vote':
      return [
        !p.alive && !p.ghost
          ? s.demo
            ? 'Appuie sur « Voir le résultat ».'
            : 'Tu as déjà utilisé ton vote de fantôme.'
          : p.counted
            ? p.hand
              ? 'Ta voix est comptée.'
              : p.pass
                ? 'Tu t’abstiens.'
                : 'Ton tour est passé sans ta main : ça compte comme une abstention.'
            : s.demo
              ? 'Vote ou abstiens-toi.'
              : p.hand
                ? 'Main levée pour exécuter ' + s.nom + '.'
                : 'Pour exécuter ' + s.nom + ', lève la main.',
        flow,
        s.demo
          ? 'Une abstention ne dépense pas le dernier vote d’un fantôme.'
          : 'Main levée au moment du décompte = pour l’exécution. Main baissée = abstention. Change d’avis avant que ta voix soit comptée. Une main baissée conserve le dernier vote d’un fantôme.',
        votes,
        'Une fois le résultat affiché, les nominations reprennent. Seul le meilleur score sans égalité au-dessus ou à hauteur du seuil entraîne une exécution à la clôture.',
        dead
      ]
    case 'Épilogue':
      return [
        'La partie est finie. Vous pouvez révéler vos rôles.',
        'Lis le résultat annoncé par le Cercle. Les joueurs morts gagnent ou perdent avec leur camp.',
        'Compare les personnages révélés avec ce que chacun a raconté. Le journal et l’historique des votes dans le menu permettent de refaire le fil de la partie.',
        pc
          ? 'Choisis « Nouvelle partie » dans la barre du test PC.'
          : '« Nouvelle partie » te ramène à l’accueil. Créez une nouvelle table pour rejouer.'
      ]
    default:
      return ['Lis l’annonce du Cercle.', 'Suis les indications affichées. Le menu donne accès au journal et aux règles.']
  }
}
export function Guide({mode = '', state, pc = false}: {mode?: string; state?: State; pc?: boolean}) {
  const [open, set] = useState(false)
  const example =
    state?.demo && state.phase === 'Salon'
      ? 'Tu choisis le Porte-Étoile. Les six autres sièges sont simulés. Tu apprendras un indice, mais personne ne viendra discuter avec toi.'
      : situations[state?.phase || mode || 'accueil']
  const [title, ...steps] = lesson(mode, state, pc)
  return (
    <div className="coach">
      <button type="button" aria-expanded={open} onClick={() => set(!open)}>
        <span>{title}</span>
        <b>{open ? 'Fermer l’aide' : 'Comment faire ?'}</b>
      </button>
      {open && (
        <div>
          <ol>
            {steps.filter(Boolean).map((text, i) => (
              <li key={i}>{withRoles(text)}</li>
            ))}
          </ol>
          {example && (
            <div className="fiction">
              <strong>Exemple fictif</strong>
              <br />
              {withRoles(example)}
            </div>
          )}
          <button type="button" className="dark" onClick={() => set(false)}>
            J’ai compris
          </button>
        </div>
      )}
    </div>
  )
}
export function PrivateGuide({state: s}: {state: State}) {
  const p = s.me
  const count = s.needed
  return (
    <details className="privateCoach">
      <summary>Comment jouer ma carte ?</summary>
      <p>
        {p.good
          ? 'Tu joues pour le Bien. Cherche le Démon en comparant les indices.'
          : 'Tu joues pour le Mal. Protège le Démon et prépare une histoire crédible.'}
      </p>
      {s.waiting && <p>Ton pouvoir agit plus tard dans la nuit. Reviens voir ta carte un peu plus tard.</p>}
      {!!(s.choices.length || s.actions.length) && <p>Touche « Faire mon choix » pour agir. Garde tes choix à l’abri des regards.</p>}
      <p>
        {s.choices.length
          ? 'Touche ' +
            count +
            ' nom' +
            (count > 1 ? 's' : '') +
            (s.masked ? ' pour ton pouvoir, puis réponds aux soupçons,' : '') +
            ' puis vérifie le récapitulatif et valide. Touche à nouveau un nom pour le retirer.'
          : s.actions.length
            ? 'Suis la consigne dans le panneau de choix. Sélectionne les noms demandés et complète le menu déroulant s’il apparaît. Confirme seulement après avoir vérifié ton choix.'
            : '' +
              (s.masked && s.phase === 'Nuit'
                ? p.rode
                  ? 'Ton choix est fait. Garde le silence jusqu’au réveil.'
                  : 'Ton pouvoir ne demande rien cette nuit. Touche quand même « Faire mon choix » et donne tes soupçons : aucun effet cette nuit, mais personne ne se fait repérer, et les bons soupçons comptent pour le bilan.'
                : 'Aucun choix à valider sur cette carte pour le moment. Lis tes indices, puis touche « Masquer ».')}
      </p>
      <p>
        La tête de mort indique un fantôme. Si son nom est proposé, il peut être choisi. Garde tes indices privés et raconte seulement ce
        que tu veux.
      </p>
    </details>
  )
}
