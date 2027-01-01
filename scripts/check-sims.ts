// Runs every small simulator without a browser. Two promises are checked: the
// "show me" button really wins, and the first setting does not win by itself.
// It also fails if any text on screen has no Hindi. Run: npx tsx scripts/check-sims.ts
import { ALL } from '../components/sims'
import { range } from '../components/sims/battery'
import { firstValues, type SimDef, type Values } from '../components/sims/types'
import { SIM_HI } from '../lib/sim-hi'

let bad = 0
const ok = (name: string, pass: boolean, note: unknown = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, note) }
const said = new Set<string>()
function play<S>(d: SimDef<S>, v: Values, secs: number, prep?: (s: S) => void): { tone: string; text: string; s: S } {
  const s = d.init(v)
  prep?.(s)
  let won = false
  for (let t = 0; t < secs; t += 1 / 60) { d.step(s, v, 1 / 60); const q = d.say(s, v); said.add(q[0]); if (q[1] === 'good') won = true }
  const [text, tone] = d.say(s, v)
  said.add(text)
  return { tone: won ? 'good' : tone, text, s }
}
function both<S>(name: string, d: SimDef<S>, secs: number, prep?: (s: S) => void) {
  const first = firstValues(d as unknown as SimDef<never>)
  const a = play(d, first, secs, prep)
  ok(`${name}: first setting does not win`, a.tone !== 'good', a.text)
  if (d.hint) { const b = play(d, { ...first, ...d.hint.values }, secs, (s) => { d.hint?.run?.(s); prep?.(s) }); ok(`${name}: "show me" wins`, b.tone === 'good', b.text) }
}
both('gears', ALL.gears, 15)
both('distance', ALL.distance, 15)
both('balance', ALL.balance, 12, (s) => ALL.balance.action?.run(s))
both('teach', ALL.teach, 0.1)
both('battery', ALL.battery, 90)
both('swarm', ALL.swarm, 40)
both('vision', ALL.vision, 0.1)
{ const r = play(ALL.vision, { limit: 125, shade: 0, way: 0 }, 0.1); ok('vision: one limit works without a shadow', r.tone === 'good') }
{ let best = 0; for (let l = 10; l <= 245; l += 5) if (play(ALL.vision, { limit: l, shade: 150, way: 0 }, 0.1).tone === 'good') best++; ok('vision: one limit fails in a deep shadow', best === 0, best) }
{ const r = play(ALL.cleaning, { plan: 1, speed: 1 }, 400), q = play(ALL.cleaning, { plan: 0, speed: 1 }, 4000); ok('cleaning: rows finish', r.tone === 'good', r.s.t.toFixed(0)); ok('cleaning: bouncing is slower', q.s.t > r.s.t * 2, `${q.s.t.toFixed(0)} s, ${q.s.n}`) }
{ const d = ALL.gripper, s = d.init({}); for (const [thing, finger, grip] of [[0, 1, 9], [1, 1, 9], [2, 1, 9]]) for (let t = 0; t < 4.5; t += 1 / 60) d.step(s, { thing, finger, grip }, 1 / 60); ok('gripper: rubber at 9 lifts all three', s.won.length === 3, s.won)
  for (const t of [0, 1, 2]) for (const f of [0, 1]) { let win = 0; for (let g = 0.5; g <= 50; g += 0.5) if (play(d, { thing: t, finger: f, grip: g }, 0.1).tone === 'good') win++; ok(`gripper: thing ${t} finger ${f} can be held`, win > 0, `${win} settings`) } }
{ const d = ALL.steering, s = d.init({}); let got = 0
  for (let t = 0; t < 90 && s.got < 3; t += 1 / 60) { const want = Math.atan2(s.star[1] - s.y, s.star[0] - s.x); let e = want - s.a; e = Math.atan2(Math.sin(e), Math.cos(e)); const turn = Math.max(-60, Math.min(60, e * 80)); d.step(s, { left: 50 + turn, right: 50 - turn }, 1 / 60); got = s.got }
  ok('steering: three stars can be reached', got === 3)
  const r = d.init({}); d.step(r, { left: 60, right: 20 }, 0.5); ok('steering: faster left wheel turns right (clockwise on screen)', r.a > 0) }
{ let best = 0, at = 0; for (let v = 0.2; v <= 2; v += 0.1) { const r = range(10, v, 48); if (r > best) { best = r; at = v } } ok('battery: neither slowest nor fastest goes furthest', at > 0.5 && at < 1.8, `${at.toFixed(1)} m/s, ${best.toFixed(1)} km`) }

// Hindi: every string a visitor can see, including the ones only some settings show.
import { readFileSync } from 'node:fs'
const need = new Set(said)
for (const [name, d] of Object.entries(ALL)) {
  ;[d.goal, d.restart, d.hint?.label, d.action?.label, ...(d.sliders ?? []).map((x) => x.label), ...(d.choices ?? []).flatMap((c) => [c.label, ...c.options])].forEach((t) => t && need.add(t))
  const src = readFileSync(`components/sims/${name}.ts`, 'utf8')
  for (const m of src.matchAll(/\['([^']{2,})', '(?:plain|good|bad)'\]/g)) need.add(m[1])
  for (const m of src.matchAll(/\['([^']{2,})', (?:`|String|s\.)/g)) need.add(m[1])
}
const gaps = [...need].filter((t) => !(t in SIM_HI))
ok('every string has Hindi', gaps.length === 0, gaps)
process.exit(bad ? 1 : 0)
