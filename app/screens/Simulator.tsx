'use client'
// Test PC : tous les téléphones de la table sur un seul écran, sans serveur.
import {useEffect, useRef, useState} from 'react'
import {Extensions} from '../parts/Extensions'
import {Dead} from '../parts/Icon'
import {MusicPanel, useMusic} from '../parts/Music'
import {Player} from './Player'
import {localMove, localViews, run, testTable} from '../../lib/game'
import {momentOf} from '../../lib/music'

// Le test survit à un rechargement de la page : sans ça, les rôles sont redistribués sans prévenir.
const testKey = 'mystiqueTest'

const shape = (t: ReturnType<typeof testTable>) => Object.keys(t).join() + Object.keys(t.players[0]).join()

function savedTest() {
  try {
    const s = JSON.parse(sessionStorage.getItem(testKey) || '')
    if (s.query === location.search && s.table.lab && shape(s.table) === shape(testTable(5, 0)))
      return s.table as ReturnType<typeof testTable>
  } catch {}
}

export function Simulator() {
  const [saved] = useState(savedTest)
  const url = new URLSearchParams(location.search)
  const [size, resize] = useState(() => saved?.players.length ?? Math.max(5, Math.min(15, Math.trunc(Number(url.get('test')) || 5))))
  const [mask, configure] = useState(() => saved?.mask ?? Number(url.get('mask') ?? 4))
  const [table, update] = useState(() => saved ?? testTable(size, mask, url.has('places')))
  useEffect(() => {
    try {
      sessionStorage.setItem(testKey, JSON.stringify({query: location.search, table}))
    } catch {}
  }, [table])
  const [round, reset] = useState(0)
  const [config, settings] = useState(false)
  const [player, showPlayer] = useState(false)
  const music = useMusic(momentOf(table.phase, table.news.at(-1)))
  const [revealedStep, showRoles] = useState(-1)
  const views = localViews(table),
    first = views[0]
  const opening = useRef(-1)
  if (first.phase === 'Salon') opening.current = -1
  else if (opening.current < 0) opening.current = first.step
  const show = revealedStep === first.step
  useEffect(() => {
    const hide = () => showRoles(-1)
    window.addEventListener('blur', hide)
    window.addEventListener('keydown', escape)
    function escape(e: KeyboardEvent) {
      if (e.code === 'Escape') hide()
    }
    return () => {
      window.removeEventListener('blur', hide)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  const move = (i: number, op: string, value = '') => {
    const copy = structuredClone(table)
    const message = localMove(copy, i, op, value, first.step)
    update(copy)
    return message
  }
  function start(place = false) {
    showRoles(-1)
    opening.current = -1
    update(testTable(size, mask, place))
    reset(r => r + 1)
    settings(false)
    history.replaceState(null, '', '?test=' + size + '&mask=' + mask + (place ? '&places=1' : ''))
  }
  const ready = ['Salon', 'Réveil', 'Discussion', 'Défense', 'Nominations'].includes(table.phase)
  function everyone() {
    const copy = structuredClone(table)
    if (copy.phase === 'Salon') {
      for (const player of [...copy.players]) if (!player.ready) run(copy, player.key, 'ready', first.layout, first.step)
    } else
      for (const [i, p] of copy.players.entries()) if (!p.pass && copy.step === first.step) localMove(copy, i, 'pass', 'yes', first.step)
    update(copy)
  }
  return (
    <div className="lab">
      <div className="labbar">
        <a
          href="/"
          onClick={() => {
            try {
              sessionStorage.removeItem(testKey)
            } catch {}
          }}
        >
          ‹ Accueil
        </a>
        <strong>Test PC · {views.length} joueurs</strong>
        <button
          className="dark"
          onClick={() => {
            resize(views.length)
            configure(table.mask)
            settings(!config)
          }}
        >
          {config ? '‹ Retour' : 'Nouvelle partie'}
        </button>
        <button
          className="dark"
          aria-pressed={show}
          disabled={config || table.phase === 'Salon' || table.phase === 'Épilogue'}
          onClick={() => showRoles(show ? -1 : first.step)}
        >
          {show ? 'Masquer les rôles' : 'Afficher les rôles'}
        </button>
        <button className="dark" aria-expanded={player} onClick={() => showPlayer(!player)}>
          ♪ Musique
        </button>
        {ready && (
          <button
            disabled={
              (table.phase === 'Salon' && table.players.some(p => !p.place)) || views.some(v => v.actions.some(q => q.id === 'last'))
            }
            onClick={everyone}
          >
            {table.phase === 'Nominations' ? 'Tous passent' : 'Tout le monde confirme'}
          </button>
        )}
        {table.phase === 'Vote' && <button onClick={() => move(0, 'countAll')}>Compter les voix</button>}
      </div>
      {player && (
        <div className="labMusic">
          <MusicPanel music={music} wide />
        </div>
      )}
      {config ? (
        <section className="labConfig">
          <button type="button" className="link backLink" onClick={() => settings(false)}>
            ‹ Retour à la partie
          </button>
          <h2>Nouvelle partie</h2>
          <label>
            Joueurs
            <select value={size} onChange={ev => resize(Number(ev.target.value))}>
              {Array.from({length: 11}, (_, i) => (
                <option key={i}>{i + 5}</option>
              ))}
            </select>
          </label>
          <Extensions mask={mask} change={configure} busy={false} />
          <button onClick={() => start(true)}>Choisir les places</button>
          <button className="dark" onClick={() => start()}>
            Remplacer la partie et distribuer
          </button>
        </section>
      ) : (
        <>
          <div className="labHelp">
            {table.phase === 'Vote'
              ? 'Chaque joueur lève la main ou s’abstient. La dernière réponse clôt le vote. « Compter les voix » le clôt tout de suite.'
              : 'Sans bots · Chaque téléphone défile séparément. « Nouvelle partie » redistribue les rôles.'}
          </div>
          <div className="boards" key={round + ':' + first.step}>
            {views.map((v, i) => {
              const active = v.phase === 'Nuit' ? !v.me.rode : show && v.actions.some(q => q.id === 'last')
              return (
                <div className={'board' + (active ? ' active' : '')} key={i}>
                  <div className="phoneShell">
                    <div className="phoneGlass">
                      <div className="phoneNotch" aria-hidden="true">
                        <i />
                      </div>
                      <div className="seatTitle">
                        <strong>
                          {table.phase === 'Salon' ? v.roster[i].place || '—' : i + 1} · {v.me.name}
                          {!v.me.alive && <Dead />}
                        </strong>
                        <span>
                          {active
                            ? 'À toi'
                            : v.phase === 'Vote'
                              ? v.me.hand
                                ? '✓ Pour'
                                : v.me.pass
                                  ? '✓ Abstention'
                                  : '—'
                              : v.phase !== 'Nuit' && v.me.pass
                                ? '✓ OK'
                                : ''}
                        </span>
                      </div>
                      <div className="screen">
                        <Player
                          panel={{first: opening.current === v.step, seat: i, show, view: v, move: (op, value) => move(i, op, value)}}
                        />
                      </div>
                      <div className="phoneHome" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
