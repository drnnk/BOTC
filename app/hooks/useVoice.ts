import {useEffect, useRef, useState} from 'react'
import {duckMusic} from '../parts/Music'
const score = (v: SpeechSynthesisVoice) =>
  (/^fr[-_]FR/i.test(v.lang) ? 3 : 0) + (/natural|neural|premium|enhanced|multilingual/i.test(v.name) ? 6 : /google/i.test(v.name) ? 4 : 0)
// Le narrateur : la meilleure voix française du téléphone. Il ne parle que si on l'a demandé, et la musique baisse pendant ce temps.
export function useVoice(allowed: boolean) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]),
    [speaker, setSpeaker] = useState(''),
    [rate, setRate] = useState(0.96),
    [on, turn] = useState(false)
  const talk = useRef(false)
  useEffect(() => {
    if (!allowed || !window.speechSynthesis) return
    const synth = window.speechSynthesis
    const refresh = () =>
      setVoices(
        synth
          .getVoices()
          .filter(v => /^fr($|[-_])/i.test(v.lang))
          .sort((a, b) => score(b) - score(a))
      )
    refresh()
    synth.addEventListener('voiceschanged', refresh)
    setSpeaker(localStorage.getItem('hotelVoice') || '')
    const saved = Number(localStorage.getItem('hotelRate'))
    if (saved >= 0.75 && saved <= 1.25) setRate(saved)
    return () => {
      synth.removeEventListener('voiceschanged', refresh)
      synth.cancel()
    }
  }, [allowed])
  const narrator = voices.find(v => v.voiceURI === speaker) || voices[0]
  const hush = () => window.speechSynthesis?.cancel()
  function speak(t: string, preview = false) {
    if (!t || document.hidden || (!preview && !talk.current) || !narrator) return
    const u = new SpeechSynthesisUtterance(t.replace(/Phase jour\. Jour/gi, 'Jour').replace(/ · /g, ', '))
    u.voice = narrator
    u.lang = narrator.lang
    u.rate = rate
    u.onstart = () => duckMusic(true)
    u.onend = u.onerror = () => duckMusic(false)
    hush()
    window.speechSynthesis.speak(u)
  }
  return {
    voices,
    narrator,
    rate,
    on,
    speak,
    hush,
    toggle(greeting: string) {
      talk.current = !on
      turn(!on)
      if (!on) speak(greeting)
      else hush()
    },
    stop() {
      talk.current = false
      turn(false)
      hush()
    },
    setSpeaker(uri: string) {
      hush()
      setSpeaker(uri)
      localStorage.setItem('hotelVoice', uri)
    },
    setRate(r: number) {
      setRate(r)
      localStorage.setItem('hotelRate', String(r))
    }
  }
}
