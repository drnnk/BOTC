export const roles = [
  'Porte-Étoile',
  'Archiviste des songes',
  'Juge des ombres',
  'Relieur des âmes',
  'Radiesthésiste',
  'Sélénite',
  'Masque mortuaire',
  'Veilleur à la lanterne',
  'Dernier Témoin',
  'Diadème scellé',
  'Briseur de sceaux',
  'Duelliste du seuil',
  'Régent du cercle',
  'Porte-Clef',
  'Égaré',
  'Résident de la tour',
  'Maître des deux clefs',
  'Distillateur de brume',
  'Prestidigitateur',
  'Globe noir',
  'Régent de la roue',
  'Masque cornu',
  'Miraculé',
  'Gardien du cordon',
  'Médaillon de grâce',
  'Pendule vivant',
  'Lecteur de reflets',
  'Compteur de tombes',
  'Jeton témoin',
  'Bâton des suffrages',
  'Buveur de brume',
  'Frère de sang',
  'Sceau du silence',
  'Guetteur des transes',
  'Parieur des limbes',
  'Traceur de cercle',
  'Scelleur de noms',
  'Porte-Parole des morts',
  'Coupe du deuil',
  'Rappelé',
  'Réceptacle',
  'Faux revenant',
  'Calice funèbre',
  'Fil brisé',
  'Notaire des âmes',
  'Prince des oubliés',
  'Venin absolu',
  'Dernier recours',
  'Créancier des morts',
  'Faux défunt',
  'Puits des trois soifs',
  'Dévoreur de liens',
  'Numérologue',
  'Voleur de corps',
  'Double Verre',
  'Voleur de dons',
  'Miroir des alliances',
  'Devineur de noms',
  'Puits des réponses',
  'Miroir brisé',
  'Secret vivant',
  'Permutateur',
  'Vœu fatal',
  'Chagrin sans fin',
  'Souffleur de mensonges',
  'Jeteur de sorts',
  'Façonneur de visages',
  'Double hostile',
  'Médaillon maudit',
  'Possesseur',
  'Calice du mensonge',
  'Linceul vivant'
]
// Le numéro de chaque rôle, par son nom : le code dit ROLE.masqueCornu plutôt que 21. tests/roles.cjs vérifie que les deux listes s'accordent.
// Ces numéros sont enregistrés dans les parties en cours : on n'en change jamais un.
export const ROLE = {
  porteEtoile: 0,
  archivisteDesSonges: 1,
  jugeDesOmbres: 2,
  relieurDesAmes: 3,
  radiesthesiste: 4,
  selenite: 5,
  masqueMortuaire: 6,
  veilleurALaLanterne: 7,
  dernierTemoin: 8,
  diademeScelle: 9,
  briseurDeSceaux: 10,
  duellisteDuSeuil: 11,
  regentDuCercle: 12,
  porteClef: 13,
  egare: 14,
  residentDeLaTour: 15,
  maitreDesDeuxClefs: 16,
  distillateurDeBrume: 17,
  prestidigitateur: 18,
  globeNoir: 19,
  regentDeLaRoue: 20,
  masqueCornu: 21,
  miracule: 22,
  gardienDuCordon: 23,
  medaillonDeGrace: 24,
  penduleVivant: 25,
  lecteurDeReflets: 26,
  compteurDeTombes: 27,
  jetonTemoin: 28,
  batonDesSuffrages: 29,
  buveurDeBrume: 30,
  frereDeSang: 31,
  sceauDuSilence: 32,
  guetteurDesTranses: 33,
  parieurDesLimbes: 34,
  traceurDeCercle: 35,
  scelleurDeNoms: 36,
  porteParoleDesMorts: 37,
  coupeDuDeuil: 38,
  rappele: 39,
  receptacle: 40,
  fauxRevenant: 41,
  caliceFunebre: 42,
  filBrise: 43,
  notaireDesAmes: 44,
  princeDesOublies: 45,
  veninAbsolu: 46,
  dernierRecours: 47,
  creancierDesMorts: 48,
  fauxDefunt: 49,
  puitsDesTroisSoifs: 50,
  devoreurDeLiens: 51,
  numerologue: 52,
  voleurDeCorps: 53,
  doubleVerre: 54,
  voleurDeDons: 55,
  miroirDesAlliances: 56,
  devineurDeNoms: 57,
  puitsDesReponses: 58,
  miroirBrise: 59,
  secretVivant: 60,
  permutateur: 61,
  voeuFatal: 62,
  chagrinSansFin: 63,
  souffleurDeMensonges: 64,
  jeteurDeSorts: 65,
  faconneurDeVisages: 66,
  doubleHostile: 67,
  medaillonMaudit: 68,
  possesseur: 69,
  caliceDuMensonge: 70,
  linceulVivant: 71
}
export const powers = [
  'La première nuit, l’appli te donne deux joueurs et un rôle de Médium. L’un des deux a ce rôle, l’autre non. À toi de trouver lequel.',
  'La première nuit, l’appli te donne deux joueurs et un rôle de Profane. L’un des deux a ce rôle, l’autre non. S’il n’y a aucun Profane dans la partie, elle te le dit.',
  'La première nuit, l’appli te donne deux joueurs et un rôle d’Adepte, un allié du Démon. L’un des deux a ce rôle, l’autre non. À toi de trouver lequel.',
  'La première nuit, tu apprends combien de fois deux joueurs du Mal sont assis côte à côte. Zéro veut dire qu’ils sont tous séparés. Trois à la suite comptent pour 2.',
  'Chaque nuit, tu apprends combien de tes deux voisins sont du Mal : 0, 1 ou 2. Si un voisin est mort, le vivant suivant prend sa place.',
  'Chaque nuit, choisis deux joueurs : l’appli te dit si le Démon est l’un d’eux. Attention, un joueur du Bien déclenche lui aussi un « oui ». C’est le même joueur toute la partie.',
  'À partir de la deuxième nuit, tu apprends le rôle du joueur que le vote a exécuté dans la journée. Si personne n’a été exécuté, tu n’apprends rien.',
  'À partir de la deuxième nuit, choisis un autre joueur : le Démon ne peut pas le tuer cette nuit.',
  'Si tu meurs la nuit, tu apprends le rôle d’un joueur de ton choix. Ce n’est pas forcément celui qui t’a tué.',
  'La première fois qu’on te nomme, l’appli regarde le rôle de la personne qui t’a nommé. Si c’est un Médium, cette personne est exécutée sur-le-champ, sans vote. Ça ne marche qu’une fois.',
  'Une seule fois dans la partie, en journée, tire sur un joueur devant tout le monde. Si c’est le Démon, il meurt. Sinon, il ne se passe rien.',
  'Le Démon ne peut pas te tuer. Le vote, si.',
  'S’il reste trois vivants et que personne n’est exécuté ce jour-là, ton camp gagne. La nuit, si le Démon t’attaque, un autre joueur peut mourir à ta place.',
  'Chaque nuit, choisis un autre joueur : c’est ton maître. Le lendemain, tu ne peux voter que si lui aussi lève la main.',
  'Ta carte affiche un rôle de Médium, mais c’est un faux. En réalité tu es Profane, et ton pouvoir ne marche pas. L’appli ne te prévient pas, et tes indices peuvent être faux.',
  'Tu es du Bien, mais les pouvoirs des autres peuvent te voir comme un joueur du Mal, et même comme le Démon. Ça continue après ta mort.',
  'Si le vote t’exécute, ton camp perd aussitôt. Préviens les autres avant le vote.',
  'Chaque nuit, choisis un joueur à empoisonner. Son pouvoir ne marche plus jusqu’à la fin du jour suivant.',
  'Chaque nuit, tu vois le rôle de tous les joueurs. Les pouvoirs des autres peuvent te voir comme un joueur du Bien, Médium ou Profane. Ça continue après ta mort.',
  'Tu n’as rien à faire. Ta présence change la distribution : deux Médiums de moins, deux Profanes de plus.',
  'Si vous étiez au moins cinq en vie juste avant la mort du Démon, tu deviens le Démon à sa place.',
  'À partir de la deuxième nuit, choisis un joueur : il meurt. Si tu te choisis toi-même, tu meurs, et un Adepte vivant devient le Démon.',
  'La première fois que tu devrais mourir, tu survis. La fois suivante, tu meurs.',
  'Si tes deux voisins vivants sont du Bien, aucun des deux ne peut mourir. Si l’un d’eux est du Mal, aucun des deux n’est protégé.',
  'Quand le vote exécute un joueur du Bien, il peut survivre. L’appli décide au hasard, tu n’as rien à faire.',
  'La première nuit, tu apprends combien de places séparent le Démon de l’Adepte le plus proche. Un résultat de 1 veut dire qu’ils sont assis côte à côte.',
  'Chaque nuit, choisis un autre joueur : l’appli te donne deux rôles, un du Bien et un du Mal. L’un des deux est le sien.',
  'À partir de la deuxième nuit, tu apprends combien de joueurs morts sont du Mal.',
  'Après chaque journée, tu apprends si au moins un Adepte a nommé quelqu’un.',
  'Après chaque journée, tu apprends si le Démon a voté contre quelqu’un.',
  'Chaque nuit, choisis avec quel joueur vivant tu bois un verre. L’un de vous deux devient ivre : son pouvoir ne marche plus jusqu’au soir suivant. Tant que ce n’est pas toi, tu ne peux pas mourir.',
  'La première nuit, tu apprends le nom et le rôle d’un joueur du Bien. Si le Démon le tue, tu meurs aussi.',
  'À partir de la deuxième nuit, choisis un joueur, jamais le même deux nuits de suite. Si c’est le Démon, il ne peut rien faire cette nuit, mais il apprend qui tu es.',
  'Chaque nuit, choisis deux autres joueurs vivants. Tu apprends combien des deux ont utilisé leur pouvoir ou reçu un indice cette nuit.',
  'À partir de la deuxième nuit, choisis un joueur et devine son rôle. Si tu te trompes, tu meurs.',
  'À partir de la deuxième nuit, choisis deux joueurs : ils ne peuvent pas mourir cette nuit. Mais l’un des deux devient ivre : son pouvoir ne marche plus jusqu’au soir suivant.',
  'Une seule fois dans la partie, la nuit, choisis un rôle. Si un joueur a ce rôle, son pouvoir ne marche plus pendant trois nuits et trois jours.',
  'Une fois par jour, affirme quelque chose devant tout le monde. Si c’est vrai, un joueur meurt la nuit suivante.',
  'Si un Adepte meurt exécuté, les pouvoirs de tous les autres joueurs ne marchent plus jusqu’au soir suivant.',
  'Une seule fois dans la partie, à partir de la deuxième nuit, choisis un mort. Si c’est un Médium, il revient à la vie.',
  'Chaque nuit, le premier joueur qui te choisit avec son pouvoir devient ivre : son pouvoir ne marche plus jusqu’au soir suivant. Et toi, tu passes dans son camp.',
  'Ta carte te dit que tu es le Démon, mais c’est faux. Tes attaques ne tuent personne. Le vrai Démon sait qui tu es et voit qui tu choisis chaque nuit.',
  'Quand ta mort est annoncée, désigne un joueur vivant devant tout le monde. S’il est du Bien, il meurt la nuit suivante.',
  'À partir de la deuxième nuit, tu peux mourir n’importe quand, sans que personne t’ait attaqué.',
  'Chaque nuit, choisis un joueur vivant, jamais le même deux nuits de suite. Si le vote l’exécute le lendemain, il survit.',
  'La première nuit, tu apprends quels rôles de Profanes sont dans la partie. Si un Profane meurt en journée, choisis un joueur à tuer la nuit suivante. Ta présence ajoute ou retire un Profane.',
  'Une seule fois dans la partie, à partir de la deuxième nuit, choisis un joueur : il meurt. Rien ne peut le protéger.',
  'Si le Démon meurt exécuté et que le Bien allait gagner, la partie continue un jour de plus. Si un joueur est exécuté ce jour-là, son camp perd. Fais exécuter un joueur du Bien.',
  'Chaque nuit, choisis un joueur à empoisonner : son pouvoir ne marche plus. La nuit suivante, il meurt, et tu en empoisonnes un autre.',
  'À partir de la deuxième nuit, si personne n’est mort dans la journée, choisis un joueur : il meurt. La première fois que tu meurs, tout le monde te croit mort, mais tu continues à jouer et à tuer.',
  'À partir de la deuxième nuit, choisis un joueur à tuer, ou personne. Si tu ne choisis personne, tu en tues trois la fois suivante.',
  'À partir de la deuxième nuit, choisis deux joueurs : ils meurent. Un joueur que tu as attaqué la nuit d’avant peut revenir à la vie.',
  'Chaque nuit, tu apprends combien de joueurs ont eu un pouvoir faussé par le rôle d’un autre depuis le matin. Tu n’apprends pas leurs noms.',
  'Chaque nuit, choisis un joueur vivant. Si c’est le Démon, vous échangez vos rôles et vos camps : tu deviens le Démon. Lui prend ta place, et son pouvoir ne marche plus.',
  'Chaque jour, l’appli te donne deux informations en secret. L’une est vraie, l’autre est fausse. À toi de trouver laquelle.',
  'Une seule fois dans la partie, la nuit, choisis un rôle du Bien : tu prends son pouvoir. Si un joueur a déjà ce rôle, son pouvoir ne marche plus.',
  'Une seule fois dans la partie, la nuit, choisis deux autres joueurs. Tu apprends s’ils sont dans le même camp.',
  'Le premier jour, devine devant tout le monde le rôle de un à cinq joueurs. La nuit suivante, tu apprends combien de fois tu avais raison.',
  'Une seule fois dans la partie, en journée, pose une question en secret à l’appli. Elle répond par oui ou par non.',
  'Si le Démon te tue, tu apprends deux noms. Le Démon est l’un des deux.',
  'Ne fais jamais croire que tu es Profane. Si tu le fais, tu risques l’exécution sur-le-champ.',
  'Si tu meurs, le Démon peut échanger les rôles de deux joueurs cette nuit-là. Il ne peut pas choisir un autre Démon.',
  'Quand ta mort est annoncée, désigne un joueur vivant devant tout le monde. S’il est du Mal, ton camp perd.',
  'Quand tu meurs, un joueur au hasard devient ivre : son pouvoir ne marche plus jusqu’à la fin de la partie.',
  'Chaque nuit, choisis un joueur et un rôle du Bien. Le lendemain, ce joueur doit faire croire qu’il a ce rôle. S’il ne le fait pas, il risque l’exécution.',
  'Chaque nuit, choisis un joueur à maudire. S’il nomme quelqu’un le lendemain, il meurt. Ton pouvoir s’arrête quand il ne reste que trois vivants.',
  'À partir de la deuxième nuit, choisis un joueur et un rôle. Si personne n’a ce rôle, le joueur le prend à la place du sien. Si tu crées un nouveau Démon, l’ancien meurt.',
  'Un joueur du Bien est ton double. Vous savez tous les deux qui est l’autre. Tant que vous êtes tous les deux en vie, le Bien ne peut pas gagner. Si ton double est exécuté, le Mal gagne.',
  'À partir de la deuxième nuit, choisis un joueur : il meurt. Si c’est un Adepte, il garde son pouvoir, et un Médium assis près de lui perd le sien. Ta présence retire un Profane.',
  'À partir de la deuxième nuit, choisis un joueur : il meurt. La première fois que tu attaques un Profane, c’est toi qui meurs, et il devient le Démon à ta place. Ta présence ajoute un Profane.',
  'À partir de la deuxième nuit, choisis un joueur : il meurt. Tous les indices des Médiums sont faux. Si une journée se termine sans exécution, le Mal gagne.',
  'À partir de la deuxième nuit, choisis un joueur : il meurt. De chaque côté de toi, le Médium le plus proche est empoisonné : son pouvoir ne marche plus.'
].map((fr, i) => ({name: roles[i], fr}))
export const tasks = powers.map(x => x.fr)
const range = (start: number, n: number) => Array.from({length: n}, (_, i) => start + i)
export const editions = [
  {name: 'Le Bal des esprits', ids: [22, 23, 24, ...range(30, 22)]},
  {name: 'La Suite des miroirs', ids: [25, 26, 27, 28, 29, ...range(52, 20)]}
]
export const flag = 2 ** 50
export const validMask = (m: number) =>
  Number.isSafeInteger(m) && ((m >= 0 && m <= 4) || (m >= 256 && m <= 511) || (m >= flag && m < 2 * flag))
