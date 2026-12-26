'use client'
import {useEffect, useRef, useState} from 'react'
import {useBack} from '../hooks/useBack'
import {useFresh} from '../hooks/useFresh'
import {usePanels} from '../hooks/usePanels'
import {invitation, useTable} from '../hooks/useTable'
import {useVoice} from '../hooks/useVoice'
import {openBook} from '../parts/Gazette'
import type {Stop} from '../parts/LobbyParts'
import {useMusic} from '../parts/Music'
import {Home, type Form} from './Home'
import {Lobby} from './Lobby'
import {LobbyPanel} from './LobbyPanel'
import {Stage} from './Stage'
import {SessionProvider, resetScroll, type Leave, type Panel} from '../session'
import {momentOf} from '../../lib/music'

// Le prénom est retenu sur ce téléphone, d'une partie à l'autre, jusqu'à ce qu'on en tape un autre.
const NAME = 'mystiquePrenom'
function savedName() {
  try {
    return (localStorage.getItem(NAME) || '').slice(0, 12)
  } catch {
    return ''
  }
}
function saveName(name: string) {
  try {
    localStorage.setItem(NAME, name)
  } catch {
    // Navigation privée : tant pis, on le retapera.
  }
}

// Un téléphone : l'accueil, puis le salon d'attente, puis la partie.
export function Player({panel}: {panel?: Panel}) {
  const [form, setForm] = useState<Form>(() => {
    const code = panel ? '' : invitation()
    return {mode: code ? 'join' : '', code, name: panel ? '' : savedName(), mask: 4, places: 7}
  })
  const fill = (part: Partial<Form>) => setForm(f => ({...f, ...part}))
  const [stop, go] = useState<Stop>('reglages')
  // La musique part seule chez qui a ouvert la table, pas chez qui en hérite en cours de route.
  const [opener, opened] = useState('')
  const panels = usePanels(),
    voice = useVoice(!panel)
  const table = useTable(panel, form, {
    arrived: x => {
      if (!panel && !x.demo) {
        saveName(x.me.name)
        fill({name: x.me.name})
      }
      opened(x.host ? x.room : '')
      go(x.host && !x.roster.find(q => q.name === x.me.name)?.place ? 'invitation' : 'place')
    },
    news: t => voice.speak(t),
    moved: panels.reset,
    done(op) {
      panels.closeChoices()
      panels.setRumorStep(-1)
      if (['select', 'pass', 'shot'].includes(op)) {
        panels.setDrawer(false)
        if (!panel) resetScroll()
      }
    },
    home() {
      panels.setLeaving(false)
      panels.closeChoices()
      voice.stop()
      fill({mode: '', code: ''})
    },
    evicted: (code, name) => fill({mode: 'join', code, name})
  })
  const {s, send, error, setError, pending} = table
  // Seul le créateur de la table diffuse la musique.
  const music = useMusic(!panel && s?.host ? momentOf(s.phase, s.news.at(-1)) : null, s && opener === s.room ? opener : '')
  useEffect(() => {
    if (s?.paper) void openBook()
  }, [!!s?.paper])
  // Téléphone posé ou autre appli ouverte : rien de secret ne reste affiché.
  useEffect(() => {
    if (panel) return
    const hide = () => {
      if (document.hidden) {
        voice.hush()
        panels.closeChoices()
        panels.setDrawer(false)
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  useFresh(!panel, !s && !form.mode)
  // Bouton retour du téléphone : fermer ce qui est ouvert, sinon reculer d'un écran, sinon demander.
  const back = useRef<() => Leave>(() => 'fermé')
  if (!s)
    back.current = () => {
      fill({mode: ''})
      setError('')
      return 'fermé'
    }
  useBack(!panel && (!!s || !!form.mode), () => back.current())
  if (!s)
    return (
      <Home form={form} fill={fill} send={send} pending={pending} error={error} setError={setError} resume={table.resume} music={music} />
    )
  return (
    <SessionProvider
      value={{
        s,
        p: s.me,
        panel,
        send,
        pending,
        error,
        setError,
        panels,
        music,
        voice,
        home: table.home,
        pause: table.pause,
        onBack: act => {
          back.current = act
        }
      }}
    >
      {s.phase !== 'Salon' ? <Stage /> : panel ? <LobbyPanel /> : <Lobby stop={stop} go={go} />}
    </SessionProvider>
  )
}
