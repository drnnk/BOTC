import {Action} from './Action'
import {LoneEvil} from './Allies'
import {Clues} from './Clue'
import {HoldCard} from './HoldCard'
import {NightPick} from './NightPick'
import {PrivateChoices} from './PrivateChoices'
import {RumorPick} from './Rumor'
import {SmileyBar} from './Smileys'
import {Targets} from './Targets'
import {Gazette} from '../parts/Gazette'
import {PrivateGuide} from '../parts/Guide'
import {Skull} from '../parts/Icon'
import {Coin, Power, RoleName} from '../parts/RoleGuide'
import {MusicToggle} from '../parts/Sound'
import {cardName} from '../parts/Tarot'
import {useSession} from '../session'
import {useRef} from 'react'
import {isDay} from '../../lib/engine/settings'
import {category, impact, levelName, levels} from '../../lib/script'

// La carte secrète de ce joueur, et la fenêtre où il fait ses choix.
// scene : change à chaque nouvel écran de jeu, la carte se range alors d'elle-même. fresh : c'est le tout premier, l'ascenseur montre le geste.
export function PrivateCard({scene, fresh}: {scene: string; fresh: boolean}) {
  const {s, p, panel, send, pending, panels} = useSession(),
    night = s.phase === 'Nuit'
  // Le smiley qui partira tout seul en refermant la carte.
  const parting = useRef<number | null>(null)
  // Sans pouvoir à utiliser, on désigne un soupçon : même bouton, même panneau, mêmes gestes.
  const canAct = !!(s.choices.length || s.actions.length) || (s.masked && night && !p.rode)
  return (
    <>
      <HoldCard
        key={scene}
        fresh={fresh}
        preview={panel?.show}
        seat={panel?.seat}
        onChoose={
          canAct
            ? () => {
                panels.clear()
                panels.setChoosing(true)
              }
            : undefined
        }
        onRead={() => {
          panels.setReadStep(s.step)
          panels.closeChoices()
        }}
        onClose={() => {
          if (parting.current !== null) void send('smiley', 'auto:' + parting.current)
          parting.current = null
        }}
        corner={<MusicToggle corner />}
        extra={s.masked && <SmileyBar day={isDay(s.phase)} parting={parting} send={list => send('smiley', list.join(','))} />}
      >
        <Coin i={p.role} />
        <span className="arcTitle" data-camp={p.good ? 'bien' : 'mal'}>
          {cardName(p.role)}
        </span>
        <RoleName i={p.role} />
        <b>
          Catégorie {category(p.role)} · camp du {p.good ? 'Bien' : 'Mal'}
        </b>
        {!p.alive && (
          <p className="gone">
            <Skull />
            {p.undead ? 'Le cercle te prend pour un fantôme, mais tu es toujours en jeu.' : 'Tu es un fantôme.'}{' '}
            {p.ghost ? 'Il te reste un vote.' : 'Tu as utilisé ton vote.'}
          </p>
        )}
        <Clues notes={p.notes} people={s.roster.map(q => q.name)} turn={s.turn} phase={s.phase} alive={p.alive} />
        {!p.good && <LoneEvil n={s.roster.length} role={p.role} />}
        <Power i={p.role} privateCard />
        {s.paper && s.phase === 'Réveil' && (
          <Gazette pages={p.pages} busy={pending} right={() => send('page', p.scene)} done={p.paged} more={false} />
        )}
        <PrivateGuide state={s} />
        {p.role === 10 && <p>Le jour, ouvre le menu ☰ → Tir du Briseur de sceaux et confirme ta cible.</p>}
        {night && p.targets.length > 0 && <p>Choix · {p.targets.join(', ')}</p>}
        <div className="cardLevels">
          <span>Joueur : {levelName(p.role)}</span>
          <span>Table : {levels[impact[p.role] - 1]}</span>
        </div>
      </HoldCard>
      {panels.choosing && canAct && (
        <PrivateChoices close={panels.closeChoices}>
          {night && s.masked ? (
            <NightPick key={p.scene + (s.actions[0]?.id || '')} s={s} send={send} pending={pending} />
          ) : (
            <>
              {s.actions.map(q => (
                <Action key={s.step + q.id + (q.id === 'guess' ? s.news.length : 0)} q={q} s={s} send={send} pending={pending} />
              ))}
              {s.choices.length > 0 && <Targets op="select" valid={i => s.choices.includes(i)} />}
            </>
          )}
        </PrivateChoices>
      )}
      <RumorPick />
    </>
  )
}
