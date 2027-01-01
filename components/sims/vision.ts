import { C, H, W, seeded, type SimDef } from './types'

// A camera sees only numbers from black (0) to white (255). The robot must
// decide which squares are the dark line. A shadow makes one fixed limit fail.
const NX = 32, NY = 32, P = 9
interface S { rnd: number[]; line: boolean[] }
export const picture = (s: S, shade: number) => s.rnd.map((r, i) => Math.max(0, Math.min(255, (s.line[i] ? 70 : 205) + r * 22 - shade * Math.max(0, ((i % NX) - 10) / 21))))
export const find = (px: number[], v: { limit: number; way: number }) => px.map((p, i) => {
  if (!v.way) return p < v.limit
  let sum = 0, n = 0; const x = i % NX, y = Math.floor(i / NX)
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < NX && b < NY) { sum += px[b * NX + a]; n++ } }
  return p < (sum / n) * (0.4 + v.limit / 255)
})
export const marks = (s: S, v: { limit: number; way: number; shade: number }) => {
  const f = find(picture(s, v.shade), v); let hit = 0, miss = 0, wrong = 0
  f.forEach((x, i) => { if (x && s.line[i]) hit++; else if (s.line[i]) miss++; else if (x) wrong++ })
  return { f, good: hit / (hit + miss + wrong), miss, wrong }
}
export const vision: SimDef<S> = {
  goal: 'Your challenge: help the robot find the whole line, even in the shadow.',
  aria: 'Left: what the camera sees. Right: what the robot thinks is the line.',
  sliders: [
    { key: 'limit', label: 'How dark counts as the line', min: 10, max: 245, by: 5, first: 40 },
    { key: 'shade', label: 'Shadow on the floor', min: 0, max: 150, by: 10, first: 0 },
  ],
  choices: [{ key: 'way', label: 'How it decides', options: ['One limit for the whole picture', 'Compare each spot with its neighbours'], first: 0 }],
  init: () => { const r = seeded(9); return { rnd: Array.from({ length: NX * NY }, () => r() * 2 - 1), line: Array.from({ length: NX * NY }, (_, i) => Math.abs((i % NX) - (4 + Math.floor(i / NX) * 0.75 + Math.sin(i / NX / 4) * 4)) < 2.3) } },
  step: () => undefined,
  say: (s, v) => {
    const m = marks(s, { limit: v.limit, way: v.way, shade: v.shade })
    if (m.good > 0.93) return v.shade >= 100 ? ['It found the line in a deep shadow. Real robots use this trick.', 'good'] : ['It sees the line. Now add a shadow and try again.', 'good']
    if (m.miss > m.wrong) return ['Parts of the line are missing. It is too strict.', 'bad']
    return v.shade >= 80 && !v.way ? ['It mistakes the shadow for the line. Try the other way to decide.', 'bad'] : ['It marks the floor as the line too. It is not strict enough.', 'bad']
  },
  stats: (s, v) => [['Correct', `${Math.round(marks(s, { limit: v.limit, way: v.way, shade: v.shade }).good * 100)}%`]],
  restart: 'Start again',
  hint: { label: 'Show me the trick', values: { limit: 60, shade: 150, way: 1 } },
  draw: (c, s, v) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    const px = picture(s, v.shade), { f } = marks(s, { limit: v.limit, way: v.way, shade: v.shade })
    px.forEach((p, i) => {
      const x = (i % NX) * P, y = 16 + Math.floor(i / NX) * P, g = Math.round(p)
      c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(20 + x, y, P, P)
      c.fillStyle = f[i] ? (s.line[i] ? C.cyan : C.red) : s.line[i] ? C.yellow : '#16233b'; c.fillRect(332 + x, y, P, P)
    })
  },
}
