import { C, H, W, box, dot, seg, type SimDef } from './types'

// Two fingers hold by friction: 2 x friction x grip must beat the weight plus
// the jerk of lifting. Crush limits are round numbers for this game, not measurements.
export const THINGS = [{ kg: 0.06, crush: 20 }, { kg: 0.25, crush: 9 }, { kg: 1.2, crush: 999 }]
export const needed = (kg: number, rubber: number) => (kg * (9.8 + 2)) / (2 * (rubber ? 0.8 : 0.2))
interface S { t: number; h: number; fall: number; won: number[] }
const state = (v: Record<string, number>) => v.grip > THINGS[v.thing].crush ? 'crush' : v.grip < needed(THINGS[v.thing].kg, v.finger) ? 'slip' : 'hold'
export const gripper: SimDef<S> = {
  goal: 'Your challenge: lift all three things without dropping or crushing any.',
  aria: 'A robot hand with two fingers lifting an object',
  choices: [
    { key: 'thing', label: 'What to lift', options: ['Egg', 'Full paper cup', 'Steel bottle'], first: 0 },
    { key: 'finger', label: 'Fingertips', options: ['Smooth metal', 'Rubber'], first: 0 },
  ],
  sliders: [{ key: 'grip', label: 'How hard it squeezes', min: 0.5, max: 50, by: 0.5, first: 30 }],
  init: () => ({ t: 0, h: 0, fall: 0, won: [] }),
  step: (s, v, dt) => {
    s.t = (s.t + dt) % 4
    if (s.t < dt) s.fall = 0
    s.h = s.t < 0.8 ? 0 : Math.min(1, (s.t - 0.8) / 1.4)
    const st = state(v)
    if (st === 'slip' && s.h > 0.15) s.fall = Math.min(1, s.fall + dt * 2)
    if (st === 'hold') s.fall = 0
    if (st === 'hold' && s.h >= 1 && !s.won.includes(v.thing)) s.won.push(v.thing)
  },
  say: (s, v) => {
    if (s.won.length === 3) return ['All three! You matched the grip to each thing.', 'good']
    const st = state(v)
    if (st === 'crush') return ['Crushed! Squeeze less.', 'bad']
    if (st === 'slip') return v.finger ? ['It slips out. Squeeze a little more.', 'bad'] : ['It slips out. Squeeze more, or use fingertips that hold better.', 'bad']
    return ['A safe grip: firm enough to hold, soft enough not to break it.', 'good']
  },
  stats: (s, v) => [['Lifted', `${s.won.length} / 3`], ['Squeeze', `${v.grip} N`]],
  restart: 'Start again',
  hint: { label: 'Show me a good grip', values: { finger: 1, grip: 9 } },
  draw: (c, s, v) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    seg(c, 180, 290, 460, 290, C.line, 5)
    const st = state(v), up = s.h * 120, broken = st === 'crush' && s.t > 0.5
    const wide = [44, 56, 50][v.thing], tall = [56, 72, 92][v.thing], closed = Math.min(1, s.t / 0.5)
    const gap = wide / 2 + (1 - closed) * 40 - (broken ? 9 : 0), base = 288 - up
    const oy = st === 'slip' ? Math.min(288, base + s.fall * up) : base
    if (broken) { c.fillStyle = v.thing === 0 ? C.yellow : C.cyan; c.beginPath(); c.ellipse(320, 286, 60, 8, 0, 0, 7); c.fill() }
    const w = broken ? wide - 18 : wide
    if (v.thing === 0) { c.fillStyle = '#f5e6d0'; c.beginPath(); c.ellipse(320, oy - tall / 2, w / 2, tall / 2, 0, 0, 7); c.fill(); if (broken) { seg(c, 306, oy - 40, 320, oy - 26, C.bg, 2); seg(c, 320, oy - 26, 332, oy - 38, C.bg, 2) } }
    else if (v.thing === 1) { c.fillStyle = C.white; c.beginPath(); c.moveTo(320 - w / 2, oy - tall); c.lineTo(320 + w / 2, oy - tall); c.lineTo(320 + w / 2 - 8, oy); c.lineTo(320 - w / 2 + 8, oy); c.fill() }
    else { box(c, 320 - w / 2, oy - tall + 14, w, tall - 14, 8, '#8fa3bd'); box(c, 308, oy - tall, 24, 18, 3, C.soft) }
    const fy = base - tall / 2, tip = v.finger ? C.orange : C.soft
    box(c, 320 - gap - 30, fy - 90, gap * 2 + 60, 18, 6, C.cyan); seg(c, 320, 0, 320, fy - 90, C.cyan, 14)
    for (const d of [-1, 1]) { box(c, d < 0 ? 320 - gap - 22 : 320 + gap + 8, fy - 80, 14, 84, 4, C.cyan); box(c, d < 0 ? 320 - gap - 8 : 320 + gap, fy - 20, 8, 34, 2, tip) }
    if (st === 'hold' && s.h >= 1) dot(c, 400, 60, 10, C.green)
  },
}
