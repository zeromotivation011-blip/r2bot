// One small simulator = one object: pure logic plus a draw function. SimKit
// supplies the canvas, sliders, buttons and status text, so scripts/check-sims.ts
// can run the same logic without a browser. Every string is a key in lib/sim-hi.ts.
export const W = 640
export const H = 320
export type Values = Record<string, number>
export type Tone = 'plain' | 'good' | 'bad'
export interface Slider { key: string; label: string; min: number; max: number; by: number; first: number }
export interface Choice { key: string; label: string; options: string[]; first: number }
export interface SimDef<S> {
  goal: string
  aria: string
  sliders?: Slider[]
  choices?: Choice[]
  init: (v: Values) => S
  /** dt is at most 1/60 s. Mutates s. */
  step: (s: S, v: Values, dt: number) => void
  draw: (c: CanvasRenderingContext2D, s: S, v: Values) => void
  say: (s: S, v: Values) => [text: string, tone: Tone]
  stats?: (s: S, v: Values) => [label: string, value: string][]
  restart: string
  hint?: { label: string; values: Values; run?: (s: S) => void; /** Do not start the run again. */ keep?: boolean }
  action?: { label: string; run: (s: S) => void }
  tap?: (s: S, v: Values, x: number, y: number) => void
  /** Keys that start the run again when changed. */
  resets?: string[]
}
export const firstValues = (d: Pick<SimDef<never>, 'sliders' | 'choices'>): Values =>
  Object.fromEntries([...(d.sliders ?? []), ...(d.choices ?? [])].map((x) => [x.key, x.first]))

export const C = { bg: '#0b1426', line: '#33415c', soft: '#94a3b8', white: '#e8edf5', cyan: '#22c7de', orange: '#FC6818', green: '#34d399', red: '#ef4444', yellow: '#facc15' }
export const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill()
}
export const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => {
  c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()
}
export const seg = (c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, stroke: string, w = 3) => {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke()
}
/** Small repeatable random numbers, so the server, the browser and the check agree. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
