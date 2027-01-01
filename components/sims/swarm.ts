import { C, H, W, dot, seeded, type SimDef } from './types'

// Craig Reynolds' three flocking rules. No robot is in charge.
const N = 36
interface B { x: number; y: number; vx: number; vy: number }
interface S { b: B[]; calm: number; order: number; near: number; spread: number }
export const swarm: SimDef<S> = {
  goal: 'Your challenge: make them move as one group, without a leader and without crowding.',
  aria: 'Thirty-six small robots moving on a field, seen from above',
  sliders: [
    { key: 'apart', label: 'Keep a little space', min: 0, max: 10, by: 1, first: 3 },
    { key: 'copy', label: 'Go the same way as your neighbours', min: 0, max: 10, by: 1, first: 0 },
    { key: 'join', label: 'Stay close to your neighbours', min: 0, max: 10, by: 1, first: 0 },
  ],
  init: () => { const r = seeded(21); return { b: Array.from({ length: N }, () => { const a = r() * 6.28; return { x: 40 + r() * (W - 80), y: 40 + r() * (H - 80), vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 } }), calm: 0, order: 0, near: 99, spread: 999 } },
  step: (s, v, dt) => {
    const { b } = s
    const acc = b.map((p, i) => {
      let ax = 0, ay = 0, n = 0, mx = 0, my = 0, cx = 0, cy = 0
      b.forEach((q, j) => {
        if (i === j) return
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01
        if (d < 30) { const f = (v.apart * 14 * (1 - d / 30)) / d; ax -= dx * f; ay -= dy * f }
        if (d < 110) { n++; mx += q.vx; my += q.vy; cx += q.x; cy += q.y }
      })
      if (n) { ax += (mx / n - p.vx) * v.copy * 0.35 + (cx / n - p.x) * v.join * 0.25; ay += (my / n - p.vy) * v.copy * 0.35 + (cy / n - p.y) * v.join * 0.25 }
      const m = 50
      if (p.x < m) ax += (m - p.x) * 5; if (p.x > W - m) ax -= (p.x - W + m) * 5
      if (p.y < m) ay += (m - p.y) * 5; if (p.y > H - m) ay -= (p.y - H + m) * 5
      return [ax, ay]
    })
    let ox = 0, oy = 0, mx = 0, my = 0
    b.forEach((p, i) => {
      p.vx += acc[i][0] * dt; p.vy += acc[i][1] * dt
      const sp = Math.hypot(p.vx, p.vy) || 1, to = Math.min(95, Math.max(55, sp))
      p.vx *= to / sp; p.vy *= to / sp; p.x += p.vx * dt; p.y += p.vy * dt
      ox += p.vx / to; oy += p.vy / to; mx += p.x / N; my += p.y / N
    })
    let near = 0, spread = 0
    b.forEach((p, i) => { let d = 999; b.forEach((q, j) => { if (i !== j) d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y)) }); near += d / N; spread += Math.hypot(p.x - mx, p.y - my) / N })
    const k = Math.min(1, dt * 1.5)
    s.order += (Math.hypot(ox, oy) / N - s.order) * k; s.near += (near - s.near) * k; s.spread += (spread - s.spread) * k
    s.calm = s.order > 0.8 && s.near > 11 && s.spread < 110 ? s.calm + dt : 0
  },
  say: (s, v) => {
    if (s.calm > 1.5) return ['One group, and nobody is in charge. Each robot only watches its neighbours.', 'good']
    if (s.near < 9) return ['They are bumping into each other. They need more space.', 'bad']
    if (v.copy < 2) return ['Everyone goes their own way. Let them copy their neighbours.', 'plain']
    if (s.spread > 120) return ['They agree on a direction but drift apart. Ask them to stay close.', 'plain']
    return ['They are working it out. Give them a few seconds.', 'plain']
  },
  stats: (s) => [['Moving the same way', `${Math.round(s.order * 100)}%`]],
  restart: 'Scatter them',
  hint: { label: 'Show me a good setting', values: { apart: 8, copy: 8, join: 3 } },
  draw: (c, s) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    for (const p of s.b) {
      c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx))
      c.fillStyle = s.calm > 1.5 ? C.green : C.cyan; c.beginPath(); c.moveTo(11, 0); c.lineTo(-7, 7); c.lineTo(-4, 0); c.lineTo(-7, -7); c.fill(); dot(c, 2, 0, 2, C.bg); c.restore()
    }
  },
}
