import {useState} from 'react'
import {Extensions} from '../parts/Extensions'
import {Guide} from '../parts/Guide'
import {Icon} from '../parts/Icon'
import Install from '../parts/Install'
import {Arrivals, Count, LobbyBar, Steps, waitingFor, type Stop} from '../parts/LobbyParts'
import {LeaveBox, Notices} from '../parts/Notices'
import {QR} from '../parts/QR'
import {RoleGuide} from '../parts/RoleGuide'
import {Rules} from '../parts/Rules'
import {MusicBox, MusicToggle, VoiceButton, VoiceOptions} from '../parts/Sound'
import {closeGuide, resetScroll, useSession} from '../session'
import {Seating, TravellerSheet} from '../table/Seating'
import {hotel} from '../../lib/hotel'
import {available, levelName, roles} from '../../lib/script'

// Le salon d'attente : réglages, invitations, puis chacun choisit sa place. L'invité arrive directement à sa place.
export function Lobby({stop, go}: {stop: Stop; go: (to: Stop) => void}) {
  const {s, p, send, pending, panels, music, onBack} = useSession()
  const {drawer, setDrawer, setLeaving} = panels
  const [copied, mark] = useState<'' | 'code' | 'lien'>(''),
    [fallback, link] = useState(''),
    [sure, ask] = useState(false)
  const at: Stop = s.host || stop === 'invitation' ? stop : 'place'
  const url = location.origin + '/?table=' + s.room,
    placed = !!s.roster.find(q => q.name === p.name)?.place
  const move = (to: Stop) => {
    go(to)
    setDrawer(false)
    setLeaving(false)
    resetScroll()
  }
  // Seul à table, on sort directement. À plusieurs, un geste malheureux ne doit pas coûter la place.
  const exit = () => {
    if (s.demo || s.total < 2) void send('leave')
    else {
      setLeaving(true)
      resetScroll()
    }
  }
  const back = () => {
    if (s.demo) exit()
    else if (s.host) at === 'place' ? move('invitation') : at === 'invitation' ? move('reglages') : exit()
    else at === 'invitation' ? move('place') : exit()
  }
  onBack(() => {
    if (closeGuide()) return 'fermé'
    if (drawer) {
      setDrawer(false)
      return 'fermé'
    }
    back()
    return !s.demo && s.total > 1 && ((!s.host && stop !== 'invitation') || (s.host && stop === 'reglages')) ? 'question' : 'fermé'
  })
  async function copy(what: 'code' | 'lien', text: string) {
    try {
      await navigator.clipboard.writeText(text)
      link('')
      mark(what)
      setTimeout(() => mark(c => (c === what ? '' : c)), 2500)
    } catch {
      link(text)
    }
  }
  const levelChoice = (action: React.ReactNode) => (
    <Extensions mask={s.mask} busy={pending} change={s.host ? v => send('extensions', String(v)) : undefined}>
      {action}
    </Extensions>
  )
  const wait = waitingFor(s.roster, s.places, p.name)
  // Bêta : l'hôte n'attend pas la table entière, des bots prennent les places vides.
  const missing = s.places - s.total
  const bots = s.host && missing > 0 && (
    <div className="fillBots">
      {sure ? (
        <>
          <p>
            {missing > 1 ? missing + ' bots prennent les places vides.' : 'Un bot prend la place vide.'} La partie commence tout de suite,
            plus personne ne pourra rejoindre.
          </p>
          <button className="go" disabled={pending} onClick={() => send('bots', String(missing))}>
            Lancer la partie
          </button>
          <button className="link" onClick={() => ask(false)}>
            Attendre encore
          </button>
        </>
      ) : (
        <button className="dark" disabled={pending} onClick={() => ask(true)}>
          Compléter avec {missing} bot{missing > 1 ? 's' : ''} et lancer
          <small>Bêta</small>
        </button>
      )}
    </div>
  )

  const menu = (
    <section className="drawer">
      <RoleGuide mask={s.mask} />
      <Install />
      <Guide state={s} />
      <TravellerSheet size={s.places || Math.max(5, s.total)} />
      <MusicBox />
      <VoiceButton />
      <VoiceOptions />
      <Rules mask={s.mask} />
      <button className="link" onClick={exit}>
        Quitter la table
      </button>
    </section>
  )
  const demo = (
    <section>
      <h2>Partie d’essai</h2>
      <p>Les six autres joueurs sont simulés.</p>
      {levelChoice(
        <>
          <label>
            Rôle à tester
            <select value={s.practice} disabled={pending} onChange={e => send('practice', e.target.value)}>
              <option value="-1">Au hasard</option>
              {roles.map(
                (r, i) =>
                  available(s.mask).includes(i) && (
                    <option key={i} value={i}>
                      {r} · {levelName(i)}
                    </option>
                  )
              )}
            </select>
          </label>
          <button className="go" disabled={pending} onClick={() => send('ready', s.layout)}>
            Commencer
          </button>
        </>
      )}
    </section>
  )
  const settings = (
    <>
      <Steps now={at} />
      <section>
        <h2>Réglages de la table</h2>
        <Count value={s.places} min={s.total} busy={pending} change={n => send('capacity', String(n))} />
        {levelChoice(
          <>
            {s.roster.some(q => q.ready) && <small>Un changement annule les confirmations déjà données.</small>}
            <button className="go" disabled={pending} onClick={() => move('invitation')}>
              Continuer
            </button>
          </>
        )}
      </section>
    </>
  )
  const invite = (
    <>
      {s.host && <Steps now={at} />}
      <section className="invite">
        <h2>Invite ta table</h2>
        <p>Chacun scanne avec l’appareil photo, ou entre le code.</p>
        <QR url={url} />
        <button className="roomCode" aria-label={'Copier le code ' + s.room.split('').join(' ')} onClick={() => copy('code', s.room)}>
          <b>{s.room}</b>
          <span>
            {copied === 'code' ? (
              'Copié ✓'
            ) : (
              <>
                <Icon name="copy" />
                Copier
              </>
            )}
          </span>
        </button>
        <button className="link" onClick={() => copy('lien', url)}>
          {copied === 'lien' ? 'Lien copié ✓' : 'Copier le lien d’invitation'}
        </button>
        {fallback && <input readOnly aria-label="À copier à la main" value={fallback} onFocus={e => e.target.select()} />}
        <Arrivals people={s.roster} size={s.places} />
        {s.host && music.on && <small>La musique sort de ce téléphone. Relie-le à l’enceinte et garde l’écran allumé.</small>}
        <button className="go" onClick={() => move('place')}>
          {placed ? 'Revenir à ma place' : 'Choisir ma place'}
        </button>
        {bots}
      </section>
    </>
  )
  const place = (
    <>
      {s.host && <Steps now={at} />}
      <section>
        <h2>Ta place à table</h2>
        <p>Mettez-vous d’accord sur la place 1, puis comptez dans le sens des aiguilles d’une montre.</p>
        <Seating slim name={p.name} people={s.roster} size={s.places} busy={pending} choose={n => send('place', String(n))} />
        <button
          className={p.ready ? 'dark' : 'go'}
          disabled={pending || s.total < 5 || s.total !== s.places || s.roster.some(q => !q.place)}
          onClick={() => send('ready', s.layout)}
        >
          {p.ready ? 'C’est noté ✓ · Annuler' : 'C’est bon pour moi'}
        </button>
        {wait && (
          <p className="waiting" role="status">
            {wait}
          </p>
        )}
        {bots}
        {s.host && s.total >= 5 && s.total < s.places && (
          <button className="dark" disabled={pending} onClick={() => send('capacity', String(s.total))}>
            Jouer à {s.total}
          </button>
        )}
        {!s.host && (
          <button className="link" onClick={() => move('invitation')}>
            Inviter quelqu’un
          </button>
        )}
      </section>
    </>
  )

  return (
    <main className="play lobby">
      <LobbyBar
        title={hotel}
        back={back}
        busy={pending}
        music={<MusicToggle />}
        menu={
          <button
            type="button"
            className="link iconButton"
            aria-expanded={drawer}
            aria-label={drawer ? 'Fermer le menu' : 'Menu'}
            onClick={() => {
              setDrawer(!drawer)
              resetScroll()
            }}
          >
            <Icon name={drawer ? 'close' : 'menu'} />
          </button>
        }
      />
      <LeaveBox />
      <Notices />
      {drawer ? menu : s.demo ? demo : at === 'reglages' ? settings : at === 'invitation' ? invite : place}
    </main>
  )
}
