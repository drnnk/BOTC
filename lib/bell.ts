// La sonnette de la réception. Elle rappelle ceux qui sont partis parler dans un coin : un son court et une vibration.
let room: AudioContext | undefined
export function bell(times = 1) {
  try {
    room ??= new AudioContext()
    void room.resume()
    for (let k = 0; k < times; k++) {
      const t = room.currentTime + 0.02 + k * 0.42
      for (const [ratio, loud, long] of [
        [1, 0.16, 1.4],
        [2.76, 0.07, 0.8],
        [5.4, 0.03, 0.4]
      ]) {
        const o = room.createOscillator(),
          v = room.createGain()
        o.frequency.value = 1318 * ratio
        v.gain.setValueAtTime(0, t)
        v.gain.linearRampToValueAtTime(loud, t + 0.004)
        v.gain.exponentialRampToValueAtTime(0.0001, t + long)
        o.connect(v).connect(room.destination)
        o.start(t)
        o.stop(t + long)
      }
    }
  } catch {}
  try {
    navigator.vibrate?.(Array.from({length: times * 2 - 1}, (_, i) => (i % 2 ? 120 : 180)))
  } catch {}
}
