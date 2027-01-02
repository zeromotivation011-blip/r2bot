import type { Metadata } from 'next';
import { Nav } from '@/components/Nav';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { CopilotProvider } from '@/components/CopilotProvider';
import { CareersClient, JobSteps } from './CareersClient';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');

export const metadata: Metadata = {
  title: 'Robotics Careers: Which Robot Job Would Suit You?',
  description:
    'Six jobs in robotics in plain words: what people do all day, what school they need, what to learn first, and a simulator to try each one. With sources.',
  alternates: { canonical: `${BASE_URL}/careers` },
};

export default function CareersPage() {
  return (
    <CopilotProvider>
      <Nav />
      <main id="main-content" className="r2-wrap pb-12 pt-24 sm:pt-28">
        <h1 className="r2-display">Which robot job would suit you?</h1>
        <p className="r2-lede mt-3">Robots need fixers, builders, coders and puzzle lovers. Tap what you enjoy.</p>
        <CareersClient />
        <section className="pt-10 sm:pt-16">
          <h2 className="h-head">How people get in</h2>
          <JobSteps steps={[
            { icon: 'compass', title: 'Find your level', text: 'A two-minute test tells you where to begin.', href: '/diagnostic' },
            { icon: 'cap', title: 'Learn the basics', text: 'Free video courses, with a certificate for each.', href: '/courses' },
            { icon: 'tools', title: 'Build one real thing', text: 'A small robot that works says more than a long list of courses.', href: '/build' },
            { icon: 'camera', title: 'Show it', text: 'Film it for a minute, put your code online, and say what went wrong and how you fixed it.', href: '/learn/how-to-program-a-robot' },
          ]} />
        </section>
        <section className="pt-10 sm:pt-16">
          <h2 className="h-head">Is there work?</h2>
          <p className="r2-lede mt-2 max-w-3xl">At the end of 2025 about five million industrial robots were working in factories, 9% more than a year before. Somebody has to design, program and repair them. Pay and job numbers differ a lot from country to country, so check your own national job site before you choose a degree.</p>
          <p className="mt-3 text-sm text-slate-400"><a href="https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Source: International Federation of Robotics, September 2026</a></p>
        </section>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
