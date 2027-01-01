// Run: npx tsx scripts/check-line-follower.ts
// The simulator teaches "too little steering leaves the line, a good balance
// finishes". This fails if a change to the physics stops that being true.
import { start, step, lapDone, type Settings } from '../lib/line-follower-sim'

export function run(s: Settings) {
  const b = start()
  for (let i = 0; i < 60 * 240 && b.status === 'run' && !lapDone(b); i++) step(b, s, 1 / 240)
  return { ok: lapDone(b), time: +b.time.toFixed(1), wobble: +b.wobble.toFixed(2) }
}
const cases: [string, Settings, boolean][] = [
  ['default: loses the line', { speed: 130, steer: 1.5, brake: 0 }, false],
  ['hint: finishes', { speed: 130, steer: 5, brake: 0.3 }, true],
  ['slow and gentle finishes', { speed: 80, steer: 4, brake: 0.2 }, true],
  ['too fast, no brake: loses it', { speed: 260, steer: 4, brake: 0 }, false],
]
let bad = 0
for (const [name, s, want] of cases) {
  const r = run(s)
  if (r.ok !== want) bad++
  console.log(r.ok === want ? 'ok  ' : 'FAIL', name, r)
}
if (process.argv.includes('--sweep'))
  for (const speed of [80, 130, 180, 220, 260]) for (const steer of [2, 4, 6, 8]) console.log(speed, steer, [0, 0.2, 0.4, 0.6].map((brake) => { const r = run({ speed, steer, brake }); return r.ok ? r.time + '/' + r.wobble : 'lost' }).join(' '))
process.exit(bad ? 1 : 0)
