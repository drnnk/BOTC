// Fictional situations. Never interpolate a live seat or a secret here.
export const examples: Record<string, string> = {
  'Porte-Étoile':
    'Tu lis « Iris ou Lou : l’un des deux est Veilleur à la lanterne ». Demande à chacune son rôle avant de donner ton indice. Celle qui dit « Veilleur à la lanterne » est sans doute de ton côté.',
  'Archiviste des songes':
    'Tu lis « Basile ou Iris : l’un des deux est Maître des deux clefs ». Tu sais donc que ce rôle est en jeu, et qu’il ne faut pas exécuter ces deux joueurs à la légère.',
  'Juge des ombres':
    'Tu lis « Lou ou Basile : l’un des deux est Distillateur de brume ». Donc Lou ou Basile aide le Démon, mais tu ne sais pas lequel. Fais-les parler tous les deux et cherche qui ment. Si quelqu’un t’a empoisonné, l’indice peut être faux.',
  'Relieur des âmes':
    'Imagine trois joueurs du Mal assis à la suite. Celui du milieu touche les deux autres, donc cela fait deux paires. Un résultat de 2 peut aussi venir de deux paires séparées.',
  Radiesthésiste:
    'Tes voisins vivants sont Iris et Lou. Tu reçois 1. L’un des deux apparaît du Mal. Si Iris meurt, le prochain voisin vivant la remplace. Compare le nouveau chiffre au précédent.',
  Sélénite:
    'Au début de la partie, l’appli choisit en secret un joueur du Bien comme leurre. C’est toujours la même personne, et ça peut être toi. Tu testes Iris et Lou. Un « oui » signifie qu’au moins l’une apparaît comme un Démon. Tu ignores laquelle et si c’est le vrai Démon ou le leurre. Un « non » écarte les deux si ton information est fiable.',
  'Masque mortuaire':
    'Lou est exécutée et meurt le jour. Iris est tuée la nuit. Ton indice porte sur Lou. Une exécution sans décès ne te donne pas de personnage.',
  'Veilleur à la lanterne':
    'Tu protèges Iris et le Démon l’attaque. Elle survit. Si personne ne meurt, tu ne sais pas pour autant qui le Démon avait visé.',
  'Dernier Témoin':
    'Tu meurs cette nuit. Avant le jour, l’appli te propose un dernier choix. Tu choisis Lou et apprends son personnage, même si Lou ne t’a pas tué.',
  'Diadème scellé':
    'Iris te nomme pour la première fois. Si elle est Médium, c’est elle qui est exécutée immédiatement. Si rien ne se passe, ton pouvoir a quand même eu sa première occasion.',
  'Briseur de sceaux':
    'Tu annonces « Je tire sur Lou », puis tu confirmes dans le menu ☰ → Tir du Briseur de sceaux. Si Lou est le Démon et que ton pouvoir fonctionne, elle meurt. Sinon, tu as quand même dépensé ton tir.',
  'Duelliste du seuil':
    'Le Démon te vise pendant la nuit. Tu survis sans apprendre que tu étais sa cible. Une exécution de jour peut toujours te tuer.',
  'Régent du cercle':
    'Vous êtes trois en vie, dont toi. Si vous terminez les nominations sans exécution et que ton pouvoir fonctionne, ton équipe gagne. Une égalité en tête peut suffire.',
  'Porte-Clef':
    'Tu choisis Iris cette nuit. Demain, si Iris s’abstient, tu dois aussi t’abstenir. Si elle vote, tu peux voter ou garder la main baissée.',
  Égaré:
    'Tu vois une carte d’Radiesthésiste et reçois 1. En réalité, tu n’as pas son pouvoir. Le chiffre peut être vrai par hasard. Ta carte ne te prévient pas.',
  'Résident de la tour':
    'Le Sélénite te teste avec Iris et obtient « oui ». Tu as pu apparaître comme un Démon tout en restant du Bien. Le résultat ne condamne donc pas Iris.',
  'Maître des deux clefs':
    'Le cercle t’exécute et tu meurs. Le Bien perd immédiatement si ton pouvoir fonctionne. Si le Démon te tue la nuit, cette défaite ne se déclenche pas.',
  'Distillateur de brume':
    'Tu choisis Lou, qui est Sélénite. Son résultat de cette nuit peut être faux. Tu ne choisis pas sa réponse et elle ne reçoit pas d’avertissement.',
  Prestidigitateur:
    'Tu vois dans le Registre qu’Iris est le Veilleur à la lanterne. Tu peux utiliser ce renseignement pour bluffer. Un pouvoir qui te vérifie peut même te percevoir comme un personnage du Bien.',
  'Globe noir':
    'À sept joueurs, la composition de base ne contient aucun Profane. Avec toi, deux Médiums sont remplacés par deux Profanes. Tu n’as rien à activer la nuit.',
  'Régent de la roue':
    'Vous êtes cinq vivants juste avant la mort du Démon. Si ton pouvoir fonctionne, tu deviens le nouveau Démon. À quatre vivants avant sa mort, tu ne prends plus le relais.',
  'Masque cornu':
    'À la deuxième nuit, tu peux viser Lou pour la tuer. Si tu te vises et que ton attaque te tue, un Adepte vivant prend la relève. Sans successeur, le Mal risque de perdre.',
  Miraculé:
    'On t’exécute et tu survis grâce à ton pouvoir. La prochaine attaque peut te tuer. Le cercle a quand même fait son exécution du jour.',
  'Gardien du cordon':
    'Iris et Lou sont tes deux voisines vivantes. Si toutes deux sont du Bien, les deux sont protégées. Si une seule est du Mal, aucune des deux ne profite de ta protection.',
  'Médaillon de grâce':
    'Iris est du Bien et le cercle l’exécute. Elle peut survivre sans que tu aies à agir. Si elle meurt, cela ne prouve pas qu’elle était du Mal.',
  'Pendule vivant':
    'Ton indice vaut 2. Depuis le Démon, il faut avancer de deux places pour trouver l’Adepte le plus proche. Il y a donc une personne entre eux, mais tu ne connais ni leurs noms ni le sens.',
  'Lecteur de reflets':
    'Tu choisis Iris. L’appli indique Veilleur à la lanterne et Distillateur de brume. L’un des deux rôles est le bon si ton indice est fiable. Tu ne reçois pas directement son camp.',
  'Compteur de tombes':
    'Deux personnes sont mortes. Ton indice vaut 1. Une seule des deux apparaît du Mal. Tu ne sais pas laquelle, ni comment elle est morte.',
  'Jeton témoin':
    'Lou nomme Iris. Basile se contente de voter. Un « oui » signale qu’au moins un Adepte a lancé une nomination. Le vote de Basile ne compte pas pour cet indice.',
  'Bâton des suffrages':
    'Iris, Lou et Basile ont levé la main lors des votes. Tu reçois « oui ». Un Démon a voté au moins une fois, même si personne n’a été exécuté.',
  'Buveur de brume':
    'Tu bois avec Iris. L’appli rend l’un de vous ivre. Si c’est toi, tu peux mourir. Si c’est Iris, son pouvoir cesse de fonctionner. Tu ignores qui a bu de trop.',
  'Frère de sang':
    'Tu apprends que Lou est le Veilleur à la lanterne. Si le Démon tue Lou, tu meurs aussi. Une exécution de Lou ne produit pas cet effet.',
  'Sceau du silence':
    'Tu choisis Iris. Si elle est le Démon, elle apprend qui tu es et ne se réveille pas pour agir. Tu ne reçois aucune confirmation. Choisis quelqu’un d’autre demain soir.',
  'Guetteur des transes':
    'Tu observes Lou et Iris et reçois 1. Une seule s’est réveillée pour son propre pouvoir. Être réveillée uniquement par le pouvoir d’un autre ne compte pas.',
  'Parieur des limbes':
    'Tu choisis Basile et annonces Veilleur à la lanterne. Si tu te trompes, tu meurs. Une mort cette nuit peut aussi avoir une autre cause.',
  'Traceur de cercle':
    'Tu choisis Iris et Lou. Toutes deux sont protégées de la mort cette nuit, mais l’une est ivre et peut recevoir un mauvais indice. Tu ignores laquelle.',
  'Scelleur de noms':
    'Tu choisis le rôle Veilleur à la lanterne. Si quelqu’un est Veilleur à la lanterne, il devient ivre pour trois nuits et trois jours. Tu ne sais pas si ce rôle est en jeu et ton unique choix est consommé.',
  'Porte-Parole des morts':
    'Tu déclares publiquement que Lou est du Mal. Si c’est vrai et que ton pouvoir fonctionne, une personne meurt cette nuit. La victime peut être quelqu’un d’autre que Lou.',
  'Coupe du deuil':
    'Le cercle exécute un Adepte qui meurt. Même le Démon peut alors être ivre et rater son attaque. Tu ne reçois pas de confirmation du rôle exécuté.',
  Rappelé:
    'Tu choisis Iris, morte. Si elle est Médium, elle revient en vie. Un Profane reste mort malgré son appartenance au Bien. Tu n’as qu’un essai.',
  Réceptacle:
    'Le Veilleur à la lanterne est le premier à te choisir cette nuit. Il devient ivre et tu rejoins son camp. Si le Démon te choisit ensuite la même nuit, tu ne changes pas à nouveau.',
  'Faux revenant':
    'Ta carte te fait croire que tu es le Démon. Tu vises Lou. Le vrai Démon connaît ton choix et peut viser Lou lui aussi. Sa mort ne prouve pas que tu l’as tuée.',
  'Calice funèbre':
    'Quand tu apprends ta mort, tu choisis publiquement Iris. Si elle est du Bien, elle meurt cette nuit. Sa survie ne suffit pas à prouver son camp, car elle peut être protégée.',
  'Fil brisé':
    'Tu peux mourir alors que le Démon avait choisi quelqu’un d’autre. Personne n’a besoin de t’avoir ciblé. Ta mort seule ne désigne donc aucun coupable.',
  'Notaire des âmes':
    'Tu protèges Lou la nuit. Si elle est exécutée demain, elle survit. L’exécution a quand même lieu. La nuit suivante, choisis quelqu’un d’autre.',
  'Prince des oubliés':
    'Tu sais que le Maître des deux clefs est en jeu. Si un Profane meurt le jour, tu peux avoir une victime à choisir cette nuit. Tu ne connais pas d’avance le nom du Maître des deux clefs.',
  'Venin absolu':
    'Tu attaques Lou, pourtant protégée de la mort. Si ton pouvoir fonctionne, elle meurt quand même. Tu peux attendre une autre nuit avant de dépenser cette attaque.',
  'Dernier recours':
    'Le Démon meurt par exécution. La partie continue une journée. Si le cercle exécute alors Iris, son équipe perd. Si personne n’est exécuté, le Bien gagne normalement.',
  'Créancier des morts':
    'La première nuit, tu empoisonnes Lou. La nuit suivante, tu choisis Iris. C’est Lou qui doit mourir à ce moment-là. Iris reste empoisonnée à son tour.',
  'Faux défunt':
    'Le cercle t’exécute une première fois. Les autres te voient mort, mais tu restes en jeu. Si quelqu’un est mort aujourd’hui, tu ne fais pas d’attaque cette nuit.',
  'Puits des trois soifs':
    'Tu renonces à attaquer cette nuit. Au prochain choix, tu dois désigner trois victimes. Choisir un mort au lieu de passer ne prépare pas la triple attaque.',
  'Dévoreur de liens':
    'Cette nuit, tu choisis Iris et Lou. La nuit suivante, l’une de ces victimes peut revenir à la vie. Tu ne décides pas qui revient.',
  Numérologue:
    'Iris reçoit un faux résultat à cause de le Distillateur de brume. Cela peut ajouter 1 à ton total. Tu apprends combien de pouvoirs ont mal fonctionné, sans connaître leurs noms.',
  'Voleur de corps':
    'Tu choisis Lou, qui est le Démon. Tu deviens le Démon et passes au Mal. Lou récupère ton ancien rôle et ton ancien camp, puis elle est empoisonnée.',
  'Double Verre':
    'L’appli te donne deux affirmations. Si tu arrives à démontrer que la première est fausse, la seconde doit être vraie, à condition que ton pouvoir fonctionne normalement.',
  'Voleur de dons':
    'Tu prends le pouvoir de le Sélénite. Si une vraie Sélénite est en jeu, elle devient ivre. Tu n’apprends pas qui elle est.',
  'Miroir des alliances':
    'Tu compares Iris et Lou. Un « oui » indique le même camp. Elles peuvent toutes les deux être du Bien ou toutes les deux du Mal. Tu n’as qu’une comparaison.',
  'Devineur de noms':
    'Le premier jour, tu annonces Iris comme Veilleur à la lanterne et Lou comme Miroir brisé. La nuit, tu obtiens 1. Une prédiction est juste, mais tu ignores laquelle.',
  'Puits des réponses':
    'Tu demandes en privé si Basile est du Mal. L’appli répond oui ou non. Tu n’as qu’une question pour toute la partie. Utilise les choix proposés dans l’appli.',
  'Miroir brisé':
    'Le Démon te tue. L’appli te montre Iris et Lou. L’une est indiquée comme Démon. Si tu meurs par exécution, tu ne reçois pas cet indice.',
  'Secret vivant':
    'Dire sérieusement « Je suis le Secret vivant » revient à essayer de convaincre les autres que tu es un Profane. Tu risques alors une exécution. Tu peux plutôt prétendre être Médium.',
  Permutateur:
    'Tu meurs. Le Démon peut échanger les personnages d’Iris et de Lou. Leurs camps ne sont pas échangés. Un ancien indice sur leurs personnages peut donc être périmé.',
  'Vœu fatal':
    'À l’annonce de ta mort, tu désignes publiquement Basile. Si Basile est du Mal, ton équipe perd. Choisis la personne dont le camp te paraît le plus sûr.',
  'Chagrin sans fin':
    'Tu meurs et l’appli rend Lou ivre. Ses prochains indices peuvent être faux. Tu ne choisis pas la personne et tu n’apprends pas son nom.',
  'Souffleur de mensonges':
    'Tu imposes à Iris de faire croire demain qu’elle est le Veilleur à la lanterne. Elle garde son véritable pouvoir, mais si elle ne joue pas le jeu, elle risque l’exécution.',
  'Jeteur de sorts':
    'Tu maudis Lou. Demain, si elle nomme Iris, Lou meurt. Voter sans nommer ne déclenche pas la malédiction. À trois vivants, tu perds ce pouvoir.',
  'Façonneur de visages':
    'Tu choisis Iris et le rôle Miroir brisé. Si ce rôle est déjà en jeu, rien ne change. Sinon Iris devient Miroir brisé, sans changer automatiquement de camp.',
  'Double hostile':
    'Lou est ton double du Bien. Si le cercle exécute Lou, le Mal gagne. Tant que vous vivez tous les deux, tuer le Démon ne suffit pas au Bien.',
  'Médaillon maudit':
    'Tu tues ton propre Adepte. Il conserve son pouvoir malgré sa mort et un Médium voisin est empoisonné. Son absence parmi les vivants ne garantit donc pas que son pouvoir a disparu.',
  Possesseur:
    'Tu attaques pour la première fois un Profane qui devrait en mourir. Tu meurs à sa place et il devient le nouveau Possesseur du Mal. Ce transfert ne peut arriver qu’une fois.',
  'Calice du mensonge':
    'Le cercle passe sans exécuter personne. Le Mal gagne. Tant que ton pouvoir fonctionne, les informations données par les pouvoirs des Médiums doivent être fausses.',
  'Linceul vivant':
    'À ta gauche se trouvent un Adepte puis Iris, Médium. C’est Iris qui est empoisonnée de ce côté. L’appli cherche également le Médium le plus proche de l’autre côté.'
}
