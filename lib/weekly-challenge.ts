// One challenge a week, the same for everyone, in an existing simulator. There is
// no leaderboard: the result stays on the visitor's device. scripts/check-builder.ts
// proves that each one can be done.
import type { SimulatorId } from '@/lib/simulators'

export const PLAY_EVENT = 'r2bot-play'
/** What a simulator reports as it runs: its settings and its state, as numbers. */
export type Play = Record<string, number>
export const report = (p: Play): void => { window.dispatchEvent(new CustomEvent<Play>(PLAY_EVENT, { detail: p })) }

export interface Challenge { sim: SimulatorId; en: string; hi: string; done: (p: Play) => boolean }
export const CHALLENGES: Challenge[] = [
  { sim: 'build-a-robot', en: 'Build a robot for each of the five jobs.', hi: 'पाँचों कामों के लिए एक-एक रोबोट बनाइए।', done: (p) => p.jobs >= 5 },
  { sim: 'line-follower', en: 'Finish a lap in less than 10 seconds.', hi: '10 सेकंड से कम में एक चक्कर पूरा कीजिए।', done: (p) => p.lap < 10 },
  { sim: 'distance-sensor', en: 'At full speed, stop less than 15 cm from the wall.', hi: 'पूरी रफ़्तार पर, दीवार से 15 सेंटीमीटर से कम दूरी पर रुकिए।', done: (p) => p.speed >= 120 && p.done === 1 && p.hit === 0 && p.d < 15 },
  { sim: 'teach-a-robot', en: 'Teach the robot with only two examples.', hi: 'सिर्फ़ दो उदाहरणों से रोबोट को सिखाइए।', done: (p) => p.won === 1 && p.ex === 2 },
  { sim: 'robot-battery', en: 'Deliver the 10 kg parcel with a battery of 48 Wh or less.', hi: '48 Wh या उससे छोटी बैटरी से 10 किलो का पार्सल पहुँचाइए।', done: (p) => p.load >= 10 && p.wh <= 48 && p.km >= 8 },
  { sim: 'gear-ratio', en: 'Lift a 10 kg box in less than 10.5 seconds.', hi: '10 किलो का डिब्बा 10.5 सेकंड से कम में उठाइए।', done: (p) => p.load >= 10 && p.h >= 1 && p.t < 10.5 },
  { sim: 'self-balancing-robot', en: 'Survive a push with the calm slider at 1.', hi: 'झूला शांत करने वाले स्लाइडर को 1 पर रखकर धक्का झेलिए।', done: (p) => p.won === 1 && p.calm <= 1 },
]
/** Weeks start on Monday, in the visitor's own time zone. Week 2974 (28 Dec 2026) is the first challenge. */
export const weekOf = (d: Date): number => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7)
export const challengeFor = (week: number): Challenge => CHALLENGES[(((week - 2974) % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length]