export const roleBit = (id: number) => 2 ** (id - 22)
export const roleBits = (m: number) => (m >= flag ? m - flag : m >= 256 ? m - 256 : (m & 1 ? 7 : 0) | (m & 2 ? 248 : 0))
export const has = (bits: number, id: number) => Math.floor(bits / roleBit(id)) % 2 === 1
export const available = (mask = 0) => [...range(0, 22), ...editions.flatMap(e => e.ids.filter(id => has(roleBits(mask), id)))]
export const category = (i: number) =>
  i < 13 || (i >= 22 && i <= 39) || (i >= 52 && i < 60)
    ? 'Médium'
    : i < 17 || (i >= 40 && i < 44) || (i >= 60 && i < 64)
      ? 'Profane'
      : i < 21 || (i >= 44 && i < 48) || (i >= 64 && i < 68)
        ? 'Adepte'
        : 'Démon'
// Pour qui découvre le jeu : ces quatre mots sont des familles de rôles, jamais le nom d'un rôle.
export const families: Record<string, {plural: string; what: string}> = {
  Médium: {
    plural: 'Médiums',
    what: 'les rôles du Bien avec un pouvoir utile. Par exemple Porte-Étoile, Sélénite ou Veilleur à la lanterne.'
  },
  Profane: {plural: 'Profanes', what: 'les rôles du Bien dont le pouvoir gêne leur propre camp. Par exemple Porte-Clef ou Égaré.'},
  Adepte: {plural: 'Adeptes', what: 'les rôles du Mal qui aident le Démon. Par exemple Distillateur de brume ou Globe noir.'},
  Démon: {plural: 'Démons', what: 'le rôle du Mal à éliminer pour que le Bien gagne. Par exemple Masque cornu.'}
}
export const isGood = (i: number) => ['Médium', 'Profane'].includes(category(i))
export const distribution = (n: number) => {
  let m = Math.floor((n - 1) / 3) - 1
  m = Math.max(1, m)
  const o = n < 7 ? n - 5 : (n - 7) % 3
  return [n - m - o - 1, o, m, 1]
}

