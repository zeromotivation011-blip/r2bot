import { Breadcrumbs } from './Breadcrumbs';
import { ReadingProgress } from './ReadingProgress';
import { BackToTop } from './BackToTop';
import { ShareRow } from './ShareRow';
import { ConfusedButton } from './AskR2Inline';
import { CopyHeadingPlugin } from './CopyHeadingPlugin';
import { CopilotContextBinder } from './CopilotProvider';
import { BookmarkButton } from './BookmarkButton';
import { PageViewTracker } from './PageViewTracker';
import { LessonComplete } from './LessonComplete';
import { LessonCertificate } from './LessonCertificate';
import { trackLabel, type AcademyTrack } from '@/lib/academy';

// Guarded so lesson share URLs never point at the *.vercel.app preview domain.
const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

export function LessonHeader({
  track,
  lessonSlug,
  lessonTitle,
}: {
  track: AcademyTrack;
  lessonSlug: string;
  lessonTitle: string;
}) {
  const contentSlug = `${track}/${lessonSlug}`;
  return (
    <>
      <ReadingProgress />
      <PageViewTracker contentType="academy" contentSlug={contentSlug} />
      <CopilotContextBinder
        context={{ title: lessonTitle, kind: 'academy' }}
      />
      <CopyHeadingPlugin targetSelector="#lesson-body" />
      <Breadcrumbs
        trail={[
          { label: 'Academy', href: '/academy' },
          { label: trackLabel(track), href: `/academy/${track}` },
          { label: `Lesson ${Number(lessonSlug)}` },
        ]}
      />
    </>
  );
}

export function LessonFooter({
  lessonTitle,
  lessonSlug,
  track,
  xp,
  nextHref,
}: {
  lessonTitle: string;
  lessonSlug: string;
  track: AcademyTrack;
  xp?: number;
  nextHref?: string;
}) {
  const url = `${BASE_URL}/academy/${track}/${lessonSlug}`;
  const contentSlug = `${track}/${lessonSlug}`;

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: '40px 0 24px' }}>
        <ShareRow title={lessonTitle} url={url} />
        <BookmarkButton contentType="academy" contentSlug={contentSlug} contentTitle={lessonTitle} />
      </div>
      <div style={{ margin: '24px 0 12px', display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <LessonComplete
          track={track}
          lessonSlug={lessonSlug}
          lessonTitle={lessonTitle}
          nextHref={nextHref}
          xp={xp}
        />
        <LessonCertificate track={track} lessonSlug={lessonSlug} lessonTitle={lessonTitle} />
        <ConfusedButton lessonTitle={lessonTitle} />
      </div>

      <p style={{ marginTop: 32, fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
        Spotted something off?{' '}
        <a
          href={`mailto:hello@r2bot.in?subject=${encodeURIComponent(
            `Error report: ${lessonTitle}`,
          )}&body=${encodeURIComponent(`Page: ${url}\nIssue: `)}`}
          style={{ color: 'var(--cyan)', borderBottom: '1px dashed var(--border-2)' }}
        >
          Tell us about a mistake
        </a>
      </p>
      <BackToTop />
    </>
  );
}

export function lessonCanonical(track: 'spark', lessonSlug: string): string {
  return `${BASE_URL}/academy/${track}/${lessonSlug}`;
}
