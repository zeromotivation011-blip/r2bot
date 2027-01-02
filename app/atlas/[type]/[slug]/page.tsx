import { Flat } from '@/components/icons/Icon'
import { COPILOT_ENABLED } from '@/lib/features';
import { SEO_OVERRIDES } from '@/lib/seo-overrides';
import { jsonldScript } from '@/lib/seo/jsonld';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  getAllAtlasEntries,
  getRelatedEntries,
  typeLabel,
  type AtlasType,
} from '@/lib/atlas';
import { getAtlasEntryMerged, getAllAtlasEntriesMerged } from '@/lib/atlas-db';
import { resolveBucket } from '@/lib/atlas-buckets';

// Content-Manager edits refresh their page on demand (revalidatePath in /api/admin/atlas).
// The daily timer is only a safety net: a 5-minute timer across ~490 pages burned the
// Vercel Hobby ISR-write quota (361K/200K in 30 days).
export const revalidate = 86400;
import { getAcademyLessonForAtlasTerm, TRACK_EMOJI, TRACK_NAME } from '@/lib/atlas-academy-map';
import { ROBOTS_BY_SLUG } from '@/lib/robots-data';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider, CopilotContextBinder } from '@/components/CopilotProvider';
import { Breadcrumbs, type Crumb } from '@/components/Breadcrumbs';
import { ReadingProgress } from '@/components/ReadingProgress';
import { BackToTop } from '@/components/BackToTop';
import { ShareRow } from '@/components/ShareRow';
import { CopyHeadingPlugin } from '@/components/CopyHeadingPlugin';
import { AtlasLinkTooltips } from '@/components/AtlasLinkTooltips';
import { AskR2Inline } from '@/components/AskR2Inline';
import { Quiz, type QuizQuestion } from '@/components/atlas/Quiz';
import { AtlasDiagram, type DiagramSpec } from '@/components/atlas/AtlasDiagram';
import { AtlasCompare, type AtlasCompareEntry } from '@/components/atlas/AtlasCompare';
import { PythonPlayground } from '@/components/atlas/PythonPlayground';
import { ConceptHero } from '@/components/atlas/ConceptHero';
import { NextTopicBar } from '@/components/atlas/NextTopicBar';
import { ConceptLayers } from '@/components/atlas/ConceptLayers';
import { Reveal } from '@/components/Reveal';
import { AtlasNextStep } from '@/components/atlas/AtlasNextStep';
import { quickLessonForAtlas, ATLAS_ROBOT_CANONICAL } from '@/lib/canonical-map';
import { authorRef } from '@/lib/author';
import { atlasHreflang } from '@/lib/hreflang';
import { ATLAS_LANG_META, atlasPath, translationLangs } from '@/lib/atlas-i18n';

const PROGRAMMING_BUCKETS = new Set([
  'programming-software',
  'control-systems',
  'ai-machine-learning',
  'computer-vision',
  'navigation-localization',
  'ros2-ecosystem',
]);
import { RecentlyViewedTracker } from '@/components/RecentlyViewedTracker';
import { KeyboardShortcuts } from '@/components/KeyboardShortcuts';
import { BookmarkButton } from '@/components/BookmarkButton';
import { MarkUnderstood } from '@/components/MarkUnderstood';
import { PageViewTracker } from '@/components/PageViewTracker';
import { PronounceButton } from '@/components/PronounceButton';
import { SenseThinkActVisual } from '@/components/visuals/SenseThinkActVisual';
import { PIDSimulator } from '@/components/visuals/PIDSimulator';
import { AtlasDiscussion } from '@/components/atlas/AtlasDiscussion';
import InlineSignup from '@/components/InlineSignup';
import { readTime, plainTextFromMd } from '@/lib/reading';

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
 * Split an entry body just before its "Common questions" heading, so the email
 * ask can sit after the explanation. Returns null (no split, ask stays at the
 * end) when there is no such heading, when it comes too early to follow a real
 * explanation, or when it would land inside an open code fence.
 */