export const levels = ['Débutant', 'Intermédiaire', 'Expert', 'Maître']
// Personal decision load and impact on the group's deductions are independent.
export const difficulty = [
  1, 1, 1, 2, 1, 2, 1, 1, 2, 2, 2, 1, 2, 2, 1, 1, 2, 2, 3, 1, 2, 2, 1, 2, 1, 2, 2, 1, 1, 1, 2, 1, 2, 3, 3, 3, 3, 3, 1, 2, 2, 4, 2, 1, 2, 3,
  2, 3, 3, 4, 3, 3, 4, 4, 3, 4, 2, 3, 3, 1, 4, 1, 2, 1, 4, 2, 4, 3, 4, 4, 4, 3
]
export const impact = [
  1, 1, 1, 1, 1, 2, 1, 1, 2, 2, 2, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 3, 1, 2, 2, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3,
  2, 4, 3, 4, 3, 3, 4, 4, 3, 4, 2, 3, 3, 3, 4, 4, 3, 3, 4, 2, 4, 4, 4, 4, 4, 3
]
export const intermediate = [22, 31, 23, 27, 25, 29, 28, 56, 46, 65]
const pack = (ids: number[]) => flag + ids.reduce((sum, id) => sum + roleBit(id), 0)
const expert = editions.flatMap(e => e.ids).filter(id => Math.max(impact[id], difficulty[id]) <= 3)
export const presets = [
  {
    mask: 4,
    description: 'Première enquête · Des indices immédiats et une protection ou un tir. Le Masque cornu est le seul Démon possible.'
  },
  {
    mask: pack(intermediate),
    description:
      'Au moins un des dix nouveaux rôles en tirage normal. Recoupez les votes, les nominations et les décès. Les camps restent fixes.'
  },
  {
    mask: pack(expert),
    description:
      'Plusieurs Démons possibles. Démêlez les protections, les morts multiples et les retours à la vie. Les camps restent fixes.'
  },
  {
    mask: 2 * flag - 1,
    description:
      'Tous les pouvoirs peuvent se combiner, y compris les échanges de rôles, les changements de camp et les informations inversées.'
  }
]
export const levelName = (id: number) => levels[difficulty[id] - 1]
export const presetIndex = (m: number) =>
  presets.findIndex(p => p.mask === m || (m !== 4 && p.mask !== 4 && roleBits(p.mask) === roleBits(m)))
