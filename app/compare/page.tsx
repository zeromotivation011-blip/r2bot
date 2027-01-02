// app/compare/page.tsx — hub for every side-by-side comparison on the site.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import { Icon, IconTile, type GlyphName } from '@/components/icons/Icon';
import { COMPARISONS, BLOG_COMPARISONS } from '@/lib/compare';

export const revalidate = 86400;
const BASE = 'https://www.r2bot.in';

export const metadata: Metadata = {
  title: 'Robotics Comparisons — X vs Y, Decided With Evidence',
  description:
    'Lidar vs camera SLAM, Arduino vs ESP32 vs Raspberry Pi, DC vs servo vs stepper motors and more: side-by-side tables, when to choose which, and sources.',
  alternates: { canonical: `${BASE}/compare` },
};

const LOOK: Record<string, GlyphName> = {
  'lidar-vs-camera-slam': 'map', 'arduino-vs-esp32-vs-raspberry-pi': 'brain', 'spot-vs-unitree-go2-vs-anymal': 'dog',
  '/blog/arduino-vs-esp32-vs-raspberry-pi-for-robots': 'book', '/blog/motors-for-robots-dc-servo-stepper': 'bolt', '/blog/robotics-vs-automation-vs-ai': 'gear', '/blog/ai-vs-traditional-robot-programming': 'laptop',
};

export default function ComparePage() {
  const more = [...BLOG_COMPARISONS, { href: '/robots/compare', title: 'Any two robots, side by side' }];
  return (
    <CopilotProvider>
      <Nav />
      <main id="main-content" className="r2-wrap pb-12 pt-24 sm:pt-28">
        <h1 className="r2-display">Help me choose</h1>
        <p className="r2-lede mt-3">Tap what is true for you, and see which one fits. Every fact has a source.</p>
        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {COMPARISONS.map((c) => (
            <Link key={c.slug} href={`/compare/${c.slug}`} className="r2-card r2-card--interactive flex items-stretch overflow-hidden !p-0 lg:flex-col">
              <span className="dark-zone grid w-[32%] shrink-0 place-items-center bg-[#0E151E] lg:h-48 lg:w-full"><Icon name={LOOK[c.slug] ?? 'versus'} size={92} live /></span>
              <span className="p-5"><span className="block text-xl font-semibold leading-snug text-white">{c.question}</span><span className="mt-2 block text-slate-400">{[c.a, c.b, c.c].filter(Boolean).join(', ')}</span></span>
            </Link>
          ))}
        </div>
        <section className="pt-10 sm:pt-16">
          <h2 className="h-head !mb-5">More differences, explained</h2>
          <div className="m-tiles grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((b) => <Link key={b.href} href={b.href} className="r2-card r2-card--interactive flex h-full items-center gap-4 p-5"><IconTile name={LOOK[b.href] ?? 'versus'} className="shrink-0" /><span className="text-lg font-semibold leading-snug text-white">{b.title}</span></Link>)}
          </div>
        </section>
        <p className="mt-10 text-slate-400">Stuck between two things? <a className="r2-link" href="mailto:hello@r2bot.in?subject=Compare%20these">Ask us to compare them.</a></p>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
