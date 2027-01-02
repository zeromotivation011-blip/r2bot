import { SEO_OVERRIDES } from '@/lib/seo-overrides';
import { jsonldScript } from '@/lib/seo/jsonld';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Components } from 'react-markdown';
import {
  getAllAtlasEntries,
  getRelatedEntries,
  typeLabel,
  type AtlasType,
} from '@/lib/atlas';
import { getAtlasEntryMerged, getAllAtlasEntriesMerged } from '@/lib/atlas-db';

// Content-Manager edits refresh their page on demand (revalidatePath in /api/admin/atlas).
// The daily timer is only a safety net: a 5-minute timer across ~490 pages burned the
// Vercel Hobby ISR-write quota (361K/200K in 30 days).
export const revalidate = 86400;
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider, CopilotContextBinder } from '@/components/CopilotProvider';
import { TopicView } from '@/components/topic/TopicView';
import { Breadcrumbs, type Crumb } from '@/components/Breadcrumbs';
import { ReadingProgress } from '@/components/ReadingProgress';
import { BackToTop } from '@/components/BackToTop';
import { AtlasLinkTooltips } from '@/components/AtlasLinkTooltips';
import { Quiz, type QuizQuestion } from '@/components/atlas/Quiz';
import { AtlasDiagram, type DiagramSpec } from '@/components/atlas/AtlasDiagram';
import { quickLessonForAtlas, ATLAS_ROBOT_CANONICAL } from '@/lib/canonical-map';
import { authorRef } from '@/lib/author';
import { atlasHreflang } from '@/lib/hreflang';
import { ATLAS_LANG_META, atlasPath, translationLangs } from '@/lib/atlas-i18n';

import { RecentlyViewedTracker } from '@/components/RecentlyViewedTracker';
import { KeyboardShortcuts } from '@/components/KeyboardShortcuts';
import { PageViewTracker } from '@/components/PageViewTracker';
import { AtlasDiscussion } from '@/components/atlas/AtlasDiscussion';

type Params = { type: AtlasType; slug: string };

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

export async function generateStaticParams() {
  return (await getAllAtlasEntriesMerged()).map((e) => ({ type: e.type, slug: e.slug }));
}

