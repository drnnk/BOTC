// Les lois physiques de l’ascenseur : position du doigt, élan, chute, rebonds. Aucun affichage ici, tout est testé.
export function drawerPosition(start: number, delta: number, travel: number) {
  return Math.max(0, Math.min(1, start + delta / Math.max(1, travel)))
}

// Speed of the finger at release, in px per ms, upwards positive.
const flick = 0.25

export function flickSpeed(samples: {t: number; y: number}[], now: number) {
  const recent = samples.filter(p => now - p.t <= 100)
  // Under 16 px it is a touch or a trembling finger, not a flick.
  if (recent.length > 1) {
    const first = recent[0],
      last = recent[recent.length - 1],
      moved = first.y - last.y
    const speed = moved / Math.max(8, now - first.t)
    if (Math.abs(moved) >= 16 && Math.abs(speed) >= flick) return speed
  }
  // A soft swipe slows down before the finger leaves. Short and clear, it still counts.
  const first = samples[0],
    last = samples[samples.length - 1]
  if (!first || now - first.t > 300) return 0
  const moved = first.y - last.y
  return Math.abs(moved) < 30 ? 0 : Math.sign(moved) * Math.max(flick, Math.abs(moved) / Math.max(8, now - first.t))
}

// The last flick decides alone, however short and wherever the drawer is. Without momentum, a third of the way is enough, both ways.
export const isFlick = (speed: number) => Math.abs(speed) >= flick

export function drawerOpens(position: number, start = 0, speed = 0) {
  if (isFlick(speed)) return speed > 0
  return start < 0.5 ? position > 1 / 3 : position > 2 / 3
}

// Each phone gets its own pace, start and hop, so that the table never moves as one block.
export function drawerMotion(seat: number) {
  const i = seat % 5
  return {pace: [1, 1.07, 0.95, 1.04, 0.98][i], delay: [0, 95, 45, 180, 130][i], bounce: [46, 54, 42, 50, 48][i]}
}

type Step = [y: number, ms: number, easing?: string, opacity?: number]

// Each step says where to go, in how long, and how. Positions in px below the open position.
function timeline(from: number, steps: Step[]) {
  const duration = steps.reduce((t, s) => t + s[1], 0)
  let elapsed = 0,
    y = from,
    opacity = 1
  const frames: Keyframe[] = []
  for (const [to, ms, easing = 'linear', fade = 1] of steps) {
    frames.push({transform: 'translateY(' + y.toFixed(1) + 'px)', opacity, offset: elapsed / duration, easing})
    elapsed += ms
    y = to
    opacity = fade
  }
  frames.push({transform: 'translateY(' + y.toFixed(1) + 'px)', opacity, offset: 1})
  return {frames, duration}
}

// The drawer is a hotel lift. Its dial follows the exact motion of the cabin, bounces included.
export const liftAngle = (progress: number) => -78 + 156 * Math.max(0, Math.min(1, progress))

export const needleFrames = (frames: Keyframe[], travel: number) =>
  frames.map(({offset, easing, transform}) => ({
    offset,
    easing,
    transform: 'rotate(' + liftAngle(1 - Number(String(transform).match(/-?[\d.]+/)![0]) / Math.max(1, travel)).toFixed(2) + 'deg)'
  }))

// These two curves are exact parabolas: constant gravity, straight along the fall.
const falling = 'cubic-bezier(.3333,0,.6667,.3333)',
  rising = 'cubic-bezier(.3333,.6667,.6667,1)'

const gravity = 0.0063 // px per ms²

export const hops = [1, 0.5, 0.17]

export function drawerFall(from: number, to: number, bounce: number, pace = 1, speed = 0) {
  const time = (px: number) => pace * Math.sqrt((2 * Math.max(0, px)) / gravity)
  const high = bounce * Math.max(0.6, Math.min(1, (to - from) / 300))
  // Thrown down, the drawer keeps the speed of the finger: same gravity, still an exact parabola.
  const drop = Math.max(0, to - from),
    v = Math.min(Math.max(0, speed), 4)
  const ms = v ? (Math.sqrt(v * v + 2 * gravity * drop) - v) / gravity : time(drop)
  const push = v && drop ? (v * ms) / drop : 0
  return timeline(from, [
    [to, Math.max(1, ms), push ? `cubic-bezier(.3333,${(push / 3).toFixed(4)},.6667,${((1 + push) / 3).toFixed(4)})` : falling],
    ...hops.flatMap((k): Step[] => [
      [to - high * k, time(high * k), rising],
      [to, time(high * k), falling]
    ]),
    [to, 90, 'linear', 0]
  ])
}

// Opening: a heavy push up to the latch, then a dry click. No bounce.
export function drawerRise(from: number, pace = 1, speed = 0) {
  const latch = Math.min(from, 14),
    travel = from - latch
  return timeline(from, [
    // Flicked up, it leaves at the speed of the finger instead of starting from rest.
    speed > 0
      ? [latch, Math.max(1, Math.max(200, Math.min(420, (1.6 * travel) / speed))), 'cubic-bezier(.25,.4,.4,.96)']
      : [
          latch,
          Math.max(1, pace * Math.min(520, 140 + travel * 0.75)),
          travel > 400 ? 'cubic-bezier(.5,.05,.4,.96)' : 'cubic-bezier(.25,.4,.4,.96)'
        ],
    [0, 55, 'cubic-bezier(.7,0,1,.7)'],
    [3.5, 35, 'ease-out'],
    [0, 60, 'ease-in-out']
  ])
}
