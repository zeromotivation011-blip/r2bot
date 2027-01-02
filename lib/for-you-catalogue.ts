// Everything the "For you" page can suggest. Server only: it reads the content
// libraries. The page gets the finished list.
import { AI_TOPICS } from '@/lib/ai-robotics'
import { HI_TOPICS } from '@/lib/ai-robotics-hi'
import { loadAllProjects } from '@/lib/build/loader'
import { listPublishedCourses } from '@/lib/courses'
import { publishedDailyLifeArticles } from '@/lib/daily-life'
import type { Item, Level, Topic } from '@/lib/for-you'
import { LESSONS } from '@/lib/lessons'
import { ROBOTS } from '@/lib/robots-data'
import { liveShorts } from '@/lib/shorts'
import { SHORTS_HI } from '@/lib/shorts-hi'
import { SIMULATORS, type SimulatorId } from '@/lib/simulators'
import { SIMULATORS_HI } from '@/lib/simulators-hi'
import { PATH_ICON, aiIcon, lessonIcon, simIcon } from '@/lib/topic-icons'

const SHORT_TOPIC: Record<string, Topic> = { senses: 'see', motion: 'move', control: 'think', hands: 'hands', work: 'life' }
const PATH_TOPIC: Topic[] = ['life', 'move', 'see', 'think', 'make']
const SIM: Record<SimulatorId, [Topic, Level]> = {
  'build-a-robot': ['make', 1], 'line-follower': ['move', 1], 'teach-a-robot': ['think', 1], 'two-wheel-robot': ['move', 1], 'robot-gripper': ['hands', 1], 'robot-vacuum': ['life', 1], 'distance-sensor': ['see', 1],
  'gear-ratio': ['move', 2], 'self-balancing-robot': ['move', 2], 'robot-battery': ['make', 2], 'line-detection': ['see', 2], 'robot-swarm': ['think', 2], 'sense-think-act': ['think', 1], 'robot-types': ['life', 1], robots: ['life', 2],
  pid: ['move', 3], astar: ['think', 3], slam: ['see', 3], ik: ['hands', 3], fusion: ['see', 3], motor: ['move', 3], playground: ['make', 3],
}
const COURSE: Record<string, [Topic, Level]> = {
  'robotics-foundations': ['life', 1], 'build-your-first-robot-pip': ['make', 1], 'robot-arms-build-ari': ['hands', 2], 'robot-vision': ['see', 2], 'robot-intelligence': ['think', 3],
  'movie-robots-vs-real-robots': ['life', 1], 'humanoid-robots-race-to-build-a-worker': ['move', 2], 'robots-at-home-and-in-the-city': ['life', 1], 'robots-that-explore': ['life', 2], 'how-robots-really-work': ['think', 1],
}
const PROJECT_LEVEL: Record<string, Level> = { beginner: 1, intermediate: 2 }
const short = (t: string) => t.split(':')[0]

export function forYouCatalogue(): Item[] {
  return [
    ...LESSONS.map((l, n): Item => ({ href: `/learn/${l.slug}`, en: l.en.title, hi: l.hi.title, topic: PATH_TOPIC[n] ?? 'life', kind: 'learn', level: 1, icon: PATH_ICON[n] ?? 'robot' })),
    ...liveShorts().map((s, n): Item => ({ href: `/shorts/${s.slug}`, en: short(s.title), hi: SHORTS_HI[s.slug] ? short(SHORTS_HI[s.slug].title) : undefined, topic: SHORT_TOPIC[s.course] ?? 'life', kind: 'learn', level: n < 40 ? 1 : 2, icon: lessonIcon(s.slug) })),
    ...SIMULATORS.map((s): Item => ({ href: `/visualizer/${s.id}`, en: s.title, hi: SIMULATORS_HI[s.id].title, topic: SIM[s.id][0], kind: 'play', level: SIM[s.id][1], icon: simIcon(s.id) })),
    ...listPublishedCourses().filter((c) => c.lessons.some((l) => l.youtubeId)).map((c): Item => ({ href: `/courses/${c.slug}`, en: `Course: ${c.title}`, topic: COURSE[c.slug]?.[0] ?? 'life', kind: 'make', level: COURSE[c.slug]?.[1] ?? 2, icon: 'cap' })),
    ...loadAllProjects().map((p): Item => ({ href: `/build/${p.slug}`, en: `Project: ${p.title}`, topic: 'make', kind: 'make', level: PROJECT_LEVEL[p.level] ?? 3, icon: 'tools' })),
    ...publishedDailyLifeArticles().map((a): Item => ({ href: `/daily-life/${a.slug}`, en: a.title, topic: 'life', kind: 'read', level: 1, icon: 'home' })),
    ...AI_TOPICS.map((t): Item => ({ href: `/ai-robotics/${t.slug}`, en: t.title, hi: HI_TOPICS.find((h) => h.slug === t.slug)?.title, topic: t.slug.includes('vision') || t.slug.includes('fusion') || t.slug.includes('slam') ? 'see' : t.slug.includes('imitation') ? 'hands' : t.slug.includes('careers') ? 'make' : 'think', kind: 'read', level: t.level === 'Beginner' ? 1 : 2, icon: aiIcon(t.slug) })),
    ...ROBOTS.slice(0, 24).map((r): Item => ({ href: `/robots/${r.slug}`, en: `Meet ${r.name}`, topic: r.type === 'humanoid' || r.type === 'quadruped' ? 'move' : r.type === 'medical' || r.type === 'industrial' ? 'hands' : 'life', kind: 'read', level: 1, icon: 'robot' })),
  ]
}
