export const roles=['Lavandière','Bibliothécaire','Enquêteur','Chef','Empathe','Voyante','Fossoyeur','Moine','Gardien des corbeaux','Vierge','Pourfendeur','Soldat','Maire','Majordome','Ivrogne','Reclus','Saint','Empoisonneur','Espion','Baron','Femme écarlate','Diablotin','Bouffon','Dame du thé','Pacifiste','Horloger','Rêveur','Oracle','Crieur public','Fleuriste']
roles.push(...["Marin","Grand-mère","Exorciste","Femme de chambre","Parieur","Aubergiste","Courtisan","Commère","Ménestrel","Professeur","Homme de main","Lunatique","Enfant de la lune","Bricoleur","Avocat du diable","Parrain","Assassin","Stratège","Pukka","Zombuul","Po","Shabaloth","Mathématicien","Charmeur de serpents","Savant","Philosophe","Couturière","Jongleur","Artiste","Sage","Mutant","Barbier","Maladroit","Amoureux","Cérémoniaire","Sorcière","Mégère","Jumeau maléfique","Vigormortis","Fang Gu","Vortox","No Dashii"])
export const powers = [
 {
  "fr": "Tu commences la partie en sachant qu’un des deux joueurs indiqués est un Villageois précis.",
  "en": "You start knowing that 1 of 2 players is a particular Townsfolk.",
  "book": "TB",
  "page": 6,
  "name": "WASHERWOMAN"
 },
 {
  "fr": "Tu commences la partie en sachant qu’un des deux joueurs indiqués est un Étranger précis (ou qu’il n’y a aucun Étranger en jeu).",
  "en": "You start knowing that 1 of 2 players is a particular Outsider. (Or that zero are in play.)",
  "book": "TB",
  "page": 6,
  "name": "LIBRARIAN"
 },
 {
  "fr": "Tu commences la partie en sachant qu’un des deux joueurs indiqués est un Sbire précis.",
  "en": "You start knowing that 1 of 2 players is a particular Minion.",
  "book": "TB",
  "page": 7,
  "name": "INVESTIGATOR"
 },
 {
  "fr": "Tu commences la partie en sachant combien il y a de paires de joueurs maléfiques.",
  "en": "You start knowing how many pairs of evil players there are.",
  "book": "TB",
  "page": 7,
  "name": "CHEF"
 },
 {
  "fr": "Chaque nuit, tu apprends combien de tes deux voisins vivants sont maléfiques.",
  "en": "Each night, you learn how many of your 2 alive neighbors are evil.",
  "book": "TB",
  "page": 8,
  "name": "EMPATH"
 },
 {
  "fr": "Chaque nuit, choisis deux joueurs. Tu apprends si au moins l’un d’eux est un Démon. Un joueur du Bien apparaît comme un Démon à tes yeux.",
  "en": "Each night, choose 2 players: you learn if either is a Demon. There is a good player that registers as a Demon to you.",
  "book": "TB",
  "page": 8,
  "name": "FORTUNE TELLER"
 },
 {
  "fr": "Chaque nuit sauf la première, tu apprends quel personnage est mort par exécution aujourd’hui.",
  "en": "Each night*, you learn which character died by execution today.",
  "book": "TB",
  "page": 9,
  "name": "UNDERTAKER"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un autre joueur. Il est à l’abri du Démon cette nuit.",
  "en": "Each night*, choose a player (not yourself): they are safe from the Demon tonight.",
  "book": "TB",
  "page": 9,
  "name": "MONK"
 },
 {
  "fr": "Si tu meurs la nuit, on te réveille pour choisir un joueur. Tu apprends quel est son personnage.",
  "en": "If you die at night, you are woken to choose a player: you learn their character.",
  "book": "TB",
  "page": 10,
  "name": "RAVENKEEPER"
 },
 {
  "fr": "La première fois que tu es nommé, si la personne qui te nomme est un Villageois, elle est exécutée immédiatement.",
  "en": "The 1st time you are nominated, if the nominator is a Townsfolk, they are executed immediately.",
  "book": "TB",
  "page": 10,
  "name": "VIRGIN"
 },
 {
  "fr": "Une fois par partie, de jour, choisis publiquement un joueur. Si c’est le Démon, il meurt.",
  "en": "Once per game, during the day, publicly choose a player: if they are the Demon, they die.",
  "book": "TB",
  "page": 11,
  "name": "SLAYER"
 },
 {
  "fr": "Tu es à l’abri du Démon.",
  "en": "You are safe from the Demon.",
  "book": "TB",
  "page": 11,
  "name": "SOLDIER"
 },
 {
  "fr": "S’il ne reste que trois joueurs en vie et qu’aucune exécution n’a lieu, ton équipe gagne. Si tu meurs la nuit, un autre joueur pourrait mourir à ta place.",
  "en": "If only 3 players live & no execution occurs, your team wins. If you die at night, another player might die instead.",
  "book": "TB",
  "page": 12,
  "name": "MAYOR"
 },
 {
  "fr": "Chaque nuit, choisis un autre joueur. Demain, tu ne pourras voter que s’il vote aussi.",
  "en": "Each night, choose a player (not yourself): tomorrow, you may only vote if they are voting too.",
  "book": "TB",
  "page": 14,
  "name": "BUTLER"
 },
 {
  "fr": "Tu ignores que tu es l’Ivrogne. Tu penses être un Villageois, mais tu ne l’es pas.",
  "en": "You do not know you are the Drunk. You think you are a Townsfolk character, but you are not.",
  "book": "TB",
  "page": 14,
  "name": "DRUNK"
 },
 {
  "fr": "Tu peux être perçu comme maléfique et comme un Sbire ou un Démon, même après ta mort.",
  "en": "You might register as evil & as a Minion or Demon, even if dead.",
  "book": "TB",
  "page": 15,
  "name": "RECLUSE"
 },
 {
  "fr": "Si tu meurs par exécution, ton équipe perd.",
  "en": "If you die by execution, your team loses.",
  "book": "TB",
  "page": 15,
  "name": "SAINT"
 },
 {
  "fr": "Chaque nuit, choisis un joueur. Il est empoisonné cette nuit et toute la journée de demain.",
  "en": "Each night, choose a player: they are poisoned tonight and tomorrow day.",
  "book": "TB",
  "page": 16,
  "name": "POISONER"
 },
 {
  "fr": "Chaque nuit, tu vois le Grimoire. Tu peux être perçu comme appartenant au Bien et comme un Villageois ou un Étranger, même après ta mort.",
  "en": "Each night, you see the Grimoire. You might register as good & as a Townsfolk or Outsider, even if dead.",
  "book": "TB",
  "page": 16,
  "name": "SPY"
 },
 {
  "fr": "Il y a des Étrangers supplémentaires en jeu. [+2 Étrangers]",
  "en": "There are extra Outsiders in play. [+2 Outsiders]",
  "book": "TB",
  "page": 17,
  "name": "BARON"
 },
 {
  "fr": "S’il y a au moins cinq joueurs en vie et que le Démon meurt, tu deviens le Démon. (Les Voyageurs ne comptent pas.)",
  "en": "If there are 5 or more players alive & the Demon dies, you become the Demon. (Travellers don’t count.)",
  "book": "TB",
  "page": 17,
  "name": "SCARLET WOMAN"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur. Il meurt. Si tu te tues ainsi, un Sbire devient le Diablotin.",
  "en": "Each night*, choose a player: they die. If you kill yourself this way, a Minion becomes the Imp.",
  "book": "TB",
  "page": 18,
  "name": "IMP"
 },
 {
  "fr": "La première fois que tu devrais mourir, tu ne meurs pas.",
  "en": "The 1st time you die, you don’t.",
  "book": "BMR",
  "page": 12,
  "name": "FOOL"
 },
 {
  "fr": "Si tes deux voisins vivants sont du Bien, ils ne peuvent pas mourir.",
  "en": "If both your alive neighbors are good, they can’t die.",
  "book": "BMR",
  "page": 11,
  "name": "TEA LADY"
 },
 {
  "fr": "Les joueurs du Bien exécutés peuvent survivre.",
  "en": "Executed good players might not die.",
  "book": "BMR",
  "page": 11,
  "name": "PACIFIST"
 },
 {
  "fr": "Tu commences la partie en connaissant le nombre de pas qui séparent le Démon de son Sbire le plus proche.",
  "en": "You start knowing how many steps from the Demon to its nearest Minion.",
  "book": "SV",
  "page": 6,
  "name": "CLOCKMAKER"
 },
 {
  "fr": "Chaque nuit, choisis un joueur autre que toi ou un Voyageur. Tu apprends un personnage du Bien et un du Mal, dont l’un est le bon.",
  "en": "Each night, choose a player (not yourself or Travellers): you learn 1 good & 1 evil character, 1 of which is correct.",
  "book": "SV",
  "page": 6,
  "name": "DREAMER"
 },
 {
  "fr": "Chaque nuit sauf la première, tu apprends combien de joueurs morts sont maléfiques.",
  "en": "Each night*, you learn how many dead players are evil.",
  "book": "SV",
  "page": 9,
  "name": "ORACLE"
 },
 {
  "fr": "Chaque nuit sauf la première, tu apprends si un Sbire a nommé quelqu’un aujourd’hui.",
  "en": "Each night*, you learn if a Minion nominated today.",
  "book": "SV",
  "page": 8,
  "name": "TOWN CRIER"
 },
 {
  "fr": "Chaque nuit sauf la première, tu apprends si un Démon a voté aujourd’hui.",
  "en": "Each night*, you learn if a Demon voted today.",
  "book": "SV",
  "page": 8,
  "name": "FLOWERGIRL"
 },
 {
  "fr": "Chaque nuit, choisis un joueur vivant. L’un de vous deux est ivre jusqu’au crépuscule. Tu ne peux pas mourir.",
  "en": "Each night, choose an alive player: either you or they are drunk until dusk. You can’t die.",
  "book": "BMR",
  "page": 6,
  "name": "SAILOR"
 },
 {
  "fr": "Tu commences la partie en connaissant un joueur du Bien et son personnage. Si le Démon le tue, tu meurs aussi.",
  "en": "You start knowing a good player & their character. If the Demon kills them, you die too.",
  "book": "BMR",
  "page": 6,
  "name": "GRANDMOTHER"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur différent de celui de la nuit précédente. Si tu choisis le Démon, il apprend qui tu es puis ne se réveille pas cette nuit.",
  "en": "Each night*, choose a player (different to last night): the Demon, if chosen, learns who you are then doesn’t wake tonight.",
  "book": "BMR",
  "page": 7,
  "name": "EXORCIST"
 },
 {
  "fr": "Chaque nuit, choisis deux joueurs vivants autres que toi. Tu apprends combien se sont réveillés cette nuit à cause de leur propre pouvoir.",
  "en": "Each night, choose 2 alive players (not yourself): you learn how many woke tonight due to their ability.",
  "book": "BMR",
  "page": 7,
  "name": "CHAMBERMAID"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur et devine son personnage. Si tu te trompes, tu meurs.",
  "en": "Each night*, choose a player & guess their character: if you guess wrong, you die.",
  "book": "BMR",
  "page": 8,
  "name": "GAMBLER"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis deux joueurs. Ils ne peuvent pas mourir cette nuit, mais l’un d’eux est ivre jusqu’au crépuscule.",
  "en": "Each night*, choose 2 players: they can’t die tonight, but 1 is drunk until dusk.",
  "book": "BMR",
  "page": 8,
  "name": "INNKEEPER"
 },
 {
  "fr": "Une fois par partie, la nuit, choisis un personnage. Il est ivre pendant trois nuits et trois jours.",
  "en": "Once per game, at night, choose a character: they are drunk for 3 nights & 3 days.",
  "book": "BMR",
  "page": 9,
  "name": "COURTIER"
 },
 {
  "fr": "Chaque jour, tu peux faire une déclaration publique. Si elle était vraie, un joueur meurt cette nuit.",
  "en": "Each day, you may make a public statement. Tonight, if it was true, a player dies.",
  "book": "BMR",
  "page": 9,
  "name": "GOSSIP"
 },
 {
  "fr": "Quand un Sbire meurt par exécution, tous les autres joueurs (sauf les Voyageurs) sont ivres jusqu’au crépuscule du lendemain.",
  "en": "When a Minion dies by execution, all other players (except Travellers) are drunk until dusk tomorrow.",
  "book": "BMR",
  "page": 10,
  "name": "MINSTREL"
 },
 {
  "fr": "Une fois par partie, la nuit sauf la première, choisis un joueur mort. Si c’est un Villageois, il ressuscite.",
  "en": "Once per game, at night*, choose a dead player: if they are a Townsfolk, they are resurrected.",
  "book": "BMR",
  "page": 10,
  "name": "PROFESSOR"
 },
 {
  "fr": "Chaque nuit, le premier joueur qui te choisit avec son pouvoir est ivre jusqu’au crépuscule. Tu rejoins son camp.",
  "en": "Each night, the 1st player to choose you with their ability is drunk until dusk. You become their alignment.",
  "book": "BMR",
  "page": 14,
  "name": "GOON"
 },
 {
  "fr": "Tu penses être un Démon, mais tu ne l’es pas. Le Démon sait qui tu es et qui tu choisis la nuit.",
  "en": "You think you are a Demon, but you are not. The Demon knows who you are & who you choose at night.",
  "book": "BMR",
  "page": 14,
  "name": "LUNATIC"
 },
 {
  "fr": "Quand tu apprends ta mort, choisis publiquement un joueur vivant. S’il était du Bien, il meurt cette nuit.",
  "en": "When you learn that you died, publicly choose 1 alive player. Tonight, if it was a good player, they die.",
  "book": "BMR",
  "page": 15,
  "name": "MOONCHILD"
 },
 {
  "fr": "Tu peux mourir à tout moment.",
  "en": "You might die at any time.",
  "book": "BMR",
  "page": 15,
  "name": "TINKER"
 },
 {
  "fr": "Chaque nuit, choisis un joueur vivant différent de celui de la nuit précédente. S’il est exécuté demain, il ne meurt pas.",
  "en": "Each night, choose a living player (different to last night): if executed tomorrow, they don’t die.",
  "book": "BMR",
  "page": 16,
  "name": "DEVIL’S ADVOCATE"
 },
 {
  "fr": "Tu commences la partie en sachant quels Étrangers sont en jeu. Si l’un d’eux est mort aujourd’hui, choisis un joueur cette nuit. Il meurt. [−1 ou +1 Étranger]",
  "en": "You start knowing which Outsiders are in play. If 1 died today, choose a player tonight: they die. [-1 or +1 Outsider]",
  "book": "BMR",
  "page": 16,
  "name": "GODFATHER"
 },
 {
  "fr": "Une fois par partie, la nuit sauf la première, choisis un joueur. Il meurt, même si une raison quelconque devait l’en empêcher.",
  "en": "Once per game, at night*, choose a player: they die, even if for some reason they could not.",
  "book": "BMR",
  "page": 17,
  "name": "ASSASSIN"
 },
 {
  "fr": "Si le Démon meurt par exécution et que cela devait mettre fin à la partie, jouez un jour de plus. Si un joueur est alors exécuté, son équipe perd.",
  "en": "If the Demon dies by execution (ending the game), play for 1 more day. If a player is then executed, their team loses.",
  "book": "BMR",
  "page": 17,
  "name": "MASTERMIND"
 },
 {
  "fr": "Chaque nuit, choisis un joueur. Il est empoisonné. Le joueur empoisonné précédemment meurt puis cesse d’être empoisonné.",
  "en": "Each night, choose a player: they are poisoned. The previously poisoned player dies then becomes healthy.",
  "book": "BMR",
  "page": 18,
  "name": "PUKKA"
 },
 {
  "fr": "Chaque nuit sauf la première, si personne n’est mort aujourd’hui, choisis un joueur. Il meurt. La première fois que tu meurs, tu restes en vie mais tu apparais comme mort.",
  "en": "Each night*, if no-one died today, choose a player: they die. The 1st time you die, you live but register as dead.",
  "book": "BMR",
  "page": 18,
  "name": "ZOMBUUL"
 },
 {
  "fr": "Chaque nuit sauf la première, tu peux choisir un joueur. Il meurt. Si ton dernier choix était de ne choisir personne, choisis trois joueurs cette nuit.",
  "en": "Each night*, you may choose a player: they die. If your last choice was no-one, choose 3 players tonight.",
  "book": "BMR",
  "page": 19,
  "name": "PO"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis deux joueurs. Ils meurent. Un joueur mort que tu as choisi la nuit précédente peut être régurgité.",
  "en": "Each night*, choose 2 players: they die. A dead player you chose last night might be regurgitated.",
  "book": "BMR",
  "page": 19,
  "name": "SHABALOTH"
 },
 {
  "fr": "Chaque nuit, tu apprends combien de joueurs ont vu leur pouvoir fonctionner anormalement depuis l’aube à cause du pouvoir d’un autre personnage.",
  "en": "Each night, you learn how many players’ abilities worked abnormally (since dawn) due to another character’s ability.",
  "book": "SV",
  "page": 7,
  "name": "MATHEMATICIAN"
 },
 {
  "fr": "Chaque nuit, choisis un joueur vivant. Si tu choisis un Démon, vous échangez vos personnages et vos camps, puis le joueur choisi est empoisonné.",
  "en": "Each night, choose an alive player: a chosen Demon swaps characters & alignments with you & is then poisoned.",
  "book": "SV",
  "page": 7,
  "name": "SNAKE CHARMER"
 },
 {
  "fr": "Chaque jour, tu peux aller voir le Conteur pour apprendre deux choses en privé. L’une est vraie et l’autre est fausse.",
  "en": "Each day, you may visit the Storyteller to learn 2 things in private: 1 is true & 1 is false.",
  "book": "SV",
  "page": 9,
  "name": "SAVANT"
 },
 {
  "fr": "Une fois par partie, la nuit, choisis un personnage du Bien. Tu obtiens son pouvoir. Si ce personnage est en jeu, il est ivre.",
  "en": "Once per game, at night, choose a good character: gain that ability. If this character is in play, they are drunk.",
  "book": "SV",
  "page": 10,
  "name": "PHILOSOPHER"
 },
 {
  "fr": "Une fois par partie, la nuit, choisis deux joueurs autres que toi. Tu apprends s’ils sont du même camp.",
  "en": "Once per game, at night, choose 2 players (not yourself): you learn if they are the same alignment.",
  "book": "SV",
  "page": 10,
  "name": "SEAMSTRESS"
 },
 {
  "fr": "Le premier jour, devine publiquement les personnages de cinq joueurs au maximum. Cette nuit-là, tu apprends combien de tes réponses sont justes.",
  "en": "On your 1st day, publicly guess up to 5 players’ characters. That night, you learn how many you got correct.",
  "book": "SV",
  "page": 11,
  "name": "JUGGLER"
 },
 {
  "fr": "Une fois par partie, de jour, pose en privé au Conteur n’importe quelle question à laquelle on peut répondre par oui ou par non.",
  "en": "Once per game, during the day, privately ask the Storyteller any yes/no question.",
  "book": "SV",
  "page": 11,
  "name": "ARTIST"
 },
 {
  "fr": "Si le Démon te tue, tu apprends qu’il est l’un des deux joueurs indiqués.",
  "en": "If the Demon kills you, you learn that it is 1 of 2 players.",
  "book": "SV",
  "page": 12,
  "name": "SAGE"
 },
 {
  "fr": "Si tu essaies de convaincre les autres que tu es un Étranger, tu risques d’être exécuté.",
  "en": "If you are “mad” about being an Outsider, you might be executed.",
  "book": "SV",
  "page": 14,
  "name": "MUTANT"
 },
 {
  "fr": "Si tu es mort aujourd’hui ou cette nuit, le Démon peut choisir deux joueurs (à l’exclusion d’un autre Démon) pour échanger leurs personnages.",
  "en": "If you died today or tonight, the Demon may choose 2 players (not another Demon) to swap characters.",
  "book": "SV",
  "page": 14,
  "name": "BARBER"
 },
 {
  "fr": "Quand tu apprends ta mort, choisis publiquement un joueur vivant. S’il est maléfique, ton équipe perd.",
  "en": "When you learn that you died, publicly choose 1 alive player: if they are evil, your team loses.",
  "book": "SV",
  "page": 15,
  "name": "KLUTZ"
 },
 {
  "fr": "À ta mort, un joueur devient ivre pour le reste de la partie.",
  "en": "When you die, 1 player is drunk from now on.",
  "book": "SV",
  "page": 15,
  "name": "SWEETHEART"
 },
 {
  "fr": "Chaque nuit, choisis un joueur et un personnage du Bien. Demain, ce joueur doit essayer de convaincre les autres qu’il est ce personnage, sous peine de risquer l’exécution.",
  "en": "Each night, choose a player & a good character: they are “mad” they are this character tomorrow, or might be executed.",
  "book": "SV",
  "page": 16,
  "name": "CERENOVUS"
 },
 {
  "fr": "Chaque nuit, choisis un joueur. S’il nomme quelqu’un demain, il meurt. S’il ne reste que trois joueurs en vie, tu perds ce pouvoir.",
  "en": "Each night, choose a player: if they nominate tomorrow, they die. If just 3 players live, you lose this ability.",
  "book": "SV",
  "page": 16,
  "name": "WITCH"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur et un personnage. Le joueur devient ce personnage s’il n’est pas déjà en jeu. Si un Démon est créé, le Conteur décide librement des morts cette nuit.",
  "en": "Each night*, choose a player & a character they become (if not in play). If a Demon is made, deaths tonight are arbitrary.",
  "book": "SV",
  "page": 17,
  "name": "PIT-HAG"
 },
 {
  "fr": "Toi et un joueur du camp adverse vous connaissez. Si le joueur du Bien est exécuté, le Mal gagne. Le Bien ne peut pas gagner tant que vous êtes tous les deux en vie.",
  "en": "You & an opposing player know each other. If the good player is executed, evil wins. Good can’t win if you both live.",
  "book": "SV",
  "page": 17,
  "name": "EVIL TWIN"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur. Il meurt. Les Sbires que tu tues gardent leur pouvoir et empoisonnent chacun un Villageois voisin. [−1 Étranger]",
  "en": "Each night*, choose a player: they die. Minions you kill keep their ability & poison 1 Townsfolk neighbor. [-1 Outsider]",
  "book": "SV",
  "page": 18,
  "name": "VIGORMORTIS"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur. Il meurt. Le premier Étranger ainsi tué devient un Fang Gu maléfique et tu meurs à sa place. [+1 Étranger]",
  "en": "Each night*, choose a player: they die. The 1st Outsider this kills becomes an evil Fang Gu & you die instead. [+1 Outsider]",
  "book": "SV",
  "page": 18,
  "name": "FANG GU"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur. Il meurt. Les pouvoirs des Villageois donnent de fausses informations. Chaque jour, si personne n’est exécuté, le Mal gagne.",
  "en": "Each night*, choose a player: they die. Townsfolk abilities yield false info. Each day, if no-one is executed, evil wins.",
  "book": "SV",
  "page": 19,
  "name": "VORTOX"
 },
 {
  "fr": "Chaque nuit sauf la première, choisis un joueur. Il meurt. Tes deux voisins Villageois sont empoisonnés.",
  "en": "Each night*, choose a player: they die. Your 2 Townsfolk neighbors are poisoned.",
  "book": "SV",
  "page": 19,
  "name": "NO DASHII"
 }
]
export const tasks=powers.map(x=>x.fr)
const range=(start:number,n:number)=>Array.from({length:n},(_,i)=>start+i)
export const editions=[
 {name:'Le Bal des ombres',ids:[22,23,24,...range(30,22)],symbols:Array.from('♢♨☮⚓♧✝✧⚄♜♕♬♫⚕♟☽☾⚒⚖♔⚔♞☠✟◉♚')},
 {name:'La Suite des miroirs',ids:[25,26,27,28,29,...range(52,20)],symbols:Array.from('◷☾◉♢✿∑⚕✦Φ✂⚇✎☼✧✂♧♥♜☽♠♟✟♚◉☠')}
]
export const flag=2**50
export const validMask=(m:number)=>Number.isSafeInteger(m)&&((m>=0&&m<=4)||(m>=256&&m<=511)||(m>=flag&&m<2*flag))
export const roleBit=(id:number)=>2**(id-22)
export const roleBits=(m:number)=>m>=flag?m-flag:m>=256?m-256:(m&1?7:0)|(m&2?248:0)
export const has=(bits:number,id:number)=>Math.floor(bits/roleBit(id))%2===1
export const available=(mask=0)=>[...range(0,22),...editions.flatMap(e=>e.ids.filter(id=>has(roleBits(mask),id)))]
export const category=(i:number)=>i<13||i>=22&&i<=39||i>=52&&i<60?'Villageois':i<17||i>=40&&i<44||i>=60&&i<64?'Étranger':i<21||i>=44&&i<48||i>=64&&i<68?'Sbire':'Démon'
export const isGood=(i:number)=>['Villageois','Étranger'].includes(category(i))
export const distribution=(n:number)=>{let m=Math.floor((n-1)/3)-1;m=Math.max(1,m);const o=n<7?n-5:(n-7)%3;return [n-m-o-1,o,m,1]}

