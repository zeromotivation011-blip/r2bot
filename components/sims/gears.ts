import { C, H, W, box, dot, seg, type SimDef } from './types'

// A small motor lifts a weight through gears. Motor speed falls in a straight
// line as the load rises, until it stalls: the usual model of a DC motor.
const STALL = 2 // kg the bare motor can just hold
interface S { h: number; t: number; a: number; best: number | null }
export const rate = (ratio: number, load: number) => Math.max(0, 1 - load / (ratio * STALL)) * 10 / ratio * 0.2
export const gears: SimDef<S> = {
  goal: 'Your challenge: lift the 6 kg box to the top in under 7 seconds.',
  aria: 'A small motor turning two gears that lift a box',
  sliders: [
    { key: 'ratio', label: 'Gear size (bigger means more strength, less speed)', min: 1, max: 12, by: 1, first: 1 },
    { key: 'load', label: 'Weight of the box', min: 1, max: 10, by: 1, first: 6 },
  ],
  resets: ['load'],
  init: () => ({ h: 0, t: 0, a: 0, best: null }),
  step: (s, v, dt) => {
    if (s.h >= 1) return
    const r = rate(v.ratio, v.load)
    s.h = Math.min(1, s.h + r * dt); s.a += r * v.ratio * 5 * dt; s.t += dt
    if (s.h >= 1) s.best = s.t
  },
  say: (s, v) => {
    if (s.h >= 1) return s.t < 7 && v.load >= 6 ? ['Done in time! Strong enough to lift, still quick enough.', 'good'] : ['It reached the top. Can you find a gear that is faster?', 'plain']
    if (rate(v.ratio, v.load) <= 0) return ['The motor is stuck. The box is too heavy for this gear. Use a bigger one.', 'bad']
    return v.ratio > 9 ? ['Very strong, but slow. Every bit of extra strength costs speed.', 'plain'] : ['It is lifting. Watch the time.', 'plain']
  },
  stats: (s, v) => [['Time', `${s.t.toFixed(1)} s`], ['Motor turns for one turn of the big gear', String(v.ratio)]],
  restart: 'Lower the box',
  hint: { label: 'Show me a good gear', values: { ratio: 6, load: 6 } },
  draw: (c, s, v) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    const gear = (x: number, y: number, r: number, a: number, col: string) => {
      const n = Math.max(8, Math.round(r / 3.2))
      for (let i = 0; i < n; i++) { const q = a + (i / n) * Math.PI * 2; dot(c, x + Math.cos(q) * r, y + Math.sin(q) * r, 5, col) }
      dot(c, x, y, r, col); dot(c, x, y, r * 0.45, C.bg); seg(c, x, y, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, C.bg, 4)
    }
    const R = 18 + v.ratio * 6.5
    box(c, 60, 130, 90, 60, 8, C.line); dot(c, 105, 160, 16, C.soft)
    gear(178, 160, 18, s.a, C.orange)
    gear(178 + 23 + R, 160, R, -s.a / v.ratio, C.cyan)
    const top = 40, x = 500, size = 34 + v.load * 4, y = H - 20 - size - s.h * (H - 20 - size - top - 24)
    seg(c, 201 + R, 160 - 8, x, top, C.soft, 2); dot(c, x, top, 9, C.soft); seg(c, x, top, x, y, C.soft, 2)
    seg(c, x - 70, top + 22, x + 70, top + 22, C.green, 2)
    box(c, x - size / 2, y, size, size, 6, rate(v.ratio, v.load) <= 0 && s.h < 1 ? C.red : C.yellow)
    c.fillStyle = C.bg; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText(`${v.load} kg`, x, y + size / 2 + 6)
    seg(c, x - 90, H - 18, x + 90, H - 18, C.line, 4)
  },
}
