// Physics for the line-follower simulator. Kept apart from the canvas so it
// can be run and checked without a browser (scripts/check-line-follower.ts).
export const W = 800
export const H = 450
export const LINE = 13
const BAR = 26 // half the width of the sensor bar
const AHEAD = 28 // sensor bar sits this far in front of the wheels
const LAG = 0.09 // seconds the motors take to respond

export type Pt = { x: number; y: number }
export type Settings = { speed: number; steer: number; brake: number }
export type Status = 'run' | 'lost'
export type Bot = {
  x: number; y: number; a: number; turn: number; err: number; idx: number
  done: number; time: number; off: number; status: Status; wobble: number
}

const CORNERS: [number, number][] = [
  [140, 90], [330, 70], [430, 160], [540, 80], [690, 95], [715, 230], [610, 285],
  [680, 375], [480, 385], [395, 290], [270, 375], [110, 365], [85, 220],
]

/** Smooth closed loop through the corners (Catmull-Rom), evenly readable by index. */
export const TRACK: Pt[] = (() => {
  const out: Pt[] = []
  const n = CORNERS.length
  const at = (i: number) => CORNERS[(i + n) % n]
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < 50; k++) {
      const t = k / 50
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) })
    }
  }
  return out
})()
const N = TRACK.length

export function start(): Bot {
  const p = TRACK[0]
  const q = TRACK[4]
  return { x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x), turn: 0, err: 0, idx: 0, done: 0, time: 0, off: 0, status: 'run', wobble: 0 }
}

/** Centre of the sensor bar. */
export function sensor(b: Bot): Pt {
  return { x: b.x + Math.cos(b.a) * AHEAD, y: b.y + Math.sin(b.a) * AHEAD }
}

export function step(b: Bot, s: Settings, dt: number): void {
  if (b.status === 'lost') return
  const c = sensor(b)
  // Look for the nearest bit of line close to where we last were, so the robot
  // cannot jump to a different part of the loop.
  let best = Infinity
  let bi = b.idx
  for (let k = -12; k <= 40; k++) {
    const i = (b.idx + k + N) % N
    const d = (TRACK[i].x - c.x) ** 2 + (TRACK[i].y - c.y) ** 2
    if (d < best) { best = d; bi = i }
  }
  const moved = ((bi - b.idx + N + N / 2) % N) - N / 2
  b.idx = bi
  b.done += moved
  // Signed distance across the bar: positive means the line is to the right.
  const dx = TRACK[bi].x - c.x
  const dy = TRACK[bi].y - c.y
  const side = -Math.sin(b.a) * dx + Math.cos(b.a) * dy
  const seen = best < (BAR + LINE) ** 2
  // Off the bar: the robot only remembers which side it last saw the line on.
  const err = seen ? Math.max(-1, Math.min(1, side / BAR)) : Math.sign(b.err || side)
  const rate = seen ? (err - b.err) / dt : 0
  const want = Math.max(-9, Math.min(9, s.steer * err + s.brake * rate))
  b.turn += ((want - b.turn) * dt) / LAG
  b.wobble += (Math.abs(rate) - b.wobble) * dt * 1.5
  b.err = err
  b.a += b.turn * dt
  b.x += Math.cos(b.a) * s.speed * dt
  b.y += Math.sin(b.a) * s.speed * dt
  b.time += dt
  b.off = seen ? 0 : b.off + dt
  if (b.off > 0.7) b.status = 'lost'
}

export const lapDone = (b: Bot) => b.done >= N
