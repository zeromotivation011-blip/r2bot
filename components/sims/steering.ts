import { C, H, W, box, dot, seg, seeded, type SimDef } from './types'

// Two wheels, two speeds. This is the whole of differential drive.
interface S { x: number; y: number; a: number; star: [number, number]; got: number; trail: [number, number][]; rnd: () => number }
const WIDTH = 44
export const steering: SimDef<S> = {
  goal: 'Your challenge: collect three stars using only the two wheel speeds.',
  aria: 'A round robot with two wheels, seen from above, and a star to reach',
  sliders: [
    { key: 'left', label: 'Left wheel (middle is stop)', min: -100, max: 100, by: 10, first: 0 },
    { key: 'right', label: 'Right wheel (middle is stop)', min: -100, max: 100, by: 10, first: 0 },
  ],
  init: () => ({ x: 120, y: 160, a: 0, star: [420, 160], got: 0, trail: [], rnd: seeded(5) }),
  step: (s, v, dt) => {
    const go = (v.left + v.right) / 2
    s.a += ((v.left - v.right) / WIDTH) * dt
    s.x = Math.min(W - 26, Math.max(26, s.x + Math.cos(s.a) * go * dt))
    s.y = Math.min(H - 26, Math.max(26, s.y + Math.sin(s.a) * go * dt))
    const l = s.trail[s.trail.length - 1]
    if (!l || Math.hypot(l[0] - s.x, l[1] - s.y) > 6) { s.trail.push([s.x, s.y]); if (s.trail.length > 160) s.trail.shift() }
    if (Math.hypot(s.star[0] - s.x, s.star[1] - s.y) < 36) { s.got++; do s.star = [60 + s.rnd() * (W - 120), 50 + s.rnd() * (H - 100)]; while (Math.hypot(s.star[0] - s.x, s.star[1] - s.y) < 200) }
  },
  say: (s, v) => {
    if (s.got >= 3) return ['Three stars! You can now drive most wheeled robots.', 'good']
    const { left: l, right: r } = v
    if (l === 0 && r === 0) return ['Both wheels are stopped. Push both sliders the same way to go straight.', 'plain']
    if (l === r) return l > 0 ? ['Same speed on both sides, so it goes straight.', 'plain'] : ['Both wheels turn backwards, so it reverses.', 'plain']
    if (l === -r) return ['One wheel forward, one back. It spins on the spot.', 'plain']
    return l > r ? ['The left wheel is faster, so it turns right.', 'plain'] : ['The right wheel is faster, so it turns left.', 'plain']
  },
  stats: (s) => [['Stars', `${s.got} / 3`]],
  restart: 'Start again',
  hint: { label: 'Stop both wheels', values: { left: 0, right: 0 }, keep: true },
  draw: (c, s, v) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    s.trail.forEach(([x, y]) => dot(c, x, y, 2, C.line))
    const [sx, sy] = s.star
    c.fillStyle = C.yellow; c.beginPath()
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, q = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(sx + Math.cos(q) * r, sy + Math.sin(q) * r) }
    c.fill()
    c.translate(s.x, s.y); c.rotate(s.a)
    const wheel = (y: number, sp: number) => { box(c, -13, y - 5, 26, 10, 3, C.soft); if (sp) seg(c, 0, y * 1.5, sp * 0.4, y * 1.5, sp > 0 ? C.green : C.red, 4) }
    wheel(-24, v.left); wheel(24, v.right)
    dot(c, 0, 0, 20, C.cyan); dot(c, 9, -7, 4, C.white); dot(c, 9, 7, 4, C.white)
  },
}
