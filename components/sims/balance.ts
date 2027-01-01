import { C, H, W, box, dot, seg, type SimDef } from './types'

// An upside-down pendulum on wheels. Leaning makes it lean more; driving under
// the lean pushes it back. Simplified: one lean angle, no wheel slip.
interface S { a: number; w: number; x: number; vx: number; fell: boolean; shoved: number | null; ok: boolean }
export const balance: SimDef<S> = {
  goal: 'Your challenge: give the robot a push and keep it standing for 4 seconds.',
  aria: 'A tall robot balancing on two wheels',
  sliders: [
    { key: 'push', label: 'How strongly it drives under the lean', min: 0, max: 60, by: 2, first: 8 },
    { key: 'calm', label: 'How much it calms the swing', min: 0, max: 12, by: 1, first: 0 },
  ],
  init: () => ({ a: 0.04, w: 0, x: 0, vx: 0, fell: false, shoved: null, ok: false }),
  step: (s, v, dt) => {
    if (s.fell) return
    const drive = v.push * s.a + v.calm * s.w
    s.w += (12 * s.a - drive) * dt
    s.a += s.w * dt
    s.vx = s.vx * (1 - 1.5 * dt) + drive * 18 * dt
    s.x += s.vx * dt
    if (Math.abs(s.a) > 1) { s.fell = true; s.a = Math.sign(s.a) * 1.35 }
    if (s.shoved !== null) { s.shoved += dt; if (s.shoved > 4) { s.ok = Math.abs(s.a) < 0.06 && Math.abs(s.w) < 0.1; if (s.ok || s.shoved > 8) s.shoved = null } }
  },
  say: (s, v) => {
    if (s.fell) return v.push <= 12 ? ['It fell. It is not driving hard enough to get under itself.', 'bad'] : ['It fell. Try calming the swing.', 'bad']
    if (s.ok) return ['It took the push and is standing still again. Well done!', 'good']
    if (s.shoved !== null) return Math.abs(s.w) > 0.5 && v.calm < 3 ? ['It keeps rocking. Add some calm.', 'bad'] : ['Catching itself...', 'plain']
    return ['It falls a little and catches itself, again and again. So do you when you stand.', 'plain']
  },
  stats: (s) => [['Lean', `${Math.round(Math.abs(s.a) * 57.3)}°`]],
  action: { label: 'Push it', run: (s) => { if (!s.fell) { s.w += 1.1; s.shoved = 0; s.ok = false } } },
  restart: 'Stand it up',
  hint: { label: 'Show me a good setting', values: { push: 40, calm: 8 } },
  draw: (c, s) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    seg(c, 0, 280, W, 280, C.line, 4)
    const off = ((s.x % 60) + 60) % 60
    for (let i = -1; i < 12; i++) seg(c, i * 60 - off + 30, 288, i * 60 - off + 44, 300, C.line, 3)
    c.translate(W / 2, 254); c.rotate(s.a)
    box(c, -9, -130, 18, 120, 6, C.soft); box(c, -40, -200, 80, 74, 16, s.fell ? C.red : C.cyan)
    dot(c, -15, -165, 7, C.white); dot(c, 15, -165, 7, C.white); seg(c, -10, -145, 10, -145, C.white, 4)
    c.rotate(-s.a); dot(c, 0, 0, 26, C.orange); c.rotate(s.x / 26); seg(c, -16, 0, 16, 0, C.bg, 4); seg(c, 0, -16, 0, 16, C.bg, 4)
  },
}
