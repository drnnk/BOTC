export const situations: Record<string, string> = {
  accueil:
    'Vous êtes sept autour de la table. Iris crée la partie, les six autres scannent son QR code. Iris reçoit un rôle comme tout le monde. Personne n’a besoin de lire les cartes des autres.',
  create:
    'Iris garde le niveau Débutant. La fiche propose 22 rôles. À sept joueurs, seuls sept personnages sont distribués. Voir le Veilleur à la lanterne dans la liste ne veut pas dire qu’il est présent.',
  join: 'Lou scanne le QR code d’Iris. Le code est déjà rempli. Elle saisit son propre prénom et rejoint la table. Si elle voit un autre groupe, elle vérifie le code avant de continuer.',
  Salon:
    'Iris décide avec le groupe qu’elle occupe la place 1. Lou est la suivante dans le sens horaire. Elle touche 2, même si elle a rejoint la partie en dernier. Les pouvoirs de voisinage suivront cet ordre.',
  Nuit: 'Lou choisit discrètement deux noms. Iris n’a aucun bouton de cible. Elle reste silencieuse et attend. Le fait qu’un joueur ait terminé vite ne permet pas de connaître son rôle.',
  Réveil:
    'Iris lit un indice en maintenant le bouton. Elle relâche, puis confirme. À 6 confirmations sur 7, le jour ne commence pas encore. Le compteur ne dit pas qui a un pouvoir.',
  Discussion:
    'Lou dit avoir protégé Iris. Personne n’est mort. C’est compatible avec son récit, mais le Démon a aussi pu viser un mort. Demande à Lou pourquoi elle a choisi Iris avant de lui faire confiance.',
  Nominations:
    'Basile soupçonne Lou. Il la nomme et explique pourquoi. Iris a déjà passé, mais peut encore voter contre Lou. La nomination à elle seule n’ajoute aucune voix.',
  Défense:
    'Iris accuse Lou de se contredire. Lou explique qu’elle cachait son rôle. Basile appuie sur « Passer au vote ». Cela signifie qu’il a fini d’écouter, même s’il compte s’abstenir.',
  Vote: 'Basile, mort, a encore une voix. Il s’abstient contre Lou et garde cette voix. S’il vote ensuite contre Iris et que sa voix est comptée, il ne pourra plus voter, même si Iris survit.',
  Épilogue:
    'Lou est morte au deuxième jour. Le Bien gagne et Lou était du Bien. Elle gagne avec son équipe malgré sa mort. Le journal permet de comparer ses indices aux événements.'
}
