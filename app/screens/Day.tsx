import {useEffect, useMemo, useState} from 'react'
import {alliesRule} from '../card/Allies'
import {Targets} from '../card/Targets'
import {Advance} from '../parts/Advance'
import {BotTalk} from '../parts/Bots'
import {Candles} from '../parts/Candle'
import {Gather} from '../parts/Gather'
import {Headline} from '../parts/Headline'
import {Roster} from '../parts/Roster'
import {useSession} from '../session'
import {VoteMap} from '../table/VoteMap'
import {CANDLES} from '../../lib/engine/settings'

// La discussion : on se lève, on parle en groupes de 2 ou 3, et on revient quand la moitié de la table est prête.
export function Discussion() {
  const {s, send} = useSession(),
    news = s.news.at(-1) || ''
  // Autant de minutes que de vivants, moins deux. Un simple repère.
  const minutes = Math.max(1, s.total - 2)
  const advice =
    'Parlez environ ' + (minutes > 1 ? minutes + ' minutes' : 'une minute') + '.\nRien ne se passe à la fin, c’est juste un repère.'
  return (
    <>
      <Headline text={s.morning || news} />
      {!news.startsWith('Phase jour.') && news !== s.morning && <p>{news}</p>}
      {s.plea >= 0 &&
        (s.call >= 0 ? (
          <Gather key={'retour' + s.step} left={s.call} end={() => void send()} />
        ) : (
          <Candles key={s.step} elapsed={s.plea} count={minutes} text={advice} />
        ))}
      <BotTalk />
      <Advance />
      {s.turn === 1 ? (
        <p className="alliesLine">{alliesRule(s.roster.length)}</p>
      ) : (
        s.masked && <p className="hint">Refermer sa carte envoie toujours un smiley : relire son rôle passe inaperçu.</p>
      )}
    </>
  )
}
// Ce que disent en haut les nominations, la défense et le vote : le dernier événement, la rumeur à part.
function Announce() {
  const {s} = useSession(),
    both = s.phase === 'Nominations' && s.nom && !s.votes.length
  return (
    <>
      <div className="score">
        <span>{s.total} vivants</span>
        <em>✦</em>
        <span>{s.phase === 'Vote' ? 'Vote sur ' + s.nom : 'Jour ' + s.turn}</span>
      </div>
      {s.news
        .slice(both ? -2 : -1)
        .flatMap(x => x.split(/ (?=Les bruits de couloir)/))
        .map((x, i) => (
          <Headline key={i} text={x} />
        ))}
    </>
  )
}
// Pendant les nominations et les votes, les annonces des bots restent à portée de main.
function TalkBox() {
  const {s} = useSession()
  return s.talk.length ? (
    <details className="pastime">
      <summary>Relire ce que disent les bots</summary>
      <BotTalk />
    </details>
  ) : null
}
export function Nominations() {
  const {s, p, send, pending, panels} = useSession(),
    {intent, clear, choose} = panels
  const naming = intent === 'nom'
  return (
    <>
      <Announce />
      <p>
        Seuil · {Math.ceil(s.total / 2)} voix.{' '}
        {s.high
          ? s.block
            ? s.block + ' en tête avec ' + s.high + ' voix.'
            : 'Égalité à ' + s.high + ' voix.'
          : 'Aucune exécution prévue.'}
      </p>
      {p.alive && (
        <p>
          {p.nominated
            ? 'Tu as déjà nommé quelqu’un aujourd’hui. Tu pourras recommencer demain.'
            : 'Tu peux nommer une seule personne par jour.'}
        </p>
      )}
      {p.alive && !p.nominated && (
        <>
          <button aria-expanded={naming} onClick={() => (naming ? clear() : choose('nom', []))}>
            {naming ? 'Annuler la nomination' : 'Nommer une personne'}
          </button>
          {naming && <Targets op="nom" valid={i => !s.roster[i].accused} />}
        </>
      )}
      {/* « Passer » reste collé à « Nommer » : nommer n'est jamais obligatoire. Le schéma du dernier vote vient après. */}
      {s.botNom && (
        <button disabled={pending} onClick={() => send('skip')}>
          Passer sans nommer
        </button>
      )}
      <Advance />
      <TalkBox />
      {s.votes.at(-1)?.day === s.turn && !naming && <VoteMap votes={s.votes} roster={s.roster} />}
    </>
  )
}
export function Defense() {
  const {s, p} = useSession()
  return (
    <>
      <Announce />
      {s.plea >= 0 && (
        <Candles
          key={s.step}
          elapsed={s.plea}
          count={CANDLES}
          text={
            (s.nom === p.name
              ? 'C’est à toi de te défendre.'
              : s.roster.find(q => q.name === s.nom)?.bot
                ? 'Voici la défense de ce bot.'
                : 'La parole est à ' + s.nom + '.') + '\nUne bougie par minute. Rien ne se passe à la fin.'
          }
        />
      )}
      <BotTalk only={s.nom} />
      <Advance />
    </>
  )
}
// Le décompte avance tout seul entre deux nouvelles du serveur. Lui seul se redessine, pas toute la page.
function NextVoice() {
  const {s, p} = useSession(),
    [, tick] = useState(0)
  const at = useMemo(() => Date.now() + s.delay, [s])
  useEffect(() => {
    const t = setInterval(() => tick(k => k + 1), 500)
    return () => clearInterval(t)
  }, [])
  return (
    <p className="nextVoice" data-mine={s.next === p.name}>
      {s.started
        ? s.next === p.name
          ? 'À toi dans '
          : 'Prochaine voix · ' + s.next + ' · '
        : s.next === p.name
          ? 'Ta voix est comptée en premier, dans '
          : 'Les voix sont comptées dans '}
      {Math.max(0, Math.ceil((at - Date.now()) / 1000))} s
    </p>
  )
}
export function Vote() {
  const {s, p, panel, send, pending} = useSession(),
    half = Math.ceil(s.total / 2),
    counted = s.roster.filter(q => q.counted && q.hand).length
  // En démo, on répond quand on veut. À plusieurs, chacun lève la main avant son tour.
  if (s.demo)
    return (
      <>
        <Announce />
        {p.counted || (!p.alive && !p.ghost) ? (
          <>
            <p>{p.counted ? 'Ton tour est déjà passé.' : 'Tu as déjà utilisé ton vote de fantôme.'}</p>
            <button disabled={pending} onClick={() => send('ballot', 'no')}>
              Voir le résultat
            </button>
          </>
        ) : (
          <>
            {!p.alive && <p>Tu es un fantôme : il te reste un seul vote. Si tu t’abstiens, tu le gardes.</p>}
            <button disabled={pending} onClick={() => send('ballot', 'yes')}>
              {p.alive ? 'Voter pour exécuter ' : 'Utiliser mon vote de fantôme contre '}
              {s.nom}
            </button>
            <button className="dark" disabled={pending} onClick={() => send('ballot', 'no')}>
              M’abstenir
            </button>
          </>
        )}
        <p>Seuil · {half} voix</p>
        <Roster />
      </>
    )
  return (
    <>
      <Announce />
      {!panel && <NextVoice />}
      <button disabled={pending || p.counted || (!p.alive && !p.ghost)} onClick={() => send('hand')}>
        {p.counted
          ? p.hand
            ? 'Voix comptée'
            : p.pass
              ? 'Abstention'
              : 'Tour passé sans ta main'
          : !p.alive && !p.ghost
            ? 'Vote de fantôme déjà utilisé'
            : p.hand
              ? 'Baisser la main'
              : p.alive
                ? 'Lever la main'
                : 'Utiliser mon vote de fantôme'}
      </button>
      {!p.counted && (p.alive || p.ghost) && (
        <button className="dark" aria-pressed={p.pass} disabled={pending || p.pass} onClick={() => send('abstain')}>
          {p.pass ? 'Abstention ✓' : 'M’abstenir'}
        </button>
      )}
      {!p.alive && p.ghost && !p.counted && <p>Un seul vote pour un fantôme. Si tu t’abstiens, tu le gardes.</p>}
      <p>
        {counted} voix {counted > 1 ? 'comptées' : 'comptée'} · seuil {half}
      </p>
      <div className="ballotList">
        <Roster />
      </div>
    </>
  )
}
