import Link from 'next/link'
import { AUTHOR } from '@/lib/author'

/**
 * The site footer, as a server component so every page can carry it.
 *
 * There was no shared footer: the homepage defined its own inside HomeClient
 * and nothing else had one. Combined with ~40 pages that also had no nav, a
 * visitor landing on a Quick Lesson from YouTube had no route into the rest of
 * the site at all except links inside the prose.
 *
 * Also where the surfaces that are real but not nav-worthy live — the Lab and
 * the Showcase while they are still empty, and the language versions.
 *
 * Mounted in app/layout.tsx, not in SiteChrome: pages that render their own
 * <Nav /> (Atlas, news, the blog, the visualizer, the playground) could not be
 * wrapped in SiteChrome without getting two headers, so they had no footer at
 * all — the whole reference side of the site ended in a dead stop.
 */

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: 'Learn',
    links: [
      { label: 'Academy: free courses', href: '/courses' },
      { label: '1-minute lessons', href: '/shorts' },
      { label: 'Written lessons', href: '/academy' },
      { label: 'Robot projects', href: '/build' },
      { label: 'For you: your next step', href: '/for-you' },
      { label: 'Find my level', href: '/diagnostic' },
      { label: 'Kids', href: '/kids' },
    ],
  },
  {
    heading: 'Reference',
    links: [
      { label: 'Explore everything', href: '/explore' },
      { label: 'Topics A to Z', href: '/atlas' },
      { label: 'Glossary A–Z', href: '/glossary' },
      { label: 'ROS 2 cheat sheet', href: '/learn/ros2-cheatsheet' },
      { label: 'Compare', href: '/compare' },
      { label: 'AI + Robotics', href: '/ai-robotics' },
      { label: 'Robots', href: '/robots' },
      { label: 'Simulators', href: '/visualizer' },
    ],
  },
  {
    heading: 'Discover',
    links: [
      { label: 'News', href: '/news' },
      { label: 'Weekly brief', href: '/news/weekly/2027-01-02' },
      { label: 'Robotics in India', href: '/india' },
      { label: 'Lens', href: '/lens' },
      { label: 'History of robots', href: '/history' },
      { label: 'Blog', href: '/blog' },
      { label: 'Robotics in daily life', href: '/daily-life' },
      { label: 'Career paths', href: '/careers' },
    ],
  },
  {
    heading: 'More',
    links: [
      { label: 'Get the app', href: '/app' },
      { label: 'For teachers', href: '/teachers' },
      { label: 'Sources we cite', href: '/sources' },
    ],
  },
  {
    heading: 'R2BOT',
    links: [
      { label: 'About', href: '/about' },
      { label: 'How this is written', href: '/about/how-this-is-written' },
      { label: 'Mission', href: '/mission' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
]

const LANGUAGES = [
  { label: 'English', href: '/' },
  { label: 'हिंदी', href: '/hi' },
]

export function SiteFooter() {
  return (
    <footer className="site-footer mt-10 sm:mt-20 border-t border-white/10 bg-[var(--void)]">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:py-12">
        <div className="mb-4 max-w-sm sm:mb-10">
          <p className="text-2xl font-black text-white">
            R<span className="text-[#B3470E]">2</span>BOT
          </p>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            ROBOT, decoded — for the world. From your first concept to job-ready.
          </p>
        </div>

        <div className="sm:hidden">
          {COLUMNS.map((col) => (
            <details key={col.heading} className="group border-b border-white/10">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between text-lg font-semibold text-white [&::-webkit-details-marker]:hidden">{col.heading}<span aria-hidden="true" className="text-2xl font-normal text-gray-500 transition-transform group-open:rotate-45">+</span></summary>
              <ul className="grid grid-cols-2 gap-x-4 pb-4">{col.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="inline-flex min-h-[44px] items-center text-gray-400">{l.label}</Link></li>)}</ul>
            </details>
          ))}
        </div>

        <div className="hidden gap-8 sm:grid sm:grid-cols-3 lg:grid-cols-5">
          {COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                {col.heading}
              </h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-[32px] items-center text-sm text-gray-400 hover:text-amber-400"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6">
          <p className="text-sm text-gray-500">
            Robotics, in plain English. Free, and written by one person.
          </p>
          <nav aria-label="Language" className="flex flex-wrap gap-3">
            {LANGUAGES.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-gray-400 hover:text-amber-400">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex gap-4">
            <a
              href="https://www.youtube.com/channel/UCkqlyCeLtTpT_j6Q-3NFxww"
              target="_blank"
              rel="noopener"
              className="text-sm text-gray-400 hover:text-amber-400"
            >
              YouTube
            </a>
            <a
              href="https://www.instagram.com/r2bot.in"
              target="_blank"
              rel="noopener"
              className="text-sm text-gray-400 hover:text-amber-400"
            >
              Instagram
            </a>
            <a href={`mailto:${AUTHOR.email}`} className="text-sm text-gray-400 hover:text-amber-400">
              Contact
            </a>
          </div>
        </div>

        <p className="mt-6 text-xs text-gray-600">
          © R2BOT. Everything here is free to read and free to use in a classroom.
        </p>
      </div>
    </footer>
  )
}
