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
  'À l’ouverture de la séance, compte les liens entre voisins du Mal. Trois personnes du Mal côte à côte forment deux liens.',
  'La nuit, regarde à gauche et à droite en sautant les morts. Ton indice indique combien de ces deux voisins servent le Mal.',
  'Sonde deux personnes par nuit. Oui signifie qu’au moins une ressemble à un Démon. Attention, une personne du Bien donne aussi ce signal pendant toute la partie.',
  'Dès la deuxième nuit, le masque révèle le rôle de la personne morte à la suite du vote du jour.',
  'À partir de la deuxième nuit, éclaire la porte d’un autre joueur. Le Démon ne peut pas l’atteindre avant l’aube.',
  'Si tu meurs pendant la nuit, regarde une dernière fois par la serrure. Choisis une personne pour découvrir son rôle. Ce choix ne désigne pas forcément ton meurtrier.',
  'Lors de ta première nomination, vérifie qui t’accuse. Si c’est un Médium, cette personne est exécutée sur-le-champ.',
  'Tu disposes d’un tir pour toute la séance. En journée, annonce ta cible devant le cercle. Seul un Démon peut mourir de ce tir.',
  'Les attaques du Démon échouent contre toi. Un vote peut toujours te condamner.',
  'À trois survivants, termine la journée sans exécution pour gagner avec ton camp. La nuit, ta mort peut être déviée vers quelqu’un d’autre.',
  'À chaque séance nocturne, confie ta clef à une autre personne. Le lendemain, sa main doit être levée pour que tu puisses voter.',
  'Ta carte te présente comme un Médium. En réalité, tu es Profane et le don affiché ne fonctionne pas. Tes indices peuvent te tromper.',
  'Les lectures du cercle peuvent te confondre avec un membre du Mal, Adepte ou Démon. Cette illusion persiste après ta mort.',
  'Si le vote entraîne ta mort, ton camp perd immédiatement. Préviens les autres avant le verdict.',
  'La nuit, verse ta brume sur une personne. Son pouvoir est empoisonné jusqu’à la fin du jour suivant.',
  'Chaque nuit, consulte le registre secret des identités. Même mort, tu peux paraître du Bien et passer pour un Médium ou un Profane.',
  'Ta présence modifie le tirage initial. Deux places de Médiums reviennent à des Profanes.',
  'À la mort du Démon, tu lui succèdes si au moins cinq personnes étaient encore en vie juste avant, hors invités de passage.',
  'Dès la deuxième nuit, désigne ta victime. Si tu provoques ta propre mort, un Adepte vivant hérite du Masque cornu.',
  'La première mort qui devrait te frapper est annulée. La suivante sera définitive.',
  'Tes voisins vivants de gauche et de droite sont tous deux protégés de la mort tant que tous deux servent le Bien.',
  'Ta présence peut sauver une personne du Bien condamnée par le vote. Le sauvetage reste incertain.',
  'Ton premier indice mesure la distance la plus courte autour du cercle entre le Démon et un Adepte. Deux voisins sont à un pas.',
  'Chaque nuit, sonde une autre personne, hors invités de passage. Tu vois deux rôles de camps opposés. Un seul correspond à sa carte.',
  'Dès la deuxième nuit, le registre compte pour toi les morts qui servent le Mal.',
  'Après chaque journée, tu apprends si au moins un Adepte a lancé une nomination.',
  'Après chaque journée, tu sais si un Démon a levé la main au moins une fois.',
  'Chaque nuit, trinque avec une personne vivante. L’un de vous est ivre jusqu’au soir suivant. Ton pouvoir actif t’empêche de mourir.',
  'Dès le tirage, tu connais le nom et le rôle d’un allié du Bien. Si le Démon le tue, le lien t’emporte aussi.',
  'Dès la deuxième nuit, pose ton sceau sur un nom différent de la veille. Un Démon visé découvre ton identité et perd son réveil pour cette nuit.',
  'Sonde chaque nuit deux autres personnes vivantes. Ton chiffre indique combien se sont réveillées pour leur propre don.',
  'Dès la deuxième nuit, attribue un rôle à une personne de ton choix. Une erreur te coûte la vie.',
  'Dès la deuxième nuit, abrite deux personnes pour la nuit. L’une des deux sera ivre jusqu’au soir suivant.',
  'Une seule fois, pendant la nuit, scelle un rôle. Son porteur est ivre pour trois nuits et trois jours.',
  'Une fois par jour, tu peux énoncer une affirmation devant le cercle. Si elle est exacte, la nuit suivante fera une victime.',
  'Si un Adepte meurt après le verdict, tous les autres sauf les invités de passage sont ivres jusqu’au soir suivant.',
  'Après la première nuit, tente une seule fois de rappeler un mort. Il revient à la vie si sa carte est celle d’un Médium.',
  'La première personne qui te cible chaque nuit devient ivre jusqu’au soir suivant. Tu bascules dans son camp.',
  'Tu crois hanter le cercle. Le véritable Démon connaît ton identité et apprend tes choix nocturnes.',
  'À l’annonce de ta mort, montre à tous une personne en vie. Si elle défend le Bien, elle mourra dans la nuit.',
  'Le fil qui te retient au monde peut céder sans prévenir, n’importe quelle nuit après la première.',
  'La nuit, protège un vivant contre la mort par exécution du lendemain. Change de cible chaque nuit.',
  'Le registre te révèle les Profanes présents. Leur nombre varie de un en plus ou en moins. Si un Profane meurt le jour, choisis une victime la nuit suivante.',
  'Après la première nuit, tu peux dépenser ton unique dose nocturne pour tuer quelqu’un malgré toute protection.',
  'Si l’exécution du Démon devait clore la séance, le cercle joue un jour de plus. Le camp de la personne exécutée ce jour-là perd.',
  'Ta cible nocturne est empoisonnée. À ton prochain choix, la cible précédente meurt et le poison se dissipe.',
  'Dès la deuxième nuit, frappe si la journée n’a fait aucun mort. À ta première mort, le cercle te croit mort alors que tu continues à jouer en vie.',
  'Dès la deuxième nuit, frappe une personne ou abstiens-toi. Après une abstention volontaire, ta prochaine attaque vise trois personnes.',
  'Dès la deuxième nuit, frappe deux personnes. Une victime de la nuit précédente peut revenir parmi les vivants.',
  'Chaque nuit, tu reçois le nombre de personnes dont le don a été perturbé par un autre rôle depuis l’aube.',
  'Sonde un vivant chaque nuit. Si tu trouves le Démon, vous échangez cartes et camps. L’ancien Démon est alors empoisonné.',
  'Chaque jour, lis en secret deux messages des esprits. L’un dit vrai, l’autre ment.',
  'Une fois, de nuit, emprunte un pouvoir du Bien. Si son propriétaire est présent, il devient ivre.',
  'Une nuit de ton choix, compare deux autres personnes. Le miroir te dit si elles servent le même camp. Une seule lecture possible.',
  'Au premier jour, annonce jusqu’à cinq associations entre une personne et un rôle. La nuit te donne le nombre de réponses justes.',
  'Une seule fois en journée, pose en secret une question fermée. Tu obtiens un oui ou un non.',
  'Si le Démon te tue, ton ultime vision montre deux noms. Le Démon se cache parmi eux.',
  'Chercher à faire croire que tu es Profane peut déclencher ton exécution.',
  'Si tu meurs, le Démon peut intervertir deux cartes cette nuit-là. Aucun autre Démon ne peut faire partie de cet échange.',
  'Quand le cercle annonce ta mort, désigne publiquement un vivant. Si tu pointes un membre du Mal, ton camp perd.',
  'Ta mort laisse une personne ivre jusqu’à la fin de la séance.',
  'Chaque nuit, impose un rôle du Bien à une personne. Demain, elle devra défendre cette fausse identité sous peine d’exécution.',
  'Maudis une personne pour le lendemain. Si elle lance une nomination, elle meurt. Le sort cesse à trois survivants.',
  'Dès la deuxième nuit, attribue une carte absente du jeu à une personne. Créer un Démon rend les morts de cette nuit imprévisibles.',
  'Tu connais ton double du camp adverse et il te connaît. Tant que vous vivez tous deux, le Bien ne peut gagner. Si le double du Bien est exécuté, le Mal gagne.',
  'Dès la deuxième nuit, tue une personne. Chaque Adepte que tu tues conserve son don et empoisonne un Médium voisin. Le tirage compte un Profane de moins.',
  'Le tirage compte un Profane de plus. Dès la deuxième nuit, frappe une personne. Le premier Profane ainsi visé devient Possesseur du Mal à ta place et tu meurs.',
  'Dès la deuxième nuit, choisis une victime. Les indices des Médiums sont faux. Une journée sans exécution donne la victoire au Mal.',
  'Dès la deuxième nuit, frappe une personne. Les deux Médiums les plus proches de toi, un de chaque côté, sont empoisonnés.'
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
