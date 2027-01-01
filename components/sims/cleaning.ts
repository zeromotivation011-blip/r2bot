import { C, H, W, dot, seeded, type SimDef } from './types'

// Two ways to clean a room: bounce about, or drive planned rows.
const G = 20, NX = W / G, NY = H / G
const wall = (x: number, y: number) => x < 0 || y < 0 || x >= NX || y >= NY || (x >= 8 && x < 14 && y >= 4 && y < 8) || (x >= 21 && x < 25 && y >= 9 && y < 14)
const FREE = Array.from({ length: NX * NY }, (_, i) => i).filter((i) => !wall(i % NX, Math.floor(i / NX))).length
interface S { x: number; y: number; a: number; clean: Uint8Array; n: number; t: number; path: number[]; rnd: () => number }
/** Shortest way through free squares, so the planned robot never drives through furniture. */
function route(from: number, to: number): number[] {
  const prev = new Int16Array(NX * NY).fill(-1); prev[from] = from
  const q = [from]
  for (let k = 0; k < q.length && prev[to] < 0; k++) {
    const i = q[k], x = i % NX, y = Math.floor(i / NX)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * NX + x + dx; if (!wall(x + dx, y + dy) && prev[j] < 0) { prev[j] = i; q.push(j) } }
  }
  const out: number[] = []
  for (let i = to; i !== from; i = prev[i]) out.unshift(i)
  return out
}
function rows(): number[] {
  const out: number[] = []; let at = 0
  for (let y = 0; y < NY; y++) for (let k = 0; k < NX; k++) {
    const x = y % 2 ? NX - 1 - k : k, i = y * NX + x
    if (!wall(x, y) && i !== at) { out.push(...route(at, i)); at = i }
  }
  return out
}
export const cleaning: SimDef<S> = {
  goal: 'Your challenge: find out which plan cleans the whole room first.',
  aria: 'A robot vacuum cleaning a room with two pieces of furniture, seen from above',
  choices: [{ key: 'plan', label: 'How it drives', options: ['Bounce about', 'Neat rows'], first: 0 }],
  sliders: [{ key: 'speed', label: 'Speed up time', min: 1, max: 12, by: 1, first: 4 }],
  resets: ['plan'],
  init: (v) => ({ x: 10, y: 10, a: 0.6, clean: new Uint8Array(NX * NY), n: 0, t: 0, path: v.plan ? rows() : [], rnd: seeded(11) }),
  step: (s, v, dt0) => {
    for (let k = 0; k < v.speed; k++) {
      if (s.n >= FREE) return
      const dt = dt0, go = 120 * dt
      if (v.plan) {
        const to = s.path[0]
        if (to !== undefined) {
          const dx = (to % NX) * G + 10 - s.x, dy = Math.floor(to / NX) * G + 10 - s.y, d = Math.hypot(dx, dy)
          if (d <= go) { s.x += dx; s.y += dy; s.path.shift() } else { s.x += (dx / d) * go; s.y += (dy / d) * go }
        }
      } else {
        const nx = s.x + Math.cos(s.a) * go, ny = s.y + Math.sin(s.a) * go
        if (nx < 6 || ny < 6 || nx > W - 6 || ny > H - 6 || wall(Math.floor(nx / G), Math.floor(ny / G))) s.a = s.rnd() * Math.PI * 2
        else { s.x = nx; s.y = ny }
      }
      s.t += dt
      const i = Math.floor(s.y / G) * NX + Math.floor(s.x / G)
      if (!s.clean[i]) { s.clean[i] = 1; s.n++ }
    }
  },
  say: (s, v) => {
    if (s.n >= FREE) return v.plan ? ['The whole room is clean. It never wasted a trip, because it knew where it had been.', 'good'] : ['Clean at last. Compare the time with neat rows.', 'good']
    return v.plan ? ['Row by row. This needs a map, and a robot that knows where it is.', 'plain'] : ['It turns a random way each time it bumps. Simple and cheap, but watch how long the last spots take.', 'plain']
  },
  stats: (s) => [['Floor cleaned', `${Math.floor((s.n / FREE) * 100)}%`], ['Time', `${Math.round(s.t)} s`]],
  restart: 'Make the floor dirty again',
  draw: (c, s, v) => {
    c.fillStyle = '#4a4030'; c.fillRect(0, 0, W, H)
    for (let i = 0; i < NX * NY; i++) {
      const x = i % NX, y = Math.floor(i / NX)
      if (wall(x, y)) { c.fillStyle = C.orange; c.fillRect(x * G, y * G, G, G) } else if (s.clean[i]) { c.fillStyle = '#16324a'; c.fillRect(x * G, y * G, G, G) }
    }
    dot(c, s.x, s.y, 14, C.white); dot(c, s.x, s.y, 9, v.plan ? C.cyan : C.soft)
  },
}
