import {useEffect, useRef, useState} from 'react'
import {PrivateCard} from '../card/PrivateCard'
import {SmileySky} from '../card/Smileys'
import {useLit} from '../hooks/useLit'
import {Curtain, useCurtain} from '../parts/Curtain'
import {useCall} from '../parts/Gather'
import {Gazette} from '../parts/Gazette'
import {Guide} from '../parts/Guide'
import {Icon, Skull} from '../parts/Icon'
import {LeaveBox, Notices} from '../parts/Notices'
import {MusicToggle} from '../parts/Sound'
import {Defense, Discussion, Nominations, Vote} from './Day'
import {End} from './End'
import {Menu} from './Menu'
import {Dawn, Night} from './Night'
import {closeGuide, useSession} from '../session'
import {Salon} from '../table/Dial'
import {MiniTable} from '../table/MiniTable'
import {VoteMap} from '../table/VoteMap'

const screens: Record<string, () => React.ReactNode> = {
  Nuit: Night,
  Réveil: Dawn,
  Discussion: Discussion,
  Nominations: Nominations,
  Défense: Defense,
  Vote: Vote,
  Épilogue: End
}

// La partie : la barre du haut avec la table, l'écran du moment, et la carte dans son ascenseur en bas.
export function Stage() {
  const {s, p, panel, send, pending, panels, home, onBack} = useSession()
  const {drawer, tableStep, setTableStep} = panels
  const night = s.phase === 'Nuit',
    dawn = s.phase === 'Réveil',
    end = s.phase === 'Épilogue',
    vote = s.phase === 'Vote'
  const scene = night ? p.scene : String(s.step)
  // Le tout premier écran où il faut lire sa carte : l'ascenseur y montre le geste. Ensuite, plus jamais de la partie.
  const [opening] = useState(scene)
  const fresh = (night || dawn) && s.turn === 1 && (panel ? panel.first : opening === scene)
  // Au réveil, chacun ouvre sa carte, indice ou pas : le bouton s'allume ensuite pour tous en même temps.
  useEffect(() => {
    if (s.masked && !s.demo && dawn && panels.readStep === s.step && !p.armed) void send('armed', p.scene)
  }, [s, panels.readStep])
  useLit(!panel && !end)
  const toast = useCall({
    on: s.phase === 'Discussion',
    ready: s.readyCount,
    mine: p.pass,
    calling: s.call >= 0,
    open: s.phase === 'Nominations' && !s.votes.some(q => q.day === s.turn),
    sound: !panel || panel.seat === 0
  })
  const curtain = useCurtain(s)
  // Un vote vient de se terminer : la table s'ouvre avec les flèches, et reste là jusqu'à ce qu'on la touche.
  const ballots = s.votes.length,
    counted = useRef(ballots)
  const [tally, showTally] = useState(() => !!panel && s.phase === 'Nominations' && / : \d+ voix/.test(s.news.at(-2) || ''))
  useEffect(() => {
    if (ballots > counted.current) showTally(true)
    counted.current = ballots
  }, [ballots])
  const table = tableStep === s.step
  onBack(() => {
    if (panels.choosing) panels.closeChoices()
    else if (tally) showTally(false)
    else if (panels.rumorStep === s.step) {
      panels.setRumorStep(-1)
      panels.clear()
    } else if (closeGuide()) return 'fermé'
    else if (document.querySelector('.cardSheet')) document.querySelector<HTMLElement>('.cardSheet .sheetTools .dark')?.click()
    else if (table) setTableStep(-1)
    else if (drawer) panels.setDrawer(false)
    else if (end) home()
    else if (panels.intent === 'nom') panels.clear()
    else {
      panels.setLeaving(true)
      return 'question'
    }
    return 'fermé'
  })
  const title = s.phase === 'Discussion' ? 'Jour ' + s.turn : dawn || night ? s.phase + ' ' + s.turn : s.phase
  const accused = vote || s.phase === 'Défense' ? s.nom : '',
    Screen = screens[s.phase]
  return (
    <main className={'stage ' + (night || end ? 'moon' : dawn ? 'sun dawn' : 'sun') + (!p.alive && !end ? ' departed' : '')} key={scene}>
      <Notices />
      <LeaveBox />
      <div className="topbar">
        <div className="stagebar">
          <div className="stageTitle">
            <strong>{title}</strong>
            <small>
              {s.demo ? 'Démo · ' : ''}
              {s.roster.filter(q => q.alive).length} / {s.roster.length} en vie
            </small>
          </div>
          <MiniTable
            people={s.roster}
            name={p.name}
            nom={accused}
            vote={vote}
            day={!night}
            open={table}
            toggle={() => setTableStep(table ? -1 : s.step)}
          />
          <div className="stageTools">
            <MusicToggle />
            <button
              aria-expanded={drawer}
              className="link iconButton"
              aria-label={drawer ? 'Fermer le menu' : 'Menu'}
              onClick={() => {
                panels.setDrawer(!drawer)
                panels.closeChoices()
              }}
            >
              <Icon name={drawer ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
        <Salon
          people={s.roster}
          name={p.name}
          title={title}
          nom={accused}
          vote={vote}
          day={!night}
          open={table}
          close={() => setTableStep(-1)}
        />
      </div>
      {drawer ? (
        <Menu />
      ) : (
        <div className="phaseContent">
          <h2 className="screenTitle">{title}</h2>
          {!p.alive && !end && (
            <div className="ghostBanner" role="status">
              <Skull />
              <div>
                <strong>Tu es un fantôme</strong>
                <p>
                  La séance de spiritisme te permet encore de parler, et de gagner avec ton équipe.{' '}
                  {p.ghost ? 'Tu peux aussi voter, une seule fois jusqu’à la fin.' : 'Tu as déjà utilisé ton unique vote de fantôme.'}
                </p>
              </div>
            </div>
          )}
          <Guide state={s} pc={!!panel} />
          <Screen />
          {s.paper && !night && !dawn && !end && (
            <details className="pastime">
              <summary>Lire la gazette de l’hôtel</summary>
              <Gazette pages={p.pages} busy={pending} right={() => send('page', p.scene)} />
            </details>
          )}
        </div>
      )}
      <Curtain {...curtain} />
      {toast && !curtain.sign && (
        <div className="callToast" role="status">
          {toast}
        </div>
      )}
      {tally && ballots > 0 && (
        <button type="button" className="tally" onClick={() => showTally(false)}>
          <VoteMap votes={s.votes.slice(-1)} roster={s.roster} />
          <span className="tallyHint">Touche la table pour continuer</span>
        </button>
      )}
      {!end && (
        <div className="cardDock">
          <PrivateCard scene={scene} fresh={fresh} />
        </div>
      )}
      <SmileySky list={s.smileys} />
    </main>
  )
}
