import Link from 'next/link'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { AtlasEntry } from '@/lib/atlas'
import { topicFilm, topicIcon, topicSections, topicSim } from '@/lib/topic-look'
import { SIMULATORS } from '@/lib/simulators'
import { COMPONENTS } from '@/components/visualizer/simulator-components'
import { Icon, IconTile } from '@/components/icons/Icon'
import { MotionStory } from '@/components/motion/MotionStory'
import { WhenVisible } from '@/components/visuals/WhenVisible'
import InlineSignup from '@/components/InlineSignup'
import { TopicSteps } from './TopicSteps'
import { QuickCheck, type Check } from './QuickCheck'

interface Props { entry: AtlasEntry; md: Components; related: { href: string; title: string; type: AtlasEntry['type']; slug: string; summary: string }[]; lesson: { title: string; href: string } | null; translations: React.ReactNode }

function checks(entry: AtlasEntry, quiz: string | null): Check[] {
  const out: Check[] = []
  const q = entry.quizQuestion as { q?: string; options?: string[]; answer?: number; explanation?: string } | undefined
  if (q?.q && q.options?.length && typeof q.answer === 'number') out.push({ q: q.q, options: q.options, answer: q.answer, explain: q.explanation })
  const raw = quiz && /```quiz\s*([\s\S]*?)```/.exec(quiz)?.[1]
  if (raw) try { for (const x of JSON.parse(raw) as Check[]) if (!out.some((o) => o.q === x.q)) out.push(x) } catch { /* a broken quiz is left out */ }
  return out.slice(0, 4)
}

/**
 * A topic the way a learner meets it: a picture and one sentence, then
 * something to try, then short parts opened one at a time, then a question.
 * All the words are in the page's HTML, closed or not.
 */
export function TopicView({ entry, md, related, lesson, translations }: Props) {
  const { type, slug } = entry
  const { intro, sections, quiz } = topicSections(entry.body)
  const icon = topicIcon(type, slug), simId = topicSim(type, slug), film = topicFilm(type, slug)
  const sim = simId && SIMULATORS.find((s) => s.id === simId), Sim = simId && COMPONENTS[simId]
  const same = (a: string, b: string) => a.replace(/\W+/g, '').toLowerCase().startsWith(b.replace(/\W+/g, '').toLowerCase().slice(0, 60))
  const parts = intro && !(intro.length < 420 && same(intro, entry.summary)) ? [{ title: type === 'concept' ? 'The idea' : 'In short', icon: 'bulb' as const, body: intro }, ...sections] : sections
  const quick = checks(entry, quiz)
  const Md = ({ children }: { children: string }) => <div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={md}>{children}</ReactMarkdown></div>
  return (
    <>
      <header className="tp-top">
        <div>
          <h1 className="tp-title">{entry.title}</h1>
          <p className="tp-lede">{entry.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {sim ? <a href="#try" className="r2-btn r2-btn--primary">Try it yourself</a> : film ? null : parts.length > 0 && <a href="#atlas-body" className="r2-btn r2-btn--primary">Show me how</a>}
            {lesson && <Link href={lesson.href} className="r2-btn r2-btn--ghost">Watch the 1-minute video</Link>}
          </div>
          {translations}
        </div>
        {film ? <MotionStory id={film} lang="en" /> : <div className="tp-stage dark-zone" aria-hidden="true"><Icon name={icon} size="62%" live /></div>}
      </header>

      {sim && Sim && (
        <section id="try" className="scroll-mt-24 pt-9 sm:pt-14">
          <h2 className="h-head">Try it: {sim.title}</h2>
          <p className="r2-lede !mb-6 mt-2">{sim.blurb}</p>
          <div className="dark-zone rounded-3xl bg-[#0E151E] p-3 sm:p-6"><WhenVisible height={420} placeholder={<p className="m-0 text-slate-400">Getting it ready</p>}><Sim /></WhenVisible></div>
        </section>
      )}

      {parts.length > 0 && (
        <section id="atlas-body" className="scroll-mt-24 pt-9 sm:pt-14">
          <TopicSteps>
            {parts.map((s, i) => (
              <details key={s.title + i} className="tp-step" open={i === 0 || undefined}>
                <summary><IconTile name={s.icon} size={48} /><h2>{s.title}</h2><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <div className="tp-step__in">
                  <Md>{s.body}</Md>
                  {i < parts.length - 1 && <button type="button" data-next className="r2-btn r2-btn--ghost mt-6">Next: {parts[i + 1].title}</button>}
                </div>
              </details>
            ))}
          </TopicSteps>
        </section>
      )}

      {quick.length > 0 && <section className="pt-9 sm:pt-14"><h2 className="h-head !mb-6">Did it click?</h2><QuickCheck items={quick} /></section>}

      {related.length > 0 && (
        <section className="pt-9 sm:pt-14">
          <h2 className="h-head !mb-6">Keep going</h2>
          <div className="m-row grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <a key={r.href} href={r.href} className="r2-card r2-card--interactive block p-5">
                <IconTile name={topicIcon(r.type, r.slug)} className="mb-4" />
                <span className="block text-lg font-semibold text-white">{r.title}</span>
                <span className="mt-1 block text-slate-400">{r.summary}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="pt-6 sm:pt-14"><InlineSignup /></div>

      <footer className="pt-10 text-sm text-slate-400">
        {(entry.sources?.length ?? 0) > 0 && (
          <><h2 className="m-0 text-base font-semibold text-white">Where this comes from</h2>
            <ul className="mb-4 mt-2 list-none space-y-1 p-0">{entry.sources?.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.title}</a></li>)}</ul></>
        )}
        <p className="m-0">{entry.lastReviewed && <>Last checked {String(entry.lastReviewed).slice(0, 10)}. </>}<a className="underline underline-offset-4" href={`mailto:hello@r2bot.in?subject=${encodeURIComponent(`Mistake on: ${entry.title}`)}`}>Tell us about a mistake</a></p>
      </footer>
    </>
  )
}
