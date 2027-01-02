// The robot words page: a guessing game, a wall of pictures, then a search over
// every topic. It replaced an A to Z list of 11,000 words on 2 January 2027.
import type { Metadata } from 'next';
import { getAllAtlasEntries, type AtlasEntry } from '@/lib/atlas';
import { ATLAS_BUCKET_BY_SLUG, resolveBucket } from '@/lib/atlas-buckets';
import { words } from '@/lib/words';
import { RobotWords } from '@/components/words/RobotWords';
import { FindWord } from '@/components/words/FindWord';
import { Nav } from '@/components/Nav';
import { CopilotProvider } from '@/components/CopilotProvider';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { jsonldScript } from '@/lib/seo/jsonld';
import { pageUpdated } from '@/lib/content-dates';

export const revalidate = 86400;

const BASE = 'https://www.r2bot.in';

export const metadata: Metadata = {
  title: 'Robotics Glossary: Learn Robot Words With Pictures and a Game',
  description:
    'Robot words made easy: guess them from pictures, flip a card for the meaning, and find 440 robotics terms from actuator to ZMP, each with a plain explanation.',
  alternates: { canonical: `${BASE}/glossary` },
  openGraph: {
    type: 'website',
    url: `${BASE}/glossary`,
    siteName: 'R2BOT',
    title: 'Robot words, in pictures',
    description: 'Guess the word from the picture, then find any of 440 robotics terms.',
  },
};

function firstSentence(s: string): string {
  const t = s.trim();
  const m = /^(.{40,160}?[.!?])(\s|$)/.exec(t);
  return (m ? m[1] : t.length > 150 ? `${t.slice(0, 147).trimEnd()}…` : t);
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** One HTML string per group: 440 links as React elements would be sent twice. */
const links = (list: AtlasEntry[]) => list.map((e) => `<a href="/atlas/concept/${esc(e.slug)}">${esc(e.title)}</a>`).join('');

export default function GlossaryPage() {
  const entries = getAllAtlasEntries()
    .filter((e) => e.type === 'concept' && e.summary.trim())
    .sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));

  const inGroup = new Map<string, AtlasEntry[]>();
  for (const e of entries) { const k = resolveBucket(e) ?? 'other'; inGroup.set(k, [...(inGroup.get(k) ?? []), e]); }
  const groups = [...inGroup].map(([k, list]) => ({ name: ATLAS_BUCKET_BY_SLUG.get(k)?.label ?? 'More words', list })).sort((a, b) => b.list.length - a.list.length);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${BASE}/glossary`,
    name: 'R2BOT Robotics Glossary',
    description: metadata.description,
    url: `${BASE}/glossary`,
    dateModified: pageUpdated('/glossary').toISOString(),
    hasDefinedTerm: entries.slice(0, 60).map((e) => ({
      '@type': 'DefinedTerm',
      name: e.title,
      description: firstSentence(e.summary),
      url: `${BASE}/atlas/concept/${e.slug}`,
    })),
  };

  return (
    <CopilotProvider>
      <Nav />
      <main id="main-content" className="r2-wrap pb-20 pt-28">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />
        <h1 className="r2-display m-0">Robot words, without the headache</h1>
        <p className="r2-lede !mb-8">Six pictures, six guesses. You will know more words than when you came.</p>
        <RobotWords words={words('en')} lang="en" />
        <section className="pt-16">
          <h2 className="h-head">Looking for one word?</h2>
          <FindWord>
            {groups.map((g) => (
              <details key={g.name} className="wd-group"><summary>{g.name}<span>{g.list.length}</span></summary><div dangerouslySetInnerHTML={{ __html: links(g.list) }} /></details>
            ))}
          </FindWord>
        </section>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