export const levels=['Débutant','Intermédiaire','Expert','Maître']
// Personal decision load and impact on the group's deductions are independent.
export const difficulty=[
 1,1,1,2,1,2,1,1,2,2,2,1,2,2,1,1,2,2,3,1,2,2,
 1,2,1,2,2,1,1,1,
 2,1,2,3,3,3,3,3,1,2,2,4,2,1,2,3,2,3,3,4,3,3,
 4,4,3,4,2,3,3,1,4,1,2,1,4,2,4,3,4,4,4,3
]
export const impact=[
 1,1,1,1,1,2,1,1,2,2,2,1,2,1,2,2,2,2,2,2,2,2,
 2,2,3,2,3,1,2,2,
 3,2,3,3,3,3,3,3,3,3,4,4,3,3,3,3,2,4,3,4,3,3,
 4,4,3,4,2,3,3,3,4,4,3,3,4,2,4,4,4,4,4,3
]
export const intermediate=[22,31,23,27,25,29,28,56,46,65]
const pack=(ids:number[])=>flag+ids.reduce((sum,id)=>sum+roleBit(id),0)
const expert=editions.flatMap(e=>e.ids).filter(id=>Math.max(impact[id],difficulty[id])<=3)
export const presets=[
 {mask:4,description:'Première enquête · Des indices immédiats et une protection ou un tir. Le Diablotin est le seul Démon possible.'},
 {mask:pack(intermediate),description:'Au moins un des dix nouveaux rôles en tirage normal. Recoupez les votes, les nominations et les décès. Les camps restent fixes.'},
 {mask:pack(expert),description:'Plusieurs Démons possibles. Démêlez les protections, les morts multiples et les retours à la vie. Les camps restent fixes.'},
 {mask:2*flag-1,description:'Tous les pouvoirs peuvent se combiner, y compris les échanges de rôles, les changements de camp et les informations inversées.'}
]
export const levelName=(id:number)=>levels[difficulty[id]-1]
export const presetIndex=(m:number)=>presets.findIndex(p=>p.mask===m||m!==4&&p.mask!==4&&roleBits(p.mask)===roleBits(m))
