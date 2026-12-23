// Fictional situations. Never interpolate a live seat or a secret here.
export const examples: Record<string, string> = {
  'Porte-Étoile':
    'Tu lis « Iris ou Lou : l’un des deux est Veilleur à la lanterne ». Demande à chacune son rôle avant de donner ton indice. Celle qui dit « Veilleur à la lanterne » est sans doute de ton côté.',
  'Archiviste des songes':
    'Tu lis « Basile ou Iris : l’un des deux est Maître des deux clefs ». Tu sais donc que ce rôle est en jeu, et qu’il ne faut pas exécuter ces deux joueurs à la légère.',
  'Juge des ombres':
    'Tu lis « Lou ou Basile : l’un des deux est Distillateur de brume ». Donc Lou ou Basile aide le Démon, mais tu ne sais pas lequel. Fais-les parler tous les deux et cherche qui ment. Si quelqu’un t’a empoisonné, l’indice peut être faux.',
  'Relieur des âmes':
    'Trois joueurs du Mal sont assis à la suite. Le premier touche le deuxième, le deuxième touche le troisième : tu reçois 2. Attention, deux paires séparées donnent aussi 2.',
  Radiesthésiste:
    'Tes voisins sont Iris et Lou, et tu reçois 1 : l’une des deux est du Mal. Lou meurt. Basile, assis juste après elle, devient ton voisin. Compare le nouveau chiffre à l’ancien.',
  Sélénite:
    'Tu choisis Iris et Lou, et l’appli répond « oui ». L’une des deux est le Démon, ou bien c’est le joueur du Bien qui déclenche un faux « oui ». Ça peut même être toi. Si elle répond « non », aucune des deux n’est le Démon, sauf si quelqu’un a faussé ton pouvoir.',
  'Masque mortuaire': 'Lou est exécutée le jour. Iris est tuée la nuit. Tu apprends le rôle de Lou, pas celui d’Iris.',
  'Veilleur à la lanterne':
    'Tu choisis Iris. Si le Démon l’attaque cette nuit, elle survit. Si personne n’est mort au matin, le Démon visait peut-être Iris, mais tu ne peux pas en être sûr.',
  'Dernier Témoin':
    'L’appli te demande chaque nuit de qui tu voudrais voir le rôle. Tu réponds Lou. Si tu meurs cette nuit-là, tu apprends le rôle de Lou, même si ce n’est pas elle qui t’a tué.',
  'Diadème scellé':
    'Iris te nomme, et c’est la première fois qu’on te nomme. Si elle est Médium, elle est exécutée tout de suite. Si rien ne se passe, elle n’est sans doute pas Médium, et ton pouvoir est usé.',
  'Briseur de sceaux':
    'Tu annonces « Je tire sur Lou ». Puis tu confirmes dans le menu ☰ → Tir du Briseur de sceaux. Si Lou est le Démon, elle meurt. Sinon, ton tir est perdu.',
  'Duelliste du seuil': 'Le Démon t’attaque pendant la nuit. Tu survis, mais l’appli ne te dit pas qu’il t’a visé.',
  'Régent du cercle':
    'Vous êtes trois en vie, dont toi. Si personne n’est exécuté ce jour-là, ton camp gagne. Une égalité entre deux joueurs suffit, car alors personne n’est exécuté.',
  'Porte-Clef':
    'Tu choisis Iris cette nuit. Demain, si Iris ne vote pas, tu ne peux pas voter non plus. Si elle vote, tu fais ce que tu veux.',
  Égaré:
    'Tu vois la carte du Radiesthésiste et tu reçois 1. En réalité, tu n’as pas ce pouvoir. Le chiffre est peut-être juste, peut-être faux.',
  'Résident de la tour':
    'Le Sélénite te choisit avec Iris et reçoit « oui ». C’est peut-être seulement à cause de toi. Ce « oui » ne prouve donc rien contre Iris.',
  'Maître des deux clefs':
    'Le vote t’exécute : le Bien perd tout de suite. Si c’est le Démon qui te tue la nuit, la partie continue normalement.',
  'Distillateur de brume': 'Tu choisis Lou, qui est Sélénite. Son indice de cette nuit peut être faux, et l’appli ne la prévient pas.',
  Prestidigitateur:
    'Tu vois qu’Iris est le Veilleur à la lanterne. Tu peux donc mentir sans te faire prendre. Et si un joueur teste ton camp, il peut voir « Bien ».',
  'Globe noir': 'À sept joueurs, il n’y a normalement aucun Profane. Avec toi, il y en a deux, à la place de deux Médiums.',
  'Régent de la roue':
    'Le Démon est exécuté alors que vous étiez cinq en vie : tu deviens le Démon et la partie continue. Si vous n’étiez que quatre, tu ne le remplaces pas.',
  'Masque cornu':
    'À la deuxième nuit, tu peux viser Lou pour la tuer. Si tu te vises toi-même, tu meurs et un Adepte vivant devient le Démon. S’il n’y a plus d’Adepte vivant, le Mal perd.',
  Miraculé: 'Le vote t’exécute et tu survis. L’exécution du jour a quand même eu lieu. La prochaine fois, tu meurs.',
  'Gardien du cordon':
    'Tes voisines vivantes sont Iris et Lou. Si elles sont toutes les deux du Bien, ni l’une ni l’autre ne peut mourir. Si Lou est du Mal, Iris n’est pas protégée non plus.',
  'Médaillon de grâce': 'Le vote exécute Iris, qui est du Bien. Elle peut survivre. Si elle meurt, ça ne prouve pas qu’elle était du Mal.',
  'Pendule vivant':
    'Tu reçois 2. Il y a donc une personne entre le Démon et l’Adepte le plus proche. Tu ne sais ni qui ils sont, ni où ils sont assis.',
  'Lecteur de reflets':
    'Tu choisis Iris. L’appli répond « Veilleur à la lanterne ou Distillateur de brume ». Iris a l’un de ces deux rôles, mais tu ne sais pas lequel.',
  'Compteur de tombes': 'Deux joueurs sont morts et tu reçois 1. L’un des deux était du Mal, mais tu ne sais pas lequel.',
  'Jeton témoin':
    'Dans la journée, seule Lou a nommé quelqu’un. Tu reçois « oui » : Lou est donc sans doute un Adepte. Les votes ne comptent pas, seulement les nominations.',
  'Bâton des suffrages': 'Iris, Lou et Basile ont voté dans la journée. Tu reçois « oui » : le Démon est sans doute l’un des trois.',
  'Buveur de brume':
    'Tu bois avec Iris. Si c’est elle qui devient ivre, son pouvoir ne marche plus et toi tu ne peux pas mourir. Si c’est toi, tu peux mourir. L’appli ne te dit pas lequel de vous deux est ivre.',
  'Frère de sang':
    'Tu apprends que Lou est le Veilleur à la lanterne. Si le Démon tue Lou, tu meurs avec elle. Si c’est le vote qui la tue, tu restes en vie.',
  'Sceau du silence':
    'Tu choisis Iris. Si elle est le Démon, elle ne tue personne cette nuit, et elle apprend ton nom. L’appli ne te dit pas si tu as vu juste. Demain, tu devras choisir quelqu’un d’autre.',
  'Guetteur des transes':
    'Tu choisis Lou et Iris, et tu reçois 1. L’une des deux a utilisé son pouvoir ou reçu un indice cette nuit, l’autre non. Compare avec le rôle que chacune annonce.',
  'Parieur des limbes':
    'Tu choisis Basile et tu dis qu’il est le Veilleur à la lanterne. Si c’est faux, tu meurs. Si tu es encore en vie au matin, c’était sans doute vrai.',
  'Traceur de cercle':
    'Tu choisis Iris et Lou. Aucune des deux ne peut mourir cette nuit. L’une des deux peut recevoir un faux indice, et tu ne sais pas laquelle.',
  'Scelleur de noms':
    'Tu choisis le rôle Veilleur à la lanterne. Si un joueur a ce rôle, son pouvoir ne marche plus pendant trois jours. L’appli ne te dit pas si quelqu’un l’avait.',
  'Porte-Parole des morts':
    'Tu dis devant tout le monde « Lou est du Mal ». Si c’est vrai, un joueur meurt cette nuit, et pas forcément Lou. Si personne ne meurt, c’était peut-être faux.',
  'Coupe du deuil': 'Le vote tue un Adepte. Cette nuit, même le pouvoir du Démon ne marche plus : son attaque échoue.',
  Rappelé:
    'Tu choisis Iris, qui est morte. Si elle est Médium, elle revient en vie. Si elle est Profane, elle reste morte et ton pouvoir est perdu.',
  Réceptacle:
    'Le Veilleur à la lanterne est le premier à te choisir cette nuit. Son pouvoir ne marche plus, et tu es du Bien comme lui. Si le Démon te choisit après lui, tu ne changes plus de camp.',
  'Faux revenant':
    'Tu crois être le Démon et tu choisis Lou. Le vrai Démon le voit et peut tuer Lou lui aussi, pour que tu continues à y croire.',
  'Calice funèbre':
    'Ta mort est annoncée et tu désignes Iris. Si elle est du Bien, elle meurt cette nuit. Si elle est du Mal, il ne se passe rien.',
  'Fil brisé': 'Le Démon attaque Lou, mais toi aussi tu meurs cette nuit. Personne ne t’a visé : c’est ton rôle qui veut ça.',
  'Notaire des âmes':
    'Tu choisis Lou cette nuit. Demain, si le vote l’exécute, elle survit. La nuit suivante, tu dois choisir quelqu’un d’autre.',
  'Prince des oubliés':
    'Tu apprends que le Maître des deux clefs est dans la partie, mais pas qui c’est. Le vote exécute un Profane. La nuit suivante, tu choisis un joueur à tuer.',
  'Venin absolu':
    'Lou est protégée cette nuit, mais tu la choisis : elle meurt quand même. Tu ne peux le faire qu’une fois, alors attends le bon moment.',
  'Dernier recours':
    'Le Démon est exécuté, mais la partie continue un jour. Si le vote exécute alors Iris, qui est du Bien, le Bien perd. Si personne n’est exécuté, le Bien gagne.',
  'Créancier des morts':
    'La première nuit, tu empoisonnes Lou. La deuxième nuit, tu choisis Iris : Lou meurt, et c’est Iris qui est empoisonnée.',
  'Faux défunt':
    'Le vote t’exécute. Tout le monde te croit mort, mais tu tues encore la nuit. Attention, si quelqu’un est mort dans la journée, tu ne peux tuer personne cette nuit.',
  'Puits des trois soifs':
    'Cette nuit, tu ne choisis personne. La nuit suivante, tu dois choisir trois joueurs, et ils meurent tous les trois.',
  'Dévoreur de liens': 'Cette nuit, tu tues Iris et Lou. La nuit suivante, l’une des deux peut revenir à la vie. C’est l’appli qui décide.',
  Numérologue:
    'Le Distillateur de brume a empoisonné Iris, et elle a reçu un faux indice. Tu reçois 1 : un pouvoir a été faussé. Tu ne sais pas lequel.',
  'Voleur de corps':
    'Tu choisis Lou, qui est le Démon. Tu deviens le Démon, dans le camp du Mal. Lou prend ton ancien rôle, dans le camp du Bien, mais son pouvoir ne marche plus.',
  'Double Verre': 'Tu lis deux informations. Si tu prouves que la première est fausse, alors la deuxième est vraie.',
  'Voleur de dons':
    'Tu choisis le Sélénite : tu as maintenant son pouvoir. Si un joueur est vraiment le Sélénite, son pouvoir ne marche plus. L’appli ne te dit pas qui c’est.',
  'Miroir des alliances': 'Tu compares Iris et Lou, et tu reçois « oui ». Elles sont toutes les deux du Bien, ou toutes les deux du Mal.',
  'Devineur de noms':
    'Le premier jour, tu dis qu’Iris est le Veilleur à la lanterne et que Lou est le Miroir brisé. La nuit, tu reçois 1. Tu as raison pour l’une des deux, mais tu ne sais pas laquelle.',
  'Puits des réponses':
    'Tu demandes en secret si Basile est du Mal. L’appli répond oui ou non. Tu choisis ta question dans une liste, et tu n’en as qu’une pour toute la partie.',
  'Miroir brisé':
    'Le Démon te tue. L’appli te montre Iris et Lou : l’une des deux est le Démon. Si c’est le vote qui te tue, tu n’apprends rien.',
  'Secret vivant':
    'On te demande ton rôle. Si tu réponds « Je suis le Secret vivant », tu risques l’exécution, car c’est un rôle de Profane. Invente plutôt un rôle de Médium.',
  Permutateur:
    'Tu meurs. Le Démon échange les rôles d’Iris et de Lou. Elles gardent chacune leur camp, mais les anciens indices sur leurs rôles sont maintenant faux.',
  'Vœu fatal':
    'Ta mort est annoncée et tu désignes Basile. S’il est du Mal, ton camp perd. Choisis le joueur en qui tu as le plus confiance.',
  'Chagrin sans fin': 'Tu meurs et Lou devient ivre. Ses prochains indices peuvent être faux. L’appli ne dit à personne qui est touché.',
  'Souffleur de mensonges':
    'Tu choisis Iris et le Veilleur à la lanterne. Demain, Iris doit faire croire qu’elle a ce rôle. L’appli la prévient. Elle garde son vrai pouvoir.',
  'Jeteur de sorts': 'Tu choisis Lou. Demain, si elle nomme Iris, Lou meurt. Elle peut voter sans danger.',
  'Façonneur de visages':
    'Tu choisis Iris et le rôle Miroir brisé. Si personne n’a ce rôle, Iris le prend et perd le sien. Elle reste dans le même camp.',
  'Double hostile':
    'Lou est ton double du Bien. Si le vote exécute Lou, le Mal gagne. Même si le Démon meurt, le Bien ne gagne pas tant que vous êtes tous les deux en vie.',
  'Médaillon maudit':
    'Tu tues un de tes Adeptes. Mort, il continue d’utiliser son pouvoir. En plus, un Médium assis près de lui n’a plus le sien.',
  Possesseur:
    'Tu attaques Iris, qui est Profane. C’est toi qui meurs, et Iris devient le Démon à ta place. Ça ne peut arriver qu’une fois.',
  'Calice du mensonge':
    'Le Radiesthésiste reçoit 2. C’est forcément faux, puisque tu es dans la partie. Si le vote n’exécute personne aujourd’hui, le Mal gagne.',
  'Linceul vivant':
    'À ta gauche, il y a un Adepte, puis Iris, qui est Médium. C’est Iris qui est empoisonnée de ce côté. À ta droite, c’est aussi le premier Médium que l’on croise.'
}
