import { C, H, W, dot, seg, seeded, type SimDef } from './types'

// Nearest-neighbour learning: a new fruit gets the label of the closest example.
// Across: how long it is. Up: how red it is. Some apples are green and some
// bananas are red, so a few easy examples are not enough.
type Ex = [x: number, y: number, label: number]
interface S { ex: Ex[]; test: Ex[] }
const fruit = (): Ex[] => {
  const r = seeded(3), out: Ex[] = []
  for (let i = 0; i < 9; i++) out.push([70 + r() * 150, 40 + r() * 90, 0])
  for (let i = 0; i < 5; i++) out.push([70 + r() * 130, 210 + r() * 75, 0])
  for (let i = 0; i < 9; i++) out.push([400 + r() * 180, 200 + r() * 85, 1])
  for (let i = 0; i < 4; i++) out.push([440 + r() * 140, 45 + r() * 70, 1])
  return out
}
export const guess = (ex: Ex[], x: number, y: number): number => {
  let best = -1, d = Infinity
  for (const e of ex) { const q = (e[0] - x) ** 2 + (e[1] - y) ** 2; if (q < d) { d = q; best = e[2] } }
  return best
}
export const score = (s: S) => s.test.filter((t) => guess(s.ex, t[0], t[1]) === t[2]).length / s.test.length
const draw = (c: CanvasRenderingContext2D, [x, y, l]: Ex, big: boolean) => {
  if (l === 0) { dot(c, x, y, big ? 11 : 8, y < 160 ? '#dc2626' : '#65a30d'); seg(c, x, y - (big ? 11 : 8), x + 3, y - (big ? 17 : 13), '#a16207', 2) }
  else { c.strokeStyle = y < 160 ? '#b91c1c' : C.yellow; c.lineWidth = big ? 8 : 6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 10, big ? 17 : 13, 0.5, 2.6); c.stroke() }
}
export const teach: SimDef<S> = {
  goal: 'Your challenge: teach the robot to sort at least 9 out of 10 fruits. Pick a fruit, then tap where such a fruit would sit.',
  aria: 'A chart of fruit. Long fruit is on the right, red fruit is at the top.',
  choices: [{ key: 'label', label: 'I am showing it', options: ['An apple', 'A banana'], first: 0 }],
  init: () => ({ ex: [], test: fruit() }),
  step: () => undefined,
  tap: (s, v, x, y) => { if (s.ex.length < 40) s.ex.push([x, y, v.label]) },
  say: (s) => {
    const a = s.ex.some((e) => e[2] === 0), b = s.ex.some((e) => e[2] === 1)
    if (!a && !b) return ['It knows nothing yet. Tap the chart to show it an example.', 'plain']
    if (!a || !b) return ['It has seen only one kind of fruit, so it calls everything by that name.', 'bad']
    if (score(s) >= 0.9) return ['It learned! You gave it enough different examples.', 'good']
    return ['The ringed fruits are mistakes. Show it unusual ones too: a green apple, a red banana.', 'bad']
  },
  stats: (s) => [['Examples you gave', String(s.ex.length)], ['Fruits sorted correctly', s.ex.length ? `${Math.round(score(s) * 100)}%` : '–']],
  restart: 'Forget everything',
  hint: { label: 'Show me good examples', values: {}, run: (s) => { s.ex = [[140, 85, 0], [130, 250, 0], [490, 245, 1], [510, 80, 1]] } },
  draw: (c, s) => {
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H)
    if (s.ex.length) for (let x = 0; x < W; x += 16) for (let y = 0; y < H; y += 16) { c.fillStyle = guess(s.ex, x + 8, y + 8) ? 'rgba(250,204,21,0.16)' : 'rgba(239,68,68,0.20)'; c.fillRect(x, y, 16, 16) }
    for (const t of s.test) { draw(c, t, false); if (s.ex.length && guess(s.ex, t[0], t[1]) !== t[2]) { c.strokeStyle = C.white; c.lineWidth = 2; c.beginPath(); c.arc(t[0], t[1], 21, 0, 7); c.stroke() } }
    for (const e of s.ex) { c.fillStyle = C.white; c.beginPath(); c.roundRect(e[0] - 23, e[1] - 23, 46, 46, 8); c.fill(); draw(c, e, true) }
    seg(c, 12, H - 10, 90, H - 10, C.soft, 2); seg(c, 90, H - 10, 82, H - 15, C.soft, 2); seg(c, 90, H - 10, 82, H - 5, C.soft, 2)
    seg(c, 12, H - 10, 12, H - 88, C.soft, 2); seg(c, 12, H - 88, 7, H - 80, C.soft, 2); seg(c, 12, H - 88, 17, H - 80, C.soft, 2)
  },
}
