// Run: npx tsx scripts/check-for-you.ts
import { existsSync } from 'node:fs'
import { TOPICS, levelOf, seenPath, suggest, toState } from '../lib/for-you'
import { forYouCatalogue } from '../lib/for-you-catalogue'

let bad = 0
const ok = (n: string, p: boolean, note: unknown = '') => { if (!p) bad++; console.log(p ? 'ok  ' : 'FAIL', n, note) }
const items = forYouCatalogue()
ok('catalogue has unique addresses', new Set(items.map((i) => i.href)).size === items.length, items.length)
ok('every topic has something to play and learn', TOPICS.every((t) => items.some((i) => i.topic === t && i.kind === 'learn') && items.some((i) => i.topic === t && i.kind === 'play')))
const fresh = suggest(toState({}), items)
ok('a new visitor starts with step 1 of the path', fresh[0]?.href === '/learn/what-makes-a-robot' && fresh.length === 4, fresh.map((i) => i.href))
for (const t of TOPICS) { const s = suggest(toState({ r2bot_interests: [t] }), items); ok(`likes ${t}: the picks follow`, s.filter((i) => i.topic === t).length >= 1 && s.find((i) => i.kind === 'play')?.topic === t, s.map((i) => i.href)) }
const seen = ['/visualizer/robot-gripper', '/shorts/prosthetic-hands', '/shorts/soft-grippers']
const s = suggest(toState({ r2bot_seen: seen }), items)
ok('what was opened is not suggested again', !s.some((i) => seen.includes(i.href)), s.map((i) => i.href))
const shorts = items.filter((i) => i.href.startsWith('/shorts/')).map((i) => i.href.slice(8))
ok('levels go up with work or the level test', levelOf(toState({})).level === 1 && levelOf(toState({ r2bot_shorts_done: shorts.slice(0, 8) })).level === 2 && levelOf(toState({ r2bot_track: 'forge' })).level === 3)
ok('someone who finished every lesson still gets picks', suggest(toState({ r2bot_shorts_done: shorts, r2bot_path_done: items.filter((i) => i.href.startsWith('/learn/')).map((i) => i.href.slice(7)) }), items).length >= 3)
ok('broken saved data is ignored', suggest(toState({ r2bot_seen: 'x', r2bot_interests: [1, 'nope'], r2bot_shorts_done: {} }), items).length === 4)
ok('only real content counts as seen', seenPath('/hi/shorts/gears') === '/shorts/gears' && seenPath('/kids/world') === null && seenPath('/login') === null && seenPath('/atlas/concept/imu') === '/atlas/concept/imu')
ok('Hindi pages exist where a Hindi title is given', items.filter((i) => i.hi).every((i) => existsSync(`app/hi/${i.href.split('/')[1]}/[slug]/page.tsx`)))
process.exit(bad ? 1 : 0)
