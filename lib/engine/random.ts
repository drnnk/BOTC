// Tirages au sort. Tout le hasard du jeu passe par ici.
export const rand = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n

export const pick = <T>(a: T[]) => a[rand(a.length)]

export const shuffle = <T>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export const ids = (n: number) => Array.from({length: n}, (_, i) => i)
