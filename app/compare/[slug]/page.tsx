// app/compare/[slug] — one structured comparison page per entry in COMPARISONS.
// Two-way and three-way comparisons share this template: a third column and a
// third "choose … when" card render only when `c` is set on the comparison.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import { Icon, type GlyphName } from '@/components/icons/Icon';
import { Chooser } from '@/components/compare/ChooserClient';
import { COMPARISONS, getComparison, type Comparison } from '@/lib/compare';
import { jsonldScript } from '@/lib/seo/jsonld';
import { authorRef } from '@/lib/author';
import InlineSignup from '@/components/InlineSignup';

export const revalidate = 86400;
export const dynamicParams = false;
const BASE = 'https://www.r2bot.in';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

/** Title ≤ 60 chars, description ≤ 155 chars — trimmed at a word boundary, never mid-word. */
function clamp(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:—-]+$/, '')}…`;
}

function seoTitle(c: Comparison): string {
  const suffix = ' — Which to Choose?';
  return clamp(c.title.length + suffix.length <= 60 ? `${c.title}${suffix}` : c.title, 60);
}

function seoDescription(c: Comparison): string {
  if (c.description) return clamp(c.description, 155);
  const names = c.c ? `${c.a} vs ${c.b} vs ${c.c}` : `${c.a} vs ${c.b}`;
  return clamp(`${names} compared on ${c.rows.length} aspects: ${c.rows.slice(0, 5).map((r) => r.aspect.toLowerCase()).join(', ')}. When to choose each, with sources.`, 155);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getComparison(slug);
  if (!c) return { title: 'Comparison not found' };
  const url = `${BASE}/compare/${c.slug}`;
  const title = seoTitle(c);
  const description = seoDescription(c);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, siteName: 'R2BOT', title: c.title, description: c.question },
  };
}

const LOOK: Record<string, GlyphName> = { 'lidar-vs-camera-slam': 'map', 'arduino-vs-esp32-vs-raspberry-pi': 'brain', 'spot-vs-unitree-go2-vs-anymal': 'dog' };

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = getComparison(slug);
  if (!c) notFound();

  const url = `${BASE}/compare/${c.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: c.title,
    description: seoDescription(c),
    url,
    mainEntityOfPage: url,
    dateModified: `${c.updated}T00:00:00.000Z`,
    author: authorRef(),
    publisher: { '@type': 'Organization', name: 'R2BOT', url: BASE },
    about: [{ '@type': 'Thing', name: c.a }, { '@type': 'Thing', name: c.b }, ...(c.c ? [{ '@type': 'Thing', name: c.c }] : [])],
    citation: c.sources.map((s) => s.url),
  };

  const names = [c.a, c.b, ...(c.c ? [c.c] : [])];
  const sides = [{ name: c.a, reasons: c.chooseA }, { name: c.b, reasons: c.chooseB }, ...(c.c && c.chooseC ? [{ name: c.c, reasons: c.chooseC }] : [])];

  return (
    <CopilotProvider>
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />
      <main id="main-content" className="r2-wrap pb-12 pt-24 sm:pt-28">
        <p className="m-0"><Link href="/compare" className="r2-link">All comparisons</Link></p>
        <header className="tp-top">
          <div>
            <h1 className="tp-title">{c.title}</h1>
            <p className="tp-lede">{c.question}</p>
            <a href="#choose" className="r2-btn r2-btn--primary mt-6">Help me choose</a>
          </div>
          <div className="tp-stage dark-zone" aria-hidden="true"><Icon name={LOOK[c.slug] ?? 'versus'} size="62%" live /></div>
        </header>

        <section className="pt-9 sm:pt-14">
          <h2 className="h-head !mb-4">The short answer</h2>
          <p className="r2-lede max-w-3xl !text-white">{c.oneLineAnswer}</p>
        </section>

        <section id="choose" className="scroll-mt-24 pt-9 sm:pt-14">
          <h2 className="h-head !mb-5">Which one is for you?</h2>
          <Chooser sides={sides} />
        </section>

        <section className="pt-9 sm:pt-14">
          <h2 className="h-head !mb-2">What is different</h2>
          <p className="r2-lede !mb-5">The stronger side is marked. Tap a line for the details.</p>
          {c.rows.map((r, n) => {
            const win = r.verdict === 'a' ? 0 : r.verdict === 'b' ? 1 : r.verdict === 'c' ? 2 : -1;
            return (
              <details key={r.aspect} className="tp-step cmp-row" open={n === 0 || undefined}>
                <summary><h3>{r.aspect}</h3><span className="cmp-win">{win < 0 ? 'Even' : names[win]}</span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <dl className={`m-0 grid gap-3 pb-6 ${names.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                  {[r.a, r.b, ...(c.c ? [r.c ?? 'Not published'] : [])].map((v, k) => <div key={names[k]} className={`cmp-cell ${k === win ? 'is-win' : ''}`}><dt className="font-semibold text-white">{names[k]}</dt><dd className="m-0 mt-1 text-slate-300">{v}</dd></div>)}
                </dl>
              </details>
            );
          })}
        </section>

        <section className="pt-9 sm:pt-14">
          <h2 className="h-head !mb-4">In a little more detail</h2>
          <p className="max-w-3xl text-lg text-slate-300">{c.summary}</p>
          {c.slug === 'lidar-vs-camera-slam' && <p className="max-w-3xl text-lg text-slate-300">Many larger robots do not choose. They carry lidar, cameras and an IMU, and mix them with <Link href="/atlas/concept/sensor-fusion" className="r2-link">sensor fusion</Link>, so that each one covers what another misses.</p>}
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-2.5 p-0">{c.related.map((r) => <li key={r.href}><Link href={r.href} className="r2-btn r2-btn--ghost">{r.label}</Link></li>)}</ul>
        </section>

        <div className="pt-6 sm:pt-14"><InlineSignup /></div>
        <footer className="pt-10 text-sm text-slate-400">
          <h2 className="m-0 text-base font-semibold text-white">Where this comes from</h2>
          <ul className="mb-4 mt-2 list-none space-y-1 p-0">{c.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.name}</a></li>)}</ul>
          <p className="m-0">Facts last checked {c.updated}. Prices change, so look at the maker’s page before you buy.</p>
        </footer>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
