import Link from 'next/link'
import { DroneHover } from '@/components/journey/DroneHover'
import { COMPONENTS } from '@/components/visualizer/simulator-components'
import { HindiSimulatorText } from '@/components/visualizer/HindiSimulatorText'
import { LESSONS, lessonPath, type LessonData } from '@/lib/lessons'
import { ClearVote } from '@/components/play/ClearVote'
import { MotionStory } from '@/components/motion/MotionStory'
import { STORIES, type StoryId } from '@/lib/motion-stories'
import { IconTile } from '@/components/icons/Icon'
import { PATH_ICON } from '@/lib/topic-icons'
import { jsonldScript } from '@/lib/seo/jsonld'
import { CommandGame } from './CommandGame'
import { Quiz } from './Quiz'

const BASE = 'https://www.r2bot.in'
const L = {
  en: { step: ['What is a robot?', 'How does it move?', 'How does it sense?', 'How does it decide?', 'Write your own commands'], of: 'Step', other: 'हिन्दी में पढ़ें', life: 'You already do this', what: 'What just happened', uses: 'With it and without it', check: 'Check yourself', more: 'Go further', sources: 'Sources' },
  hi: { step: ['रोबोट क्या होता है?', 'वह चलता कैसे है?', 'वह महसूस कैसे करता है?', 'वह फ़ैसला कैसे करता है?', 'अपनी कमांड लिखिए'], of: 'कदम', other: 'Read in English', life: 'यह तो आप रोज़ करते हैं', what: 'अभी क्या हुआ', uses: 'इसके साथ और इसके बिना', check: 'खुद को जाँचिए', more: 'और जानिए', sources: 'स्रोत' },
} as const

function Tool({ tool, lang }: { tool: LessonData['tool']; lang: 'en' | 'hi' }) {
  const box = 'dark-zone rounded-2xl bg-[#0E151E] p-3 sm:p-5'
  if (tool === 'drone') return <div className={box}><DroneHover lang={lang} /></div>
  if (tool === 'commands') return <div className={box}><CommandGame lang={lang} /></div>
  const Sim = COMPONENTS[tool === 'distance' ? 'distance-sensor' : tool]
  return lang === 'hi' ? <div className={box}><HindiSimulatorText><Sim /></HindiSimulatorText></div> : <div className={box}><Sim /></div>
}

export function Lesson({ lesson, lang }: { lesson: LessonData; lang: 'en' | 'hi' }) {
  const t = lesson[lang]
  const l = L[lang]
  const otherLang = lang === 'en' ? 'hi' : 'en'
  const h = 'r2-h2'
  return (
    <main id="main-content" lang={lang} className="pb-16 pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript({
        '@context': 'https://schema.org', '@type': 'LearningResource', name: t.title, description: t.description, url: BASE + lessonPath(lesson.slug, lang),
        inLanguage: lang, isAccessibleForFree: true, educationalLevel: 'Beginner', learningResourceType: 'Interactive lesson', teaches: lesson.teaches,
        datePublished: '2027-01-02', dateModified: '2027-01-02', author: { '@type': 'Organization', name: 'R2BOT', url: BASE }, citation: lesson.sources.map((s) => s[1]),
      }) }} />
      <article className="r2-wrap r2-wrap--narrow r2-flow text-lg leading-relaxed text-slate-300">
        <div className="r2-meta flex flex-wrap items-center justify-between gap-3">
          <ol className="r2-steps" aria-label={`${l.of} ${lesson.step} / ${LESSONS.length}`}>
            {LESSONS.map((x) => (
              <li key={x.slug}><Link href={lessonPath(x.slug, lang)} aria-label={`${x.step}. ${l.step[x.step - 1]}`} aria-current={x.slug === lesson.slug ? 'step' : undefined}>{x.step}</Link></li>
            ))}
          </ol>
          <Link href={lessonPath(lesson.slug, otherLang)} className="r2-link" lang={otherLang}>{l.other}</Link>
        </div>
        <div className="flex items-center gap-5"><IconTile name={PATH_ICON[lesson.step - 1]} size={72} /><h1 className="r2-h1">{t.title}</h1></div>
        <p className="text-xl text-slate-100">{t.answer}</p>
        {lesson.slug in STORIES && <MotionStory id={lesson.slug as StoryId} lang={lang} />}
        <h2 className={h}>{l.life}</h2>
        <p>{t.example}</p>
        <h2 className={h}>{t.tryTitle}</h2>
        <Tool tool={lesson.tool} lang={lang} />
        <p className="text-base text-slate-400">{t.stuck}</p>
        <h2 className={h}>{l.what}</h2>
        {t.words.map(([k, v]) => <p key={k}><strong className="text-slate-100">{k}.</strong> {v}</p>)}
        <h2 className={h}>{t.nameTitle}</h2>
        <p>{t.name}</p>
        <h2 className={h}>{l.uses}</h2>
        <p className="text-emerald-300">{t.withIt}</p>
        <p className="text-amber-300">{t.without}</p>
        <h2 className={h}>{l.check}</h2>
        <Quiz quiz={t.quiz} pathStep={lesson.slug} />
        <ClearVote lang={lang} />
        <p><Link href={t.nextHref} className="r2-btn r2-btn--primary">{t.next}</Link></p>
        <h2 className={h}>{l.more}</h2>
        <ul className="pl-5">{t.more.map(([label, href]) => <li key={href}><Link href={href} className="r2-link">{label}</Link></li>)}</ul>
        <p className="r2-meta mt-12">{t.note}</p>
        <p className="r2-meta">{l.sources}: {lesson.sources.map(([name, url], i) => <span key={url}>{i > 0 && '; '}<a href={url} className="r2-link" target="_blank" rel="noopener">{name}</a></span>)}</p>
      </article>
    </main>
  )
}
