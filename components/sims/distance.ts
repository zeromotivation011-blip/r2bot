import { C, H, W, box, dot, seg, type SimDef } from './types'

// A robot drives at a wall and listens for its own echo ten times a second.
// Sound travels at 343 m/s in air at about 20 C.
const BRAKE = 60 // cm/s2
interface S { d: number; vel: number; seen: number; ping: number; braking: boolean; done: boolean; hit: boolean }
export const distance: SimDef<S> = {
  goal: 'Your challenge: stop less than 15 cm from the wall, without touching it.',
  aria: 'A robot driving towards a wall and sending out sound waves',
  sliders: [
    { key: 'speed', label: 'Speed', min: 20, max: 120, by: 10, first: 90 },
    { key: 'stop', label: 'Start braking when the wall is this close', min: 5, max: 150, by: 1, first: 40 },
  ],
  resets: ['speed', 'stop'],
  init: (v) => ({ d: 300, vel: v.speed, seen: 300, ping: 0, braking: false, done: false, hit: false }),
  step: (s, v, dt) => {
    if (s.done) return
    s.ping += dt
    if (s.ping >= 0.1) { s.ping -= 0.1; s.seen = s.d }
    if (s.seen <= v.stop) s.braking = true
    if (s.braking) s.vel = Math.max(0, s.vel - BRAKE * dt)
    s.d -= s.vel * dt
    if (s.d <= 0) { s.d = 0; s.hit = true; s.done = true } else if (s.vel === 0) s.done = true
  },
  say: (s) => {
    if (s.hit) return ['Crash! It braked too late for that speed. A faster robot needs more room.', 'bad']
    if (s.done) return s.d < 15 ? ['Perfect stop! Close to the wall, and safe.', 'good'] : ['Safe, but too far away. Let it brake a little later.', 'plain']
    return s.braking ? ['Braking. It cannot stop at once.', 'plain'] : ['It sends a sound and times the echo. A quick echo means the wall is near.', 'plain']
  },
  stats: (s) => [['Distance to the wall', `${Math.round(s.d)} cm`], ['Echo comes back in', `${((s.seen * 2) / 34.3).toFixed(1)} ms`]],
  restart: 'Drive again',
  hint: { label: 'Show me a safe stop', values: { speed: 90, stop: 78 } },
  draw: (c, s) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    const wall = 590, x = wall - 8 - s.d * 1.55
    seg(c, 0, 240, W, 240, C.line, 4); box(c, wall, 60, 30, 180, 4, C.orange)
    if (!s.done) {
      const f = s.ping / 0.1, path = s.d * 1.55 * 2 * f, out = path <= s.d * 1.55
      const px = out ? x + path : x + s.d * 1.55 * 2 - path
      c.strokeStyle = out ? C.cyan : C.yellow; c.lineWidth = 3
      for (let i = 0; i < 3; i++) { c.beginPath(); const q = out ? 0 : Math.PI; c.arc(px - (out ? 1 : -1) * (20 + i * 9), 195, 26, q - 0.7, q + 0.7); c.stroke() }
    }
    box(c, x - 80, 180, 74, 42, 10, s.hit ? C.red : C.cyan); dot(c, x - 64, 226, 14, C.soft); dot(c, x - 22, 226, 14, C.soft)
    dot(c, x - 8, 192, 6, C.white); dot(c, x - 8, 207, 6, C.white)
    if (s.braking && !s.done) box(c, x - 88, 190, 8, 16, 2, C.red)
  },
}
