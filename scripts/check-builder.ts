// Run: npx tsx scripts/check-builder.ts
// Every job can be done, no robot does them all, every part has a use, links
// survive a round trip, and each weekly challenge can really be won.
import { BATTERIES, COLOURS, JOBS, MOVES, NAMES, SENSES, TOOLS, fromCode, test, toCode, works, type Robot } from '../lib/robot-builder'
import { CHALLENGES, challengeFor, weekOf, type Play } from '../lib/weekly-challenge'
import { ALL } from '../components/sims'
import { numbers } from '../components/sims/SimKit'
import { firstValues, type SimDef, type Values } from '../components/sims/types'
import { lapDone, start, step } from '../lib/line-follower-sim'

let bad = 0
const ok = (name: string, pass: boolean, note: unknown = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, note) }
const robots: Robot[] = MOVES.flatMap((move) => SENSES.flatMap((sense) => TOOLS.flatMap((tool) => BATTERIES.map((battery) => ({ move, sense, tool, battery, colour: 'white' as const })))))
for (const j of JOBS) { const n = robots.filter((r) => works(r, j)).length; ok(`job ${j.id} can be done, but not by luck`, n > 0 && n <= 10, `${n} of ${robots.length}`) }
ok('no robot does every job', !robots.some((r) => JOBS.every((j) => works(r, j))))
for (const p of [...MOVES, ...SENSES, ...TOOLS, ...BATTERIES]) ok(`${p} is useful somewhere`, robots.some((r) => [r.move, r.sense, r.tool, r.battery].includes(p) && JOBS.some((j) => works(r, j))))
ok('links keep the robot', robots.every((r) => JSON.stringify(fromCode(`#${toCode(r)}`)) === JSON.stringify(r)) && fromCode('#x') === null && COLOURS.length === 4)
const hindi = /[\u0900-\u097F]/
ok('every text has Hindi', [...Object.values(NAMES), ...JOBS.flatMap((j) => [j.name, j.why, ...Object.values(j.no)]), ...robots.flatMap((r) => JOBS.flatMap((j) => test(r, j).map((m) => m.say)))].every((w) => w[0] && hindi.test(w[1])))

function play<S>(d: SimDef<S>, v: Values, secs: number, prep?: (s: S) => void): Play[] {
  const s = d.init(v), out: Play[] = []
  prep?.(s)
  for (let t = 0; t < secs; t += 1 / 60) { d.step(s, v, 1 / 60); out.push(numbers(s, v, d.say(s, v)[1])) }
  return out
}
const first = (d: unknown) => firstValues(d as SimDef<never>)
const lap = (speed: number, steer: number, brake: number): Play[] => { const b = start(); while (b.status === 'run' && !lapDone(b) && b.time < 60) step(b, { speed, steer, brake }, 1 / 240); return lapDone(b) ? [{ lap: b.time }] : [{}] }
const WIN: Record<string, [win: Play[], start: Play[]]> = {
  'build-a-robot': [[{ jobs: 5 }], [{ jobs: 4 }]],
  'line-follower': [lap(250, 7, 0.2), lap(130, 5, 0.2)],
  'distance-sensor': [Array.from({ length: 31 }, (_, i) => play(ALL.distance, { speed: 120, stop: 120 + i }, 9)).flat(), play(ALL.distance, first(ALL.distance), 9)],
  'teach-a-robot': [play(ALL.teach, { label: 0 }, 0.1, (s) => { s.ex = [[145, 160, 0], [500, 160, 1]] }), play(ALL.teach, { label: 0 }, 0.1, (s) => ALL.teach.hint?.run?.(s))],
  'robot-battery': [play(ALL.battery, { wh: 48, speed: 0.9, load: 10 }, 60), play(ALL.battery, { ...first(ALL.battery), ...ALL.battery.hint?.values }, 60)],
  'gear-ratio': [play(ALL.gears, { ratio: 10, load: 10 }, 15), play(ALL.gears, { ratio: 6, load: 10 }, 25)],
  'self-balancing-robot': [play(ALL.balance, { push: 30, calm: 1 }, 12, (s) => ALL.balance.action?.run(s)), play(ALL.balance, { push: 40, calm: 8 }, 12, (s) => ALL.balance.action?.run(s))],
}
for (const c of CHALLENGES) { const [win, not] = WIN[c.sim]; ok(`challenge ${c.sim} can be won`, win.some(c.done)); ok(`challenge ${c.sim} is not won by the easy way`, !not.some(c.done)) }
ok('first week is the builder', challengeFor(weekOf(new Date(2027, 0, 2))).sim === 'build-a-robot' && challengeFor(weekOf(new Date(2027, 0, 4))).sim === 'line-follower')
process.exit(bad ? 1 : 0)
