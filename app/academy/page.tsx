import { IconTile } from '@/components/icons/Icon'
import { LESSON_LOOK } from '@/lib/academy-look'
import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import {
  TRACK_ORDER,
  getLessonsForTrack,
  trackLabel,
  type AcademyLesson,
} from '@/lib/academy';
import { jsonldScript } from '@/lib/seo/jsonld';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

export const metadata: Metadata = {
  title: 'Academy: Written Robotics Lessons, Beginner to Research',
  description:
    'Nineteen written robotics lessons in four tracks: foundations, Arduino and ROS 2, Nav2 and MoveIt2, SLAM and multi-robot. Free, with sources on every lesson.',
  alternates: { canonical: `${BASE_URL}/academy` },
};

export const revalidate = 86400;

const TRACK_LEVEL = {
  spark: 'Start here. No experience needed',
  wire: 'You can write a little Python',
  forge: 'You have built a ROS 2 robot',
  edge: 'You want to go as deep as it gets',
} as const;

function minutesFor(lessons: AcademyLesson[]): number {
  return lessons.reduce((sum, l) => sum + (l.estimated_minutes ?? 12), 0);
}

export default function AcademyPage() {
  const tracks = TRACK_ORDER.map((track) => {
    const lessons = getLessonsForTrack(track);
    return { track, lessons, minutes: minutesFor(lessons) };
  }).filter((t) => t.lessons.length > 0);

  const totalLessons = tracks.reduce((n, t) => n + t.lessons.length, 0);
  const first = tracks[0]?.lessons[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'R2BOT Academy tracks',
    itemListElement: tracks.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${BASE_URL}/academy/${t.track}`,
      name: `${trackLabel(t.track)} — ${t.lessons.length} lessons`,
    })),
  };

  return (
    <CopilotProvider>
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />

      <main id="main-content" className="r2-wrap pb-12 pt-24 sm:pt-28">
        <h1 className="r2-display">Lessons you read, try and answer</h1>
        <p className="r2-lede mt-3">
          {totalLessons} free lessons. Each one starts with something to play with. Rather watch?{' '}
          <Link href="/courses" className="r2-link">Here are the video courses.</Link>
        </p>
        {first && <Link href={`/academy/${first.track}/${first.slug}`} className="r2-btn r2-btn--primary mt-6">Start with lesson one</Link>}

        {tracks.map(({ track, lessons, minutes }) => (
          <section key={track} className="pt-10 sm:pt-16">
            <h2 className="h-head"><Link href={`/academy/${track}`}>{trackLabel(track)}</Link></h2>
            <p className="r2-lede mt-1">{TRACK_LEVEL[track]}. {lessons.length} lessons, about {minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 60)} hours`}.</p>
            <ul className="m-tiles m-0 mt-5 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {lessons.map((l) => (
                <li key={l.slug}>
                  <Link href={`/academy/${track}/${l.slug}`} className="r2-card r2-card--interactive flex h-full items-center gap-4 p-5">
                    <IconTile name={LESSON_LOOK[`${track}/${l.slug}`]?.icon ?? 'cap'} className="shrink-0" />
                    <span className="text-lg font-semibold leading-snug text-white">{l.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="mt-10 text-slate-400">
          Not sure where you fit? <Link href="/diagnostic" className="r2-link">Take the two-minute level test.</Link>
        </p>
      </main>

      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
