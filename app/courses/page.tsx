import type { Metadata } from 'next'
import Link from 'next/link'
import { listPublishedCourses, totalMinutes, hasVideo } from '@/lib/courses'
import JourneyClient from './JourneyClient'
import { jsonldScript } from '@/lib/seo/jsonld'
import { HREFLANG_COURSES } from '@/lib/hreflang'

export const revalidate = 86400
const BASE = 'https://www.r2bot.in'

export const metadata: Metadata = {
  title: 'R2BOT Academy: 10 Free Robotics Courses with Certificates',
  description: 'Ten free robotics courses in order: foundations, build a robot, robot arms, vision, intelligence, movie robots vs real robots, humanoids, robots at home, robots that explore, and how robots really work. Short videos, quizzes and certificates.',
  alternates: { canonical: `${BASE}/courses`, languages: HREFLANG_COURSES },
}

export default function CoursesPage() {
  const courses = listPublishedCourses()
  // State the real numbers at the top. "Every lesson is a short video" read as
  // though all fifty existed; a visitor only found out course by course.
  const videosReady = courses.reduce((n, c) => n + c.lessons.filter(hasVideo).length, 0)
  const lessonsTotal = courses.reduce((n, c) => n + c.lessons.length, 0)
  return (
    <main className="max-w-5xl mx-auto px-5 pb-14 pt-28">
      <h1 className="r2-display">{courses.length} free courses, from zero to your own robot design</h1>
      <p className="r2-lede">Four-minute videos, a quick quiz after each one, and a certificate at the end of every course.</p>
      <p className="mt-4 text-base text-slate-300"><strong className="text-white">{videosReady} of {lessonsTotal} videos are ready.</strong> The rest are being recorded.</p>
      <nav aria-label="Other ways to learn" className="m-row m-row--small mt-6 flex flex-wrap gap-3 max-sm:[&>a]:!basis-auto max-sm:[&>a]:whitespace-nowrap">
        <Link href="/learn/how-a-drone-hovers" className="r2-btn r2-btn--ghost">Try a 5-minute lesson first</Link>
        <Link href="/diagnostic" className="r2-btn r2-btn--ghost">Find my level</Link>
        <Link href="/shorts" className="r2-btn r2-btn--ghost">1-minute lessons</Link>
        <Link href="/build" className="r2-btn r2-btn--ghost">Build a robot</Link>
      </nav>
      {courses.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 p-8 text-gray-300">
          <h2 className="text-xl font-bold text-white">First course is being recorded</h2>
          <p className="mt-2">Meanwhile, start with the free <Link href="/academy" className="r2-link">Academy tracks</Link> or the <Link href="/atlas" className="r2-link">Atlas</Link>.</p>
        </div>
      ) : (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript({
            '@context': 'https://schema.org', '@type': 'ItemList', name: 'R2BOT free robotics course path',
            // Only courses with a video: the other two are noindex, and
            // advertising a noindex URL in schema is a contradiction.
            itemListElement: courses
              .filter((c) => c.lessons.some(hasVideo))
              .map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE}/courses/${c.slug}`, name: c.title })),
          }) }} />
          <JourneyClient courses={courses.map((c, i) => ({
            slug: c.slug, title: c.title, tagline: c.tagline ?? c.description, level: c.levelLabel ?? c.level, order: c.order ?? i + 1,
            lessons: c.lessons.length, videosReady: c.lessons.filter(hasVideo).length, minutes: totalMinutes(c),
            prerequisites: c.prerequisites ?? 'None',
          }))} />
        </>
      )}
      <p className="r2-meta" style={{ marginTop: '3rem' }}>Prefer to explore on your own? Try the <Link href="/atlas" className="r2-link">Atlas</Link>, the <Link href="/academy" className="r2-link">Academy tracks</Link> or the <Link href="/visualizer" className="r2-link">simulators</Link>.</p>
    </main>
  )
}
