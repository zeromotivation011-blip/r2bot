import { C, H, W, box, dot, seg, type SimDef } from './types'

// Energy used = the computer (always on) + rolling + losses that grow quickly
// with speed. Numbers are for an imaginary 5 kg delivery robot.
const GOAL = 8 // km
export const power = (load: number, speed: number, wh: number) => 5 + 0.82 * (5 + load + wh / 150) * speed + 4 * speed ** 3
export const range = (load: number, speed: number, wh: number) => (wh / power(load, speed, wh)) * speed * 3.6
interface S { km: number; left: number; end: '' | 'home' | 'flat' }
export const battery: SimDef<S> = {
  goal: 'Your challenge: carry the 10 kg parcel 8 km with the smallest battery you can.',
  aria: 'A delivery robot driving along a road to a house, with a battery level',
  sliders: [
    { key: 'wh', label: 'Battery size', min: 20, max: 100, by: 2, first: 40 },
    { key: 'speed', label: 'Speed', min: 0.2, max: 2, by: 0.1, first: 2 },
    { key: 'load', label: 'Weight of the parcel', min: 0, max: 20, by: 1, first: 10 },
  ],
  resets: ['wh', 'speed', 'load'],
  init: () => ({ km: 0, left: 1, end: '' }),
  step: (s, v, dt) => {
    if (s.end) return
    const far = range(v.load, v.speed, v.wh), go = v.speed * 1.6 * dt
    s.km += go; s.left = Math.max(0, 1 - s.km / far)
    if (s.km >= GOAL && far >= GOAL) s.end = 'home'
    else if (s.left <= 0) s.end = 'flat'
  },
  say: (s, v) => {
    if (s.end === 'home') return v.load >= 10 && v.wh <= 50 ? ['Delivered, with a small battery. That is good engineering.', 'good'] : ['Delivered! Now try a smaller battery.', 'plain']
    if (s.end === 'flat') return v.speed > 1.3 ? ['The battery is empty. Driving fast uses it up quickly.', 'bad'] : v.speed < 0.6 ? ['The battery is empty. It drove so slowly that its computer used the power.', 'bad'] : ['The battery is empty. It needs a little more, or a lighter parcel.', 'bad']
    return ['On the way. Time is sped up here.', 'plain']
  },
  stats: (s, v) => [['Battery size', `${v.wh} Wh`], ['Speed', `${v.speed.toFixed(1)} m/s`], ['Distance', `${Math.min(s.km, GOAL).toFixed(1)} km`], ['It could go', `${range(v.load, v.speed, v.wh).toFixed(1)} km`]],
  restart: 'Send it again',
  hint: { label: 'Show me a good setting', values: { wh: 50, speed: 0.9, load: 10 } },
  draw: (c, s, v) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    seg(c, 0, 250, W, 250, C.line, 5)
    for (let k = 0; k <= GOAL; k += 2) { const x = 60 + (k / GOAL) * 470; seg(c, x, 256, x, 268, C.soft, 2); c.fillStyle = C.soft; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText(`${k} km`, x, 288) }
    box(c, 560, 180, 60, 70, 4, C.soft); c.fillStyle = C.orange; c.beginPath(); c.moveTo(550, 182); c.lineTo(590, 142); c.lineTo(630, 182); c.fill(); box(c, 582, 212, 18, 38, 2, C.bg)
    const x = 60 + (Math.min(s.km, GOAL) / GOAL) * 470, p = 14 + v.load * 1.6
    if (v.load) box(c, x - p / 2, 198 - p, p, p, 3, C.yellow)
    box(c, x - 34, 198, 68, 34, 8, s.end === 'flat' ? C.red : C.cyan); dot(c, x - 20, 238, 11, C.soft); dot(c, x + 20, 238, 11, C.soft)
    const w = 60 + v.wh * 2
    c.strokeStyle = C.white; c.lineWidth = 3; c.strokeRect(40, 36, w, 40); box(c, 42 + w, 48, 8, 16, 2, C.white)
    c.fillStyle = s.left > 0.4 ? C.green : s.left > 0.15 ? C.yellow : C.red; c.fillRect(44, 40, (w - 8) * s.left, 32)
  },
}
