import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IconTile } from '@/components/icons/Icon';
import { LESSON_LOOK } from '@/lib/academy-look';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import {
  getLessonsForTrack,
  TRACK_BLURB,
  TRACK_ORDER,
  trackLabel,
  type AcademyTrack,
} from '@/lib/academy';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { breadcrumbJsonLD, courseJsonLD, jsonldScript } from '@/lib/seo/jsonld';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

export const dynamic = 'force-dynamic';

type Params = Promise<{ track: string }>;

const VALID: AcademyTrack[] = ['spark', 'wire', 'forge', 'edge'];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { track } = await params;
  if (!VALID.includes(track as AcademyTrack)) return { title: 'Track not found · R2BOT Academy' };
  const t = track as AcademyTrack;
  return {
    title: `${trackLabel(t)} · R2BOT Academy`,
    description: TRACK_BLURB[t],
    alternates: { canonical: `${BASE_URL}/academy/${t}` },
  };
}

export default async function TrackOverviewPage({ params }: { params: Params }) {
  const { track } = await params;
  if (!VALID.includes(track as AcademyTrack)) notFound();
  const t = track as AcademyTrack;
  const lessons = getLessonsForTrack(t);

  // Try to compute progress for signed-in users; degrade gracefully.
  let completedSlugs: Set<string> = new Set();
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('user_progress')
        .select('content_slug, completed')
        .eq('user_id', user.id)
        .eq('content_type', 'academy')
        .eq('completed', true)
        .like('content_slug', `${t}/%`);
      completedSlugs = new Set((data ?? []).map((r) => r.content_slug as string));
    }
  } catch {
    /* degrade silently if supabase not configured */
  }

  const completedCount = lessons.filter((l) => completedSlugs.has(`${t}/${l.slug}`)).length;

  const continueLesson = lessons.find((l) => !completedSlugs.has(`${t}/${l.slug}`)) ?? lessons[0];

  return (
    <CopilotProvider>
      <Nav />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonldScript([
            courseJsonLD(`${trackLabel(t)} · R2BOT Academy`, TRACK_BLURB[t], `${BASE_URL}/academy/${t}`),
            breadcrumbJsonLD([
              { name: 'Home', path: '/' },
              { name: 'Academy', path: '/academy' },
              { name: trackLabel(t), path: `/academy/${t}` },
            ]),
          ]),
        }}
      />
      <main id="main-content" className="r2-wrap pb-12 pt-24 sm:pt-28">
        <p className="m-0"><Link href="/academy" className="r2-link">All written lessons</Link></p>
        <h1 className="r2-display mt-3">{trackLabel(t)}</h1>
        <p className="r2-lede mt-3">{TRACK_BLURB[t]}</p>
        {continueLesson && (
          <Link href={`/academy/${t}/${continueLesson.slug}`} className="r2-btn r2-btn--primary mt-6">
            {completedCount === 0 ? 'Start lesson one' : completedCount === lessons.length ? 'Read them again' : `Continue: ${continueLesson.title}`}
          </Link>
        )}
        {completedCount > 0 && <p className="mt-4 text-slate-300">{completedCount} of {lessons.length} done</p>}
        <ol className="m-0 mt-8 grid list-none gap-3 p-0 sm:grid-cols-2">
          {lessons.map((l) => (
            <li key={l.slug}>
              <Link href={`/academy/${t}/${l.slug}`} className="r2-card r2-card--interactive flex h-full items-center gap-4 p-4 sm:p-5">
                <IconTile name={completedSlugs.has(`${t}/${l.slug}`) ? 'check' : LESSON_LOOK[`${t}/${l.slug}`]?.icon ?? 'cap'} className="shrink-0" />
                <span>
                  <span className="block text-lg font-semibold leading-snug text-white">{l.lesson}. {l.title}</span>
                  <span className="mt-1 hidden text-slate-400 sm:block">{l.description}</span>
                  {l.estimated_minutes && <span className="mt-1 block text-sm text-slate-400">{l.estimated_minutes} minutes</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-slate-400">Other levels: {TRACK_ORDER.filter((o) => o !== t).map((o, i) => <span key={o}>{i ? ', ' : ''}<Link href={`/academy/${o}`} className="r2-link">{trackLabel(o)}</Link></span>)}</p>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