function clampDescription(s: string): string {
  const t = (s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= 160) return t;
  const cut = t.slice(0, 157);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

export async function generateMetadata(
  { params }: { params: Promise<Params> },
): Promise<Metadata> {
  const { type, slug } = await params;
  const entry = await getAtlasEntryMerged(type, slug);
  if (!entry) return { title: 'Not found · Atlas' };
  const canonical = `${BASE_URL}/atlas/${type}/${slug}`;

  // SEO title: target real search intent ("[concept] explained") instead of the
  // bare term. This is exactly the query pattern CLAUDE.md wants Atlas to own —
  // "X explained", "how X works" — and it captures far more long-tail traffic
  // than the raw entry name. The visible <h1> stays the clean term; only the
  // <title>/OG string changes. We skip the suffix for entries whose title is
  // already a phrase (company/robot names, or titles that already say
  // "Explained"/"How"/a question) so we never produce awkward doubled titles.
  const rawTitle = entry.title.trim();
  const alreadyIntentful = /(explained|how |what |guide|\?|:)/i.test(rawTitle);
  const suffix = ' Explained — How It Works';
  const override = SEO_OVERRIDES[`/atlas/${type}/${slug}`];
  const description = override?.description ?? clampDescription(entry.summary);
  const seoTitle = override?.title ?? (
    type === 'concept' && !alreadyIntentful && (rawTitle.length + suffix.length) <= 60
      ? `${rawTitle} Explained — How It Works`
      : type === 'concept' && !alreadyIntentful
        ? `${rawTitle} Explained`
        : rawTitle
  );

  return {
    title: seoTitle,
    description,
    // hreflang only when a reviewed translation exists (lib/atlas-i18n.ts).
    alternates: { canonical, languages: atlasHreflang(type, slug) },
    openGraph: {
      title: `${seoTitle} | R2BOT`,
      description: override?.description ?? entry.summary,
      url: canonical,
      type: 'article',
    },
  };
}

// Shared by both halves of a split body (see splitBeforeFaq).
const mdComponents: Components = {
  // The page already renders the entry title as the one <h1>.
  // 143 entries also start their body with "# Title", which
  // produced a second <h1>; drop it so each page has exactly one.
  h1: () => null,
  code(props) {
    const { className, children } = props as { className?: string; children?: React.ReactNode };
    if (/language-quiz/.exec(className || '')) {
      try {
        const raw = String(children).trim();
        const questions = JSON.parse(raw) as QuizQuestion[];
        return <Quiz questions={questions} />;
      } catch {
        return <code className={className}>{children}</code>;
      }
    }
    if (/language-diagram/.exec(className || '')) {
      try {
        const raw = String(children).trim();
        const spec = JSON.parse(raw) as DiagramSpec;
        return <AtlasDiagram spec={spec} />;
      } catch {
        return <code className={className}>{children}</code>;
      }
    }
    return <code className={className}>{children}</code>;
  },
};

/**
 * Pull Q&A out of an entry body for FAQPage JSON-LD.
 *
 * Two formats, because the Atlas has two.
 *
 * The original only understood a "Check your understanding" section with
 * `**1.**`-numbered items, and then guessed where the question ended by
 * splitting on the first full stop — which fired on 6 of 475 entries and
 * produced a mangled pair when it did. Entries written to the current
 * standard use a `## Common questions` (or `## FAQ`) section with `###`
 * headings, which needs no guessing: the heading is the question and the
 * prose under it is the answer.
 *
 * Both are supported so the older entries keep working and nothing has to be
 * rewritten to earn the markup.
 */
function extractFAQItems(body: string): Array<{ q: string; a: string }> {
  const out: Array<{ q: string; a: string }> = [];

  // Preferred: a "## Common questions" / "## FAQ" section with ### questions.
  //
  // Done with indexes rather than one regex on purpose. The obvious pattern —
  // /^## faq$([\s\S]*?)(?=^## |$)/im — looks right and silently captures
  // nothing, because under the `m` flag the `$` in that lookahead matches at
  // the end of the very first line, so the lazy body stops immediately. That
  // bug shipped once already and was invisible: no error, just no schema.
  const heading = body.match(/^##[ \t]+(?:common questions|frequently asked questions|faq)[ \t]*$/im);
  if (heading?.index !== undefined) {
    const after = body.slice(heading.index + heading[0].length);
    const nextH2 = after.search(/\n##[ \t]+/);
    const section = nextH2 === -1 ? after : after.slice(0, nextH2);

    const parts = section.split(/^###[ \t]+/m).slice(1);
    for (const part of parts) {
      const nl = part.indexOf('\n');
      const q = (nl === -1 ? part : part.slice(0, nl)).trim();
      const a = (nl === -1 ? '' : part.slice(nl))
        .replace(/^\s*[-*]\s+/gm, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (q.length > 5 && a.length > 10) out.push({ q, a });
    }
  }
  if (out.length > 0) return out;

  // Legacy: "Check your understanding" with **1.**-numbered items.
  const idx = body.toLowerCase().indexOf('check your understanding');
  if (idx === -1) return [];
  const section = body.slice(idx).split(/^---\s*$/m)[0] ?? '';
  const matches = [
    ...section.matchAll(/\*\*\d+\.\*\*\s*([\s\S]+?)(?=\*\*\d+\.\*\*|\n---|\n$|$)/g),
  ];
  return matches
    .map((m) => {
      const text = m[1].trim();
      const sentences = text.split(/(?<=[.?!])\s+/);
      const q = sentences.shift() ?? text;
      const a = sentences.join(' ').trim();
      return { q, a: a || 'See the lesson body for the full answer.' };
    })
    .filter((qa) => qa.q.length > 5);
}

export default async function AtlasEntryPage(
  { params }: { params: Promise<Params> },
) {
  const { type, slug } = await params;
  const entry = await getAtlasEntryMerged(type, slug);
  if (!entry) notFound();

  const related = getRelatedEntries(entry, 3);
  const allEntries = getAllAtlasEntries();
  const bySlug = new Map(allEntries.map((e) => [e.slug, e]));

  // slug→summary for the hover tooltips on /atlas/* links inside the body.
  // Only the entries this page actually links to: the body's markdown links,
  // plus related / seeAlso / prerequisites. The map used to hold all 500+
  // summaries (~106 KB) on every page, for links that were never there.
  const linkedSlugs = new Set<string>();
  for (const m of entry.body.matchAll(/\/atlas\/[a-z-]+\/([a-z0-9-]+)/g)) linkedSlugs.add(m[1]);
  for (const r of related) linkedSlugs.add(r.slug);
  for (const s of entry.seeAlso ?? []) linkedSlugs.add(s);
  for (const s of entry.relatedTerms ?? []) linkedSlugs.add(s);
  for (const s of entry.prerequisites ?? []) linkedSlugs.add(s);
  const summaries: Record<string, string> = {};
  for (const s of linkedSlugs) {
    const e = bySlug.get(s);
    if (e?.summary) summaries[s] = e.summary;
  }

  const canonical = `${BASE_URL}/atlas/${type}/${slug}`;
  // Reviewed translations of this entry: shown as visible links, so each
  // translated page has an inbound link and readers can find it.
  const translations = translationLangs(type, slug);
  const faqItems = extractFAQItems(entry.body);
  // The 60-second video lesson on the same idea, if one exists. Twelve Quick
  // Lessons share a slug with an Atlas concept; linking them makes two pages on
  // one topic complementary (definition vs. demonstration) instead of rivals.
  const quickLesson = quickLessonForAtlas(type, slug);

  // Trail label for breadcrumbs.
  const catLabel = entry.category ? entry.category.replace(/-/g, ' ') : typeLabel(type);
  const trail: Crumb[] = [
    { label: 'Topics', href: '/atlas' },
    { label: catLabel, href: '/atlas' },
    { label: entry.title },
  ];

  // Schema.org JSON-LD. Concepts are a DefinedTerm in the Atlas term set;
  // every entry is also a TechArticle so the page carries headline, author,
  // publisher and dateModified where search engines look for them.
  const schema: Record<string, unknown> | null =
    type === 'concept'
      ? {
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: entry.title,
          description: entry.summary,
          url: canonical,
          inDefinedTermSet: {
            '@type': 'DefinedTermSet',
            name: 'R2BOT Robotics Atlas',
            url: `${BASE_URL}/atlas`,
          },
        }
      : null;

  const articleSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: entry.title,
    description: entry.summary,
    ...(entry.lastReviewed ? { dateModified: entry.lastReviewed } : {}),
    author: authorRef(),
    publisher: { '@type': 'Organization', name: 'R2BOT', url: BASE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    url: canonical,
  };

  const faqSchema =
    faqItems.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqItems.map((qa) => ({
            '@type': 'Question',
            name: qa.q.replace(/[*_]/g, '').trim(),
            acceptedAnswer: {
              '@type': 'Answer',
              text: qa.a.replace(/[*_]/g, '').trim(),
            },
          })),
        }
      : null;

  return (
    <CopilotProvider>
      <ReadingProgress />
      <Nav />
      <KeyboardShortcuts />
      <PageViewTracker contentType="atlas" contentSlug={`${type}/${slug}`} />
      <CopilotContextBinder context={{ title: entry.title, summary: entry.summary, kind: 'atlas' }} />
      <RecentlyViewedTracker type={type} slug={slug} title={entry.title} />
      <AtlasLinkTooltips targetSelector="#atlas-body" summaries={summaries} />

      {/* BreadcrumbList JSON-LD comes from <Breadcrumbs> below — one node per page. */}
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonldScript(schema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonldScript(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonldScript(faqSchema) }}
        />
      )}

      {/* <main>, not <article>: the skip target was here but the page had no
          main landmark, so `landmark-one-main` failed on all 512 Atlas entries. */}
      <main id="main-content" style={{ paddingTop: 112, paddingBottom: 100, position: 'relative', zIndex: 2 }}>
        <div className="r2-wrap" style={{ maxWidth: 1080 }}>
          <Breadcrumbs trail={trail} />
          <TopicView
            entry={entry}
            md={mdComponents}
            lesson={quickLesson ? { title: quickLesson.title, href: quickLesson.href } : null}
            related={related.slice(0, 3).map((r) => ({
              href: r.type === 'robot' && ATLAS_ROBOT_CANONICAL[r.slug] ? `/robots/${ATLAS_ROBOT_CANONICAL[r.slug]}` : `/atlas/${r.type}/${r.slug}`,
              title: r.title, type: r.type, slug: r.slug, summary: r.summary.length > 100 ? `${r.summary.slice(0, 97).trimEnd()}…` : r.summary,
            }))}
            translations={translations.length > 0 && (
              <p className="mt-5 flex flex-wrap items-center gap-x-4 text-sm text-slate-400">
                <span>Also in</span>
                {translations.map((l) => <a key={l} href={atlasPath(type, slug, l)} hrefLang={ATLAS_LANG_META[l].hreflang} lang={ATLAS_LANG_META[l].hreflang} className="inline-flex min-h-[44px] items-center underline underline-offset-4">{ATLAS_LANG_META[l].name}</a>)}
              </p>
            )}
          />
          <AtlasDiscussion contentSlug={`${type}/${slug}`} />
        </div>
      </main>

      <BackToTop />
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
