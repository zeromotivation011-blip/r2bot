// What to suggest next, from what someone has opened, finished and said they
// like. Pure, so the page, the weekly email and scripts/check-for-you.ts all use
// the same rules. Everything starts on the visitor's own device.
import type { GlyphName } from '@/components/icons/glyphs'

export const TOPICS = ['see', 'move', 'think', 'hands', 'make', 'life'] as const
export type Topic = (typeof TOPICS)[number]
export const TOPIC: Record<Topic, { icon: GlyphName; en: string; hi: string }> = {
  see: { icon: 'eye', en: 'How robots see and sense', hi: 'रोबोट कैसे देखते और महसूस करते हैं' },
  move: { icon: 'gear', en: 'Motors and movement', hi: 'मोटर और चाल' },
  think: { icon: 'brain', en: 'AI and decisions', hi: 'AI और फ़ैसले' },
  hands: { icon: 'gripper', en: 'Hands and arms', hi: 'हाथ और बाँहें' },
  make: { icon: 'tools', en: 'Building and coding', hi: 'बनाना और कोडिंग' },
  life: { icon: 'home', en: 'Robots in real life', hi: 'असली ज़िंदगी के रोबोट' },
}
export const KINDS = ['learn', 'play', 'make', 'read'] as const
export type Kind = (typeof KINDS)[number]
export type Level = 1 | 2 | 3
export interface Item { href: string; en: string; hi?: string; topic: Topic; kind: Kind; level: Level; icon: GlyphName }

/** localStorage keys. The same names are used in user_progress_sync for people who sign in. */
export const KEYS = { seen: 'r2bot_seen', likes: 'r2bot_interests', shorts: 'r2bot_shorts_done', path: 'r2bot_path_done', built: 'r2bot_built', track: 'r2bot_track' } as const
export const FOR_YOU_KEYS: readonly string[] = Object.values(KEYS)
export const MAX_SEEN = 60

export interface State { seen: string[]; likes: Topic[]; shorts: string[]; path: string[]; built: string[]; track: string | null }
const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
/** Reads a state from raw values, and ignores anything that is not what it should be. */
export function toState(raw: Record<string, unknown>): State {
  const likes = list(raw[KEYS.likes]).filter((x): x is Topic => (TOPICS as readonly string[]).includes(x))
  const track = raw[KEYS.track]
  return { seen: list(raw[KEYS.seen]).slice(0, MAX_SEEN), likes, shorts: list(raw[KEYS.shorts]), path: list(raw[KEYS.path]), built: list(raw[KEYS.built]), track: typeof track === 'string' ? track : null }
}

/** The English address of a page, or null if a visit to it says nothing about interests. */
export function seenPath(pathname: string): string | null {
  const p = pathname.replace(/^\/(hi|es|zh|pt|de|ja)(?=\/)/, '').replace(/\/+$/, '')
  return /^\/(shorts|learn|visualizer|atlas\/[a-z]+|robots|daily-life|courses|build|ai-robotics)\/[a-z0-9-]+$/.test(p) ? p : null
}

export const doneCount = (s: State): number => s.shorts.length + s.path.length + s.built.length
export function levelOf(s: State): { level: Level; done: number; from: number; to: number } {
  const done = doneCount(s)
  const tested: Level = s.track === 'wire' ? 2 : s.track === 'forge' || s.track === 'edge' ? 3 : 1
  const worked: Level = done >= 20 ? 3 : done >= 6 ? 2 : 1
  const level = Math.max(tested, worked) as Level
  return { level, done, from: [0, 6, 20][level - 1], to: [6, 20, 50][level - 1] }
}

const isDone = (s: State, i: Item): boolean => {
  const slug = i.href.split('/').pop() ?? ''
  return i.href.startsWith('/shorts/') ? s.shorts.includes(slug) : i.href.startsWith('/learn/') ? s.path.includes(slug) : i.href === '/visualizer/build-a-robot' ? s.built.length >= 5 : false
}

/** How much each topic interests this person. */
export function interests(s: State, items: Item[]): Record<Topic, number> {
  const out = { see: 0, move: 0, think: 0, hands: 0, make: 0, life: 0 } as Record<Topic, number>
  const by = new Map(items.map((i) => [i.href, i]))
  for (const p of s.seen) {
    const t = by.get(p)?.topic ?? (p.startsWith('/robots/') || p.startsWith('/daily-life/') ? 'life' : p.startsWith('/build/') ? 'make' : p.startsWith('/ai-robotics/') ? 'think' : null)
    if (t) out[t] += 1
  }
  for (const i of items) if (isDone(s, i)) out[i.topic] += 2
  for (const t of s.likes) out[t] += 8
  return out
}

/** One thing of each kind (learn, play, make, read), best first. The path comes first for a beginner. */
export function suggest(s: State, items: Item[]): Item[] {
  const like = interests(s, items), { level } = levelOf(s)
  const top = Math.max(1, ...Object.values(like))
  const score = (i: Item, n: number) => (like[i.topic] / top) * 4 - Math.abs(i.level - level) * 2 - n / 1000
  const open = items.map((i, n) => ({ i, v: score(i, n) })).filter(({ i }) => !isDone(s, i) && !s.seen.includes(i.href)).sort((a, b) => b.v - a.v)
  const out: Item[] = []
  for (const kind of KINDS) {
    const path = kind === 'learn' && level === 1 && s.path.length < 5 ? items.find((i) => i.href.startsWith('/learn/') && !isDone(s, i)) : undefined
    const best = path ?? open.find(({ i }) => i.kind === kind)?.i
    if (best) out.push(best)
  }
  return out
}