function splitBeforeFaq(body: string): [string, string] | null {
  const m = body.match(/^##[ \t]+(?:common questions|frequently asked questions|faq)[ \t]*$/im);
  if (!m || m.index === undefined || m.index < 1500) return null;
  const before = body.slice(0, m.index);
  if ((before.match(/^\s*(```|~~~)/gm) ?? []).length % 2 !== 0) return null;
  return [before, body.slice(m.index)];
}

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

  // Candidate pool for the sticky "Ready for more?" bar: what this concept
  // unlocks, then the first 30 of its bucket in Atlas order (the bar shows two
  // unvisited ones). Buckets are resolved through the 20-bucket taxonomy: the
  // raw `bucket` field is the legacy value "concept" on 382 entries, which made
  // the "same bucket" fallback mean "any concept". "Surprise me" fetches the
  // full index on click, so the whole Atlas no longer travels as props.
  const ownBucket = resolveBucket(entry) ?? undefined;
  const nextTopicNodes = [
    ...(entry.unlocksTerms ?? []).map((s) => bySlug.get(s)).filter((e): e is NonNullable<typeof e> => Boolean(e)),
    ...(ownBucket ? allEntries.filter((e) => e.slug !== slug && resolveBucket(e) === ownBucket).slice(0, 30) : []),
  ]
    .filter((e, i, arr) => arr.findIndex((x) => x.slug === e.slug) === i)
    .map((e) => ({
      slug: e.slug,
      type: e.type,
      title: e.title,
      bucket: resolveBucket(e) ?? undefined,
      hookLine: e.hookLine,
      oneLiner: e.oneLiner,
    }));

  const canonical = `${BASE_URL}/atlas/${type}/${slug}`;
  // Reviewed translations of this entry: shown as visible links, so each
  // translated page has an inbound link and readers can find it.
  const translations = translationLangs(type, slug);
  const plain = plainTextFromMd(entry.body);
  const rt = readTime(plain);
  const sourceCount = entry.sources?.length ?? 0;
  const faqItems = extractFAQItems(entry.body);
  const bodySplit = splitBeforeFaq(entry.body);
  const academyLesson = getAcademyLessonForAtlasTerm(slug);
  // The 60-second video lesson on the same idea, if one exists. Twelve Quick
  // Lessons share a slug with an Atlas concept; linking them makes two pages on
  // one topic complementary (definition vs. demonstration) instead of rivals.
  const quickLesson = quickLessonForAtlas(type, slug);

  // Trail label for breadcrumbs.
  const catLabel = entry.category ? entry.category.replace(/-/g, ' ') : typeLabel(type);
  const trail: Crumb[] = [
    { label: 'Atlas', href: '/atlas' },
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
      <CopyHeadingPlugin targetSelector="#atlas-body" />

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
      <main id="main-content" style={{ paddingTop: 140, paddingBottom: 100, position: 'relative', zIndex: 2 }}>
        <div className="container" style={{ maxWidth: 800 }}>
          {/* Category hero */}
          {entry.category && (
            <div
              style={{
                marginBottom: 32,
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid var(--border-2)',
                aspectRatio: '2 / 1',
                background: 'var(--void)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/images/atlas/${entry.category}.svg`}
                alt={`Illustration representing the ${entry.category.replace(/-/g, ' ')} category`}
                width={800}
                height={400}
                style={{ width: '100%', height: '100%', display: 'block' }}
              />
            </div>
          )}

          <Breadcrumbs trail={trail} />

          {/* Meta */}
          <div className="atlas-meta">
            <span className="tag">{typeLabel(type)}</span>
            {entry.lastReviewed && (
              <span className="muted-tag">Last reviewed · {entry.lastReviewed}</span>
            )}
          </div>

          {/* Title */}
          <h1
            className="display"
            style={{
              fontSize: 'clamp(40px, 5.5vw, 64px)',
              lineHeight: 1.05,
              margin: '0 0 14px',
              color: 'var(--mist)',
            }}
          >
            {entry.title}
            <PronounceButton word={entry.title} phonetic={entry.phonetic} />
          </h1>

          {/* Hindi gloss */}
          {entry.hindi_name && (
            <div style={{ margin: '0 0 14px' }}>
              <span
                title="Hindi name for this term"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 10px',
                  borderRadius: 999,
                  border: '1px solid rgba(148,163,184,.4)',
                  background: 'rgba(148,163,184,.08)',
                  color: '#94A3B8',
                  fontSize: 12,
                  letterSpacing: '.02em',
                }}
              >
                <span style={{ opacity: 0.7, fontFamily: 'var(--font-mono), monospace' }}>हिंदी:</span> {entry.hindi_name}
              </span>
            </div>
          )}

          {/* Word count · read time · sources line */}
          <p
            style={{
              fontSize: 13,
              color: 'var(--muted)',
              fontFamily: 'var(--font-mono), monospace',
              letterSpacing: '.05em',
              margin: '0 0 26px',
            }}
          >
            {rt.words.toLocaleString()} words · {rt.label}
            {sourceCount > 0 ? ` · ${sourceCount} ${sourceCount === 1 ? 'source' : 'sources'}` : ''}
          </p>

          {/* Prerequisites */}
          {entry.prerequisites && entry.prerequisites.length > 0 && (
            <div style={{ margin: '0 0 24px' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: 11,
                  letterSpacing: '.2em',
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Builds on
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {entry.prerequisites.map((pSlug) => {
                  const p = bySlug.get(pSlug);
                  if (!p) return null;
                  return (
                    <a
                      key={pSlug}
                      href={`/atlas/${p.type}/${p.slug}`}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        border: '1px solid var(--border-2)',
                        background: 'rgba(0,184,212,.08)',
                        color: 'var(--cyan)',
                        fontSize: 13,
                      }}
                    >
                      {p.title}
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lede / summary */}
          <p
            style={{
              fontSize: 22,
              lineHeight: 1.5,
              color: '#C8D0DC',
              margin: '0 0 28px',
              borderLeft: '3px solid var(--cyan)',
              paddingLeft: 22,
            }}
          >
            {entry.summary}
          </p>

          {translations.length > 0 && (
            <p className="mb-6 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
              <span>Also in:</span>
              {translations.map((l) => (
                <a
                  key={l}
                  href={atlasPath(type, slug, l)}
                  hrefLang={ATLAS_LANG_META[l].hreflang}
                  lang={ATLAS_LANG_META[l].hreflang}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-700 px-3 text-zinc-200 hover:border-amber-500 hover:text-amber-400"
                >
                  {ATLAS_LANG_META[l].name}
                </a>
              ))}
            </p>
          )}

          {/* Share + bookmark + understood */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 16 }}>
            <ShareRow title={entry.title} url={canonical} />
            <BookmarkButton
              contentType="atlas"
              contentSlug={`${type}/${slug}`}
              contentTitle={entry.title}
            />
            <MarkUnderstood contentType="atlas" contentSlug={`${type}/${slug}`} />
            {COPILOT_ENABLED && (
              <a
                href={`/copilot?q=${encodeURIComponent(`Teach me ${entry.title} in simple terms`)}`}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
              >
                <Flat t="🤖" /> Ask R2 to teach me {entry.title} →
              </a>
            )}
          </div>

          {/* v3 hero — hook line + image + video above the fold */}
          <ConceptHero
            title={entry.title}
            hookLine={entry.hookLine}
            conceptImage={entry.conceptImage}
            youtubeId={entry.youtubeId}
            difficultyLevel={entry.difficultyLevel}
            estimatedReadTime={entry.estimatedReadTime}
            xpValue={entry.xpValue}
            bucketLabel={entry.bucket?.replace(/-/g, ' ')}
          />

          {/* v2 enrichment hero — appears when any new fields are present */}
          <AtlasEnrichmentHero entry={entry} />

          {/* Atlas 1000 layered sections */}
          <ConceptLayers entry={entry} />

          {/* Compare with another term */}
          <div style={{ marginBottom: 28 }}>
            <AtlasCompare
              current={{ slug, type, title: entry.title, summary: entry.summary } as AtlasCompareEntry}
              currentBody={entry.body}
            />
          </div>

          {/* Body. On entries with a "Common questions" section the email ask
              sits between the explanation and the FAQ: the reader has the
              answer by then, and the old spot (after Related and two promo
              blocks) was 72-85% of the way down, 10-25 phone screens in, on the
              top-impression entries (measured 27 Nov, task 102). One ask per
              page: the lower InlineSignup renders only when there is no split. */}
          <div id="atlas-body">
            <div className="prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                {bodySplit ? bodySplit[0] : entry.body}
              </ReactMarkdown>
            </div>
            {bodySplit ? (
              <>
                <InlineSignup />
                <div className="prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                    {bodySplit[1]}
                  </ReactMarkdown>
                </div>
              </>
            ) : null}
          </div>

          {/* Python Playground (only on programming-ish buckets) */}
          {entry.bucket && PROGRAMMING_BUCKETS.has(entry.bucket) ? (
            <PythonPlayground />
          ) : null}

          {COPILOT_ENABLED && (
            <div style={{ margin: '40px 0' }}>
              <AskR2Inline topic={entry.title} />
            </div>
          )}

          {/* The single next step. The page already offers the Co-pilot just
              above (AskR2Inline); a second, larger Co-pilot card was the most
              prominent action on the page and it led nowhere measurable. */}
          <AtlasNextStep
            topic={entry.title}
            lesson={quickLesson ? { title: quickLesson.title, href: quickLesson.href } : null}
            academy={academyLesson ? {
              title: academyLesson.title,
              href: `/academy/${academyLesson.track}/${academyLesson.slug}`,
              track: TRACK_NAME[academyLesson.track],
              emoji: TRACK_EMOJI[academyLesson.track],
            } : null}
          />

          {/* Email ask after the next step, on the pages search sends people to.
              Until 9 Nov 2026 the Atlas — the surface most likely to rank — had
              no capture at all. */}
          {bodySplit ? null : <InlineSignup />}

          {/* Interactive visualiser for select concepts */}
          {entry.slug === 'sense-think-act-loop' && (
            <section style={{ margin: '40px 0' }}>
              <div className="section-eyebrow">Try it</div>
              <h2 className="display" style={{ fontSize: 24, margin: '0 0 14px' }}>
                The loop, animated
              </h2>
              <SenseThinkActVisual />
            </section>
          )}
          {entry.slug === 'pid-controller' && (
            <section style={{ margin: '40px 0' }}>
              <div className="section-eyebrow">Try it</div>
              <h2 className="display" style={{ fontSize: 24, margin: '0 0 14px' }}>
                Tune a PID controller
              </h2>
              <PIDSimulator />
            </section>
          )}

          {/* Learn this in the Academy — only when the next-step card above is
              showing the Quick Lesson, so the same link never appears twice. */}
          {academyLesson && quickLesson && (
            <div className="mt-8 mb-6 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
              <p className="text-xs text-amber-500/70 uppercase tracking-wider font-semibold mb-3">Learn this in the Academy</p>
              <Link href={`/academy/${academyLesson.track}/${academyLesson.slug}`} className="flex items-center gap-3 group">
                <span className="text-3xl">{TRACK_EMOJI[academyLesson.track]}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white group-hover:text-amber-400 transition-colors text-sm">{academyLesson.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">Hands-on lesson · {TRACK_NAME[academyLesson.track]} track</p>
                </div>
                <span className="text-amber-500 group-hover:translate-x-1 transition-transform flex-shrink-0 text-lg">→</span>
              </Link>
            </div>
          )}

          {/* You might also like */}
          {related.length > 0 && (
            <Reveal>
              <section style={{ margin: '50px 0' }}>
                <div className="section-eyebrow">You might also like</div>
                <h2 className="display" style={{ fontSize: 24, margin: '0 0 18px' }}>
                  Keep going
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  {related.slice(0, 3).map((r) => (
                    <a
                      key={r.slug}
                      href={r.type === 'robot' && ATLAS_ROBOT_CANONICAL[r.slug]
                        ? `/robots/${ATLAS_ROBOT_CANONICAL[r.slug]}`
                        : `/atlas/${r.type}/${r.slug}`}
                      className="pulse-card"
                    >
                      <span
                        className={`pulse-tag ${
                          r.type === 'concept'
                            ? 'usa'
                            : r.type === 'company'
                            ? 'india'
                            : 'china'
                        }`}
                      >
                        {typeLabel(r.type)}
                      </span>
                      <h3>{r.title}</h3>
                      <p style={{ marginBottom: 0 }}>
                        {r.summary.slice(0, 110)}
                        {r.summary.length > 110 ? '…' : ''}
                      </p>
                    </a>
                  ))}
                </div>
              </section>
            </Reveal>
          )}

          {/* Last updated */}
          <p
            style={{
              marginTop: 40,
              fontSize: 12,
              color: 'var(--muted)',
              fontFamily: 'var(--font-mono), monospace',
              letterSpacing: '.05em',
            }}
          >
            {entry.lastReviewed ? `Last updated · ${entry.lastReviewed}` : null}
          </p>

          {/* Sources */}
          {entry.sources && entry.sources.length > 0 && (
            <Reveal>
              <section style={{ margin: '30px 0 20px', paddingTop: 24, borderTop: '1px solid var(--border)' }}>
                <div className="section-eyebrow">Sources</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {entry.sources.map((s) => (
                    <li key={s.url} style={{ marginBottom: 10 }}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--cyan)', fontSize: 14.5 }}
                      >
                        {s.title} →
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          {/* Community Lab thread — rendered only once it has a post */}
          <AtlasDiscussion contentSlug={`${type}/${slug}`} />

          {/* Report an error */}
          <p style={{ marginTop: 50, fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
            Spotted something off?{' '}
            <a
              href={`mailto:hello@r2bot.in?subject=${encodeURIComponent(
                `Error report: ${entry.title}`,
              )}&body=${encodeURIComponent(
                `Page: ${canonical}\nIssue: `,
              )}`}
              style={{
                color: 'var(--cyan)',
                borderBottom: '1px dashed var(--border-2)',
              }}
            >
              Report an error →
            </a>
          </p>
        </div>
      </main>

      <NextTopicBar
        currentSlug={slug}
        unlocksTerms={entry.unlocksTerms}
        bucket={ownBucket}
        allNodes={nextTopicNodes}
      />

      <BackToTop />
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// v2 enrichment block — renders only the fields that are populated.
// Empty fields stay invisible; populated fields show structured cards.
// ────────────────────────────────────────────────────────────────────────────
function AtlasEnrichmentHero({ entry }: { entry: import('@/lib/atlas').AtlasEntry }) {
  const {
    oneLiner, difficultyLevel, difficultyLabel, laymanExplanation,
    analogy, indianExample, whyItMatters, realRobotsThatUseThis,
    mindBlowingFact, industryApplications,
  } = entry;

  const hasAny =
    oneLiner || laymanExplanation || analogy || indianExample ||
    whyItMatters || mindBlowingFact ||
    (realRobotsThatUseThis && realRobotsThatUseThis.length > 0) ||
    (industryApplications && industryApplications.length > 0);

  if (!hasAny) return null;

  return (
    <section
      style={{
        margin: '0 0 32px',
        padding: 18,
        background: 'rgba(252,104,24,.05)',
        border: '1px solid rgba(252,104,24,.18)',
        borderRadius: 16,
      }}
    >
      {oneLiner && (
        <p style={{ color: '#fde047', fontSize: 19, fontWeight: 700, lineHeight: 1.4, margin: 0 }}>
          {oneLiner}
        </p>
      )}
      {difficultyLevel && (
        <span style={{
          display: 'inline-block', marginTop: 10,
          fontSize: 11, color: '#FF8A4C',
          background: 'rgba(0,0,0,.35)',
          padding: '4px 10px', borderRadius: 999, fontWeight: 800, letterSpacing: 0.8,
        }}>
          Difficulty {difficultyLevel}/5 · {difficultyLabel ?? 'Classroom'}
        </span>
      )}

      {laymanExplanation && (
        <p style={{ marginTop: 14, fontSize: 17, color: '#e5e7eb', lineHeight: 1.55 }}>
          {laymanExplanation}
        </p>
      )}

      {analogy && (
        <div style={{
          marginTop: 14,
          background: 'rgba(252,104,24,.1)',
          border: '1px solid rgba(252,104,24,.3)',
          borderRadius: 12, padding: 12,
        }}>
          <p style={{ fontSize: 11, color: '#FF8A4C', fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase' }}>
            <Flat t="💡" /> Think of it like…
          </p>
          <p style={{ fontSize: 14, color: '#FFC9A8', marginTop: 4, lineHeight: 1.5 }}>{analogy}</p>
        </div>
      )}

      {indianExample && (
        <div style={{
          marginTop: 10,
          background: 'linear-gradient(135deg, rgba(252,104,24,.1), rgba(16,185,129,.06))',
          border: '1px solid rgba(252,104,24,.25)',
          borderRadius: 12, padding: 12,
        }}>
          <p style={{ fontSize: 11, color: '#FF8A4C', fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase' }}>
            <Flat t="🌍" /> In the real world
          </p>
          <p style={{ fontSize: 14, color: '#FFC9A8', marginTop: 4, lineHeight: 1.5 }}>{indianExample}</p>
        </div>
      )}

      {whyItMatters && (
        <div style={{ marginTop: 10 }}>
          <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase' }}>
            Why it matters
          </p>
          <p style={{ fontSize: 14, color: '#e5e7eb', marginTop: 4, lineHeight: 1.5 }}>{whyItMatters}</p>
        </div>
      )}

      {realRobotsThatUseThis && realRobotsThatUseThis.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Real robots:</span>
          {realRobotsThatUseThis.map((r) => {
            const slug = r.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            const chip = {
              fontSize: 11, padding: '3px 8px',
              background: '#11112a', color: '#FFC9A8',
              border: '1px solid #2a2a45', borderRadius: 999,
              textDecoration: 'none',
            } as const;
            return ROBOTS_BY_SLUG.has(slug) ? (
              <a key={r} href={`/robots/${slug}`} style={chip}>{r}</a>
            ) : (
              <span key={r} style={chip}>{r}</span>
            );
          })}
        </div>
      )}

      {industryApplications && industryApplications.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Used in:</span>
          {industryApplications.map((a) => (
            <span
              key={a}
              style={{
                fontSize: 11, padding: '3px 8px',
                background: '#11112a', color: '#FFC9A8',
                border: '1px solid #2a2a45', borderRadius: 999,
              }}
            >{a}</span>
          ))}
        </div>
      )}

      {mindBlowingFact && (
        <p style={{
          marginTop: 14, fontSize: 14, color: '#fde047',
          fontStyle: 'italic', lineHeight: 1.5,
          background: 'rgba(124,58,237,.1)', border: '1px solid rgba(124,58,237,.3)',
          padding: 12, borderRadius: 12,
        }}><Flat t="🤯" /> {mindBlowingFact}</p>
      )}
    </section>
  );
}
