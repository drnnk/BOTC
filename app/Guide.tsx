import {useState} from 'react'
import type {run} from '../lib/game'
type State=Exclude<ReturnType<typeof run>,{left:boolean}>
type Lesson=[string,...string[]]
export function lesson(mode:string,s?:State,pc=false):Lesson{
 if(!s){
 if(mode==='create')return ['Crée la table sur un seul téléphone.', 'Choisis un prénom que les autres reconnaîtront. Pour une première partie, garde le niveau Débutant. Les personnages proposés sont les rôles possibles, pas la distribution réelle.', 'Appuie sur « Créer la table ». Montre ensuite le QR code à tes amis ou copie le lien. Tu joues aussi et tu ne verras pas leurs cartes.']
 if(mode==='join')return ['Entre ton prénom et le code de la table.', 'Utilise un prénom unique. Si tu as scanné le QR code, vérifie le code déjà rempli. Sinon, recopie celui affiché sur le téléphone qui a créé la table.', 'Appuie sur « Rejoindre la table ». Garde ce téléphone et ce navigateur pour toute la partie. Si le code est refusé, vérifie-le avec le groupe.']
 return ['Première partie ? Commence ici.', 'Installez-vous en cercle, à 5–15, chacun avec son téléphone. Une seule personne crée la table. Les autres la rejoignent avec le QR code. L’appli fait le Conteur, tout le monde joue.', 'Le Bien cherche à tuer le Démon. Le Mal cherche à garder le Démon en vie jusqu’à ce qu’il ne reste que deux survivants. Certains pouvoirs changent ces règles. Tu découvriras ton camp sur ta carte secrète.', 'La nuit, reste silencieux et suis les instructions de ta carte. Le jour, parle aux autres pour comparer vos indices. Tu peux dire la vérité, mentir ou garder un secret. Ne montre pas ton écran.', 'Ensuite, vous pouvez proposer des suspects et voter pour une exécution. Une nouvelle nuit commence si personne n’a gagné. Même mort, tu continues à discuter et tu peux gagner.', 'Pour apprendre seul, choisis « Essayer en solo ». Sur ordinateur, le test côte à côte permet de jouer toi-même tous les personnages.']
 }
 const p=s.me,dead=p.alive?'':p.ghost?'Tu es mort. Tu peux parler et gagner avec ton équipe. Tu ne peux plus nommer. Garde ta dernière voix pour un vote décisif.':'Tu es mort et tu as dépensé ta voix. Tu peux toujours discuter, participer aux confirmations et gagner avec ton équipe.'
 const waiting='Tu as confirmé. Attends les autres ou appuie sur « Prêt ✓ · Annuler » pour revenir sur ton choix tant que la phase continue.'
 const threshold=Math.ceil(s.total/2)
 const votes='Avec '+s.total+' vivants, il faut au moins '+threshold+' voix pour envisager une exécution. Les voix des morts comptent aussi. Exemple à 7 vivants, 4 contre Lou puis 4 contre Iris donnent une égalité. Si personne ne fait mieux, personne n’est exécuté.'
 const flow=pc?'Dans chaque colonne, règle la main du joueur. Puis utilise « Compter les voix » en haut de l’écran.':s.demo?'Choisis de voter pour l’exécution ou de t’abstenir. L’appli fait voter les autres joueurs.':'Le décompte démarre 7 secondes après la dernière confirmation. Il avance toutes les 3 secondes dans le sens horaire, à partir de la personne qui suit le suspect. Le suspect vote en dernier. Prépare ta main avant ton tour.'
 switch(s.phase){
 case 'Salon':return s.demo?['Choisis un rôle ou laisse faire le hasard.', 'Tu joues avec six joueurs simulés. Pour apprendre, essaie la Lavandière. Tu recevras un indice dès la première nuit.', 'Appuie sur « Je suis prêt » pour distribuer les rôles. Les joueurs simulés font leurs choix, sans simuler les conversations.']:[
 p.ready?'Ta place est confirmée. Attends les autres.':s.roster.find(q=>q.name===p.name)?.place?'Vérifie tes deux voisins avant de confirmer.':'Touche ta place sur le plateau.',
 pc?'Choisis une place différente dans chaque colonne. « Tous prêts » distribue ensuite les rôles.':s.host?'Montre le QR code à chacun ou partage le lien. Règle « Places à table » sur le nombre réel de joueurs. Tu peux choisir le niveau et les rôles avant le départ.':'Attends que tous les joueurs aient rejoint la même table. L’ordre de connexion ne détermine pas les places.',
 'Décidez ensemble qui est assis à la place 1. En regardant la table du dessus, numérotez les places dans le sens des aiguilles d’une montre. Si ta place est prise, demande à la personne de la libérer.',
 'Compare les noms à gauche et à droite avec tes voisins réels. Certains pouvoirs en dépendent. En cas d’erreur, touche une place libre ou « Libérer ma place ». Un changement annule les confirmations.',
 'Quand toutes les places sont occupées et que vous êtes au moins cinq, chacun appuie sur « Je suis prêt ». La dernière confirmation lance la partie.']
 case 'Nuit':return [s.choices.length||s.actions.length?'Ouvre ta carte en privé pour agir.':'Garde le silence et attends le réveil.',
 'Cache ton écran. Ouvre ta carte pour voir ton personnage, ton camp et ton pouvoir. Ne dis pas si tu as une action. Les réveils se font dans un ordre précis.',
 'Si des prénoms apparaissent, sélectionne le nombre demandé, vérifie les noms et confirme. Si aucun choix n’apparaît, attends. Certains rôles agissent plus tard, seulement le jour ou jamais manuellement.',
 'À la première nuit, certains personnages reçoivent uniquement un indice. Le Diablotin n’attaque pas encore. Quand toutes les actions sont résolues, l’appli passe au réveil.',dead]
 case 'Réveil':return [p.pass?waiting:p.alive?'Lis tes indices en privé, puis confirme.':'Confirme quand tu es prêt pour le jour.',
 'Si le bouton pour passer au jour manque, touche « Voir mon rôle et mes indices ». Chaque joueur vivant doit avoir consulté sa carte à cette étape.',
 'Ouvre ta carte et lis les informations de cette nuit. Un indice peut être faux, notamment si tu es ivre ou empoisonné. Si tu ne reçois rien, relis quand ton pouvoir agit.',
 'Referme ta carte avant de montrer ton écran. Appuie sur « Prêt pour le jour ». Attends que tout le monde ait confirmé avant de parler. Les morts de la nuit seront annoncées au début du jour.',dead]
 case 'Discussion':return [p.pass?waiting:'Discutez à voix haute ou en petits groupes.',
 'Lisez le bilan de la nuit. Une mort ne révèle pas le personnage. Si personne n’est mort, une protection est une explication possible.',
 'Pour commencer, demande « Qui a obtenu un indice cette nuit ? ». Compare les réponses. Si tu es du Bien, cherche les contradictions. Si tu es du Mal, tu peux prétendre être un autre personnage.',
 'Ouvre le guide des personnages pour comprendre les pouvoirs possibles. Pour annoncer un tir ou bluffer, va dans Menu puis Tir du Pourfendeur. Si ta carte demande une action de jour, fais-la avant de confirmer.',
 'Quand la discussion est terminée, appuie sur « Prêt pour les nominations ». Cette confirmation ne désigne personne.',dead]
 case 'Nominations':return [s.actions.some(q=>q.id==='last')?'Fais le choix demandé sur ta carte.':p.pass?waiting:!p.alive||p.nominated?'Passe pour laisser les autres proposer un suspect.':'Propose un suspect ou passe.',
 'Pour accuser, touche « Nommer une personne », choisis un nom puis confirme. Explique tes raisons à voix haute. Nommer ouvre un débat, sans donner automatiquement ta voix.',
 'Chaque vivant peut nommer une fois par jour. Chaque personne peut être nommée une fois par jour. Tu peux te nommer ou nommer un mort. Une exécution sur un mort consomme celle du jour.',
 s.botNom?'En solo, « Passer » conclut les nominations. L’autre bouton laisse un joueur simulé proposer une accusation.':'Si personne ne veut nommer, tout le monde appuie sur « Passer ». Si quelqu’un nomme, tu pourras voter même si tu avais passé.',
 votes,s.block?'Si vous clôturez maintenant, '+s.block+' est en tête avec '+s.high+' voix.':'Si vous clôturez maintenant, personne ne sera exécuté.',dead]
 case 'Défense':return [p.pass?waiting:p.name===s.nom?'C’est à toi de te défendre.':'Écoute la défense de '+s.nom+'.',
 'La personne qui accuse explique ses soupçons. La personne nommée répond, donne un alibi ou conteste les indices. Elle peut mentir. Laissez-la terminer.',
 'Appuie sur « Prêt pour le vote » quand tu as fini d’écouter. Tu n’as pas encore voté.',flow,votes,dead]
 case 'Vote':return [!p.alive&&!p.ghost?s.demo?'Appuie sur « Voir le résultat ».':'Tu as déjà utilisé ta dernière voix.':p.counted?'Ton vote est enregistré.':s.demo?'Vote ou abstiens-toi.':p.hand?'Main levée pour exécuter '+s.nom+'.':'Pour exécuter '+s.nom+', lève la main.',
 flow,s.demo?'Une abstention ne dépense pas la dernière voix d’un mort.':'Main levée au moment du décompte = pour l’exécution. Main baissée = abstention. Change d’avis avant que ta voix soit comptée. Une main baissée conserve le dernier vote d’un mort.',
 votes,'Une fois le résultat affiché, les nominations reprennent. Seul le meilleur score sans égalité au-dessus ou à hauteur du seuil entraîne une exécution à la clôture.',dead]
 case 'Épilogue':return ['La partie est finie. Vous pouvez révéler vos rôles.', 'Lis le résultat annoncé par le Conteur. Les joueurs morts gagnent ou perdent avec leur camp.', 'Compare les personnages révélés avec ce que chacun a raconté. Le journal et l’historique des votes dans le menu permettent de refaire le fil de la partie.',pc?'Choisis « Nouvelle partie » dans la barre du test PC.':'« Nouvelle partie » te ramène à l’accueil. Créez une nouvelle table pour rejouer.']
 default:return ['Lis l’annonce du Conteur.','Suis les indications affichées. Le menu donne accès au journal et aux règles.']
 }
}
export function Guide({mode='',state,pc=false}:{mode?:string,state?:State,pc?:boolean}){
 const [open,set]=useState(false)
 const [title,...steps]=lesson(mode,state,pc)
 return <div className="coach">
 <button type="button" aria-expanded={open} onClick={()=>set(!open)}>
 <span>{title}</span><b>{open?'Fermer l’aide':'Comment faire ?'}</b></button>
 {open&&<div><ol>{steps.filter(Boolean).map((text,i)=><li key={i}>{text}</li>)}</ol>
 <button type="button" className="dark" onClick={()=>set(false)}>J’ai compris</button></div>}
 </div>
}
export function PrivateGuide({state:s}:{state:State}){
 const p=s.me
 const count=s.needed
 const tips:Record<number,string>={
 0:'Ton indice donne deux noms et un Villageois. Demande à chacun ce qu’il sait avant de révéler le rôle annoncé.',
 1:'Ton indice désigne deux personnes possibles pour un même Étranger, ou indique qu’il n’y en a aucun.',
 2:'Un seul indice au départ. Si tu lis « Iris ou Éloi · Femme écarlate », cherche lequel des deux pourrait être ce Sbire. Rien ne garantit que l’autre est du Bien.',
 3:'Compte les paires voisines, y compris entre la dernière et la première place. Trois joueurs maléfiques à la suite forment deux paires.',
 4:'Regarde à gauche et à droite en sautant les morts. Si un voisin meurt, compare ton prochain chiffre avec le précédent.',
 5:'Le résultat concerne les deux noms ensemble. Un oui ne dit pas lequel est le Démon. Un joueur du Bien peut aussi provoquer un oui.',
 6:'Observe les exécutions du jour. Une mort causée par le Démon ne déclenche pas ton indice.',
 7:'À partir de la deuxième nuit, protège une autre personne. Une nuit sans mort ne prouve pas que tu as bloqué une attaque.',
 10:'Annonce ta cible devant le groupe. Ouvre Menu puis Tir du Pourfendeur et confirme. Même un tir sans effet dépense ton pouvoir.',
 13:'Vérifie que la personne que tu as choisie vote aussi avant de lever la main.',
 21:'La première nuit, tu ne tues personne. Ensuite, vise un joueur. Viser un mort ne fera pas de nouvelle victime. Si tu te tues ainsi, un Sbire vivant peut te succéder.'
 }
 return <details className="privateCoach"><summary>Comment jouer ma carte ?</summary>
 <p>{p.good?'Tu joues pour le Bien. Cherche le Démon en comparant les indices.':'Tu joues pour le Mal. Protège le Démon et prépare une histoire crédible.'}</p>
 {tips[p.role]&&<p>{tips[p.role]}</p>}
 <p>{s.choices.length?'Sélectionne '+count+' nom'+(count>1?'s':'')+' puis vérifie le récapitulatif et valide. Touche à nouveau un nom pour le retirer.':s.actions.length?'Suis la consigne sous ta carte. Sélectionne les noms demandés et complète le menu déroulant s’il apparaît. Confirme seulement après avoir vérifié ton choix.':'Aucun choix à valider sur cette carte pour le moment. Lis tes indices, puis referme-la.'}</p>
 <p>Le symbole † indique un mort. Si son nom est proposé, il peut être choisi. Garde tes indices privés et raconte seulement ce que tu veux.</p>
 </details>
}
