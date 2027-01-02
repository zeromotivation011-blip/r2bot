import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import { LessonHeader, LessonFooter } from '@/components/LessonChrome';
import InlineSignup from '@/components/InlineSignup';
import { LessonPdfButton, LessonBookmarkButton } from '@/components/academy/LessonExtras';
import { Icon, IconTile } from '@/components/icons/Icon';
import { MotionStory } from '@/components/motion/MotionStory';
import { TopicSteps } from '@/components/topic/TopicSteps';
import { QuickCheck } from '@/components/topic/QuickCheck';
import { COMPONENTS } from '@/components/visualizer/simulator-components';
import { WhenVisible } from '@/components/visuals/WhenVisible';
import type { AcademyLesson } from '@/lib/academy';
import { getLessonsForTrack, trackLabel, isoDuration } from '@/lib/academy';
import { LESSON_LOOK } from '@/lib/academy-look';
import { SIMULATORS } from '@/lib/simulators';
import { topicIcon, topicSections } from '@/lib/topic-look';
import { jsonldScript } from '@/lib/seo/jsonld';

// Guarded so Course JSON-LD never advertises the *.vercel.app preview domain.
const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

/** "- [Lidar](/atlas/concept/lidar) — text" lines of the "Go deeper" part, as cards. */
function deeper(body: string) {
  return [...body.matchAll(/^- \[([^\]]+)\]\((\/atlas\/concept\/([\w-]+))\)/gm)].slice(0, 3).map(([, title, href, slug]) => ({ title, href, slug }));
}

/**
 * A written lesson, built the way a topic page is: a picture and one sentence,
 * something to try, short parts opened one at a time, then questions.
 * All the words are in the page's HTML, closed or not.
 */
export function AcademyLessonView({ lesson }: { lesson: AcademyLesson }) {
  const all = getLessonsForTrack(lesson.track);
  const idx = all.findIndex((l) => l.slug === lesson.slug);
  const next = idx >= 0 ? all[idx + 1] : undefined;
  const nextHref = next && `/academy/${next.track}/${next.slug}`;
  const look = LESSON_LOOK[`${lesson.track}/${lesson.slug}`];
  const sim = look?.sim && SIMULATORS.find((s) => s.id === look.sim);
  const Sim = look?.sim && COMPONENTS[look.sim];

  const { intro, sections } = topicSections(lesson.body);
  const links = deeper(sections.find((s) => /^go deeper/i.test(s.title))?.body ?? '');
  const parts = sections.filter((s) => !/^go deeper/i.test(s.title));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title,
    description: lesson.description,
    educationalLevel: lesson.track,
    timeRequired: isoDuration(lesson.estimated_minutes),
    inLanguage: 'en',
    url: `${BASE_URL}/academy/${lesson.track}/${lesson.slug}`,
    publisher: { '@type': 'Organization', name: 'R2BOT', url: BASE_URL },
    learningResourceType: 'Lesson',
    keywords: (lesson.atlas_links ?? []).join(', '),
  };
  const Md = ({ children }: { children: string }) => <div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: (p) => <div className="overflow-x-auto"><table>{p.children}</table></div> }}>{children}</ReactMarkdown></div>;

  return (
    <CopilotProvider>
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />

      <main id="main-content" className="academy-lesson r2-wrap pb-12 pt-24 sm:pt-28">
        <LessonHeader track={lesson.track} lessonSlug={lesson.slug} lessonTitle={lesson.title} />

        <header className="tp-top">
          <div>
            <p className="m-0 text-base text-slate-400">Lesson {lesson.lesson} of {all.length}{lesson.estimated_minutes ? `, about ${lesson.estimated_minutes} minutes` : ''}</p>
            <h1 className="tp-title mt-2">{lesson.title}</h1>
            <p className="tp-lede">{lesson.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={sim ? '#try' : '#lesson-body'} className="r2-btn r2-btn--primary">{sim ? 'Try it yourself' : 'Start'}</a>
              <LessonBookmarkButton track={lesson.track} slug={lesson.slug} title={lesson.title} />
            </div>
          </div>
          {look?.film ? <MotionStory id={look.film} lang="en" /> : <div className="tp-stage dark-zone" aria-hidden="true"><Icon name={look?.icon ?? 'cap'} size="62%" live /></div>}
        </header>

        {sim && Sim && (
          <section id="try" className="scroll-mt-24 pt-9 sm:pt-14">
            <h2 className="h-head">Try it: {sim.title}</h2>
            <p className="r2-lede !mb-6 mt-2">{sim.blurb}</p>
            <div className="dark-zone rounded-3xl bg-[#0E151E] p-3 sm:p-6"><WhenVisible height={420} placeholder={<p className="m-0 text-slate-400">Getting it ready</p>}><Sim /></WhenVisible></div>
          </section>
        )}

        <section id="lesson-body" className="scroll-mt-24 pt-9 sm:pt-14">
          {intro && <div className="mb-6 max-w-[44rem] text-lg"><Md>{intro}</Md></div>}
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

        {look && <section className="pt-9 sm:pt-14"><h2 className="h-head !mb-6">Did it click?</h2><QuickCheck items={look.quiz} /></section>}

        <LessonFooter track={lesson.track} lessonSlug={lesson.slug} lessonTitle={lesson.title} nextHref={nextHref} />

        {next && nextHref && (
          <Link href={nextHref} className="r2-card r2-card--interactive mt-6 flex items-center gap-4 p-5">
            <IconTile name={LESSON_LOOK[`${next.track}/${next.slug}`]?.icon ?? 'cap'} />
            <span><span className="block text-slate-400">Next lesson</span><span className="block text-xl font-semibold text-white">{next.title}</span></span>
          </Link>
        )}

        {links.length > 0 && (
          <section className="pt-9 sm:pt-14">
            <h2 className="h-head !mb-6">Look closer</h2>
            <div className="m-tiles grid gap-4 sm:grid-cols-3">
              {links.map((l) => <Link key={l.href} href={l.href} className="r2-card r2-card--interactive flex items-center gap-4 p-5"><IconTile name={topicIcon('concept', l.slug)} /><span className="text-lg font-semibold text-white">{l.title}</span></Link>)}
            </div>
          </section>
        )}

        {/* The ask comes after the lesson, not before. */}
        <div className="pt-6 sm:pt-14"><InlineSignup /></div>

        <footer className="pt-10 text-sm text-slate-400">
          {lesson.sources.length > 0 && (
            <><h2 className="m-0 text-base font-semibold text-white">Where this comes from</h2>
              <ul className="mb-4 mt-2 list-none space-y-1 p-0">{lesson.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.name}</a></li>)}</ul></>
          )}
          <div className="flex flex-wrap items-center gap-4"><LessonPdfButton /><Link href={`/academy/${lesson.track}`} className="underline underline-offset-4">All lessons in {trackLabel(lesson.track)}</Link></div>
        </footer>
      </main>

      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
