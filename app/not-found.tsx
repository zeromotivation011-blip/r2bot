import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon, IconTile, type GlyphName } from '@/components/icons/Icon';
import { Nav } from '@/components/Nav';
import { CopilotProvider } from '@/components/CopilotProvider';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description:
    "Looks like this robot got lost. The page you're looking for doesn't exist — but the rest of R2BOT does.",
  robots: { index: false, follow: true },
  // The root layout sets canonical=homepage; inheriting that on a 404 told
  // Google every missing URL was a copy of the homepage.
  alternates: { canonical: null },
};

const DESTINATIONS: { icon: GlyphName; label: string; href: string; description: string }[] = [
  { icon: 'cap', label: 'Learn', href: '/courses', description: 'Free video courses, from the first step.' },
  { icon: 'robot', label: 'Simulators', href: '/visualizer', description: 'Move a robot and see what happens.' },
  { icon: 'tools', label: 'Explore', href: '/explore', description: 'Robots, topics and daily life, in plain words.' },
  { icon: 'eye', label: 'For you', href: '/for-you', description: 'Your next step, picked from what you opened.' },
];

export default function NotFound() {
  return (
    <CopilotProvider>
      <Nav />
      <main
        id="main-content"
        className="relative flex min-h-[calc(100vh-90px)] items-center justify-center overflow-hidden bg-[var(--void)] px-4 pb-16 pt-32"
      >
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <div className="flex justify-center"><IconTile name="robot" size={104} /></div>

          <p className="mt-4 font-mono text-xs uppercase tracking-[0.35em] text-amber-300">
            404 · Page not found
          </p>

          <h1 className="mt-3 font-black leading-tight text-white text-[clamp(36px,5vw,52px)]">
            Looks like this robot got lost.
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-base text-zinc-300 sm:text-lg">
            This page does not exist. Try one of these instead.
          </p>

          <div className="mt-8">
            <Link
              href="/"
              className="r2-btn r2-btn--primary"
            >
              Go to the home page
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {DESTINATIONS.map((d) => (
              <Link
                key={d.href}
                href={d.href}
                className="group rounded-2xl border border-white/10 bg-[var(--surface-1)] p-4 text-left transition-colors hover:border-amber-400/40"
              >
                <div className="flex items-center gap-3">
                  <Icon name={d.icon} size={30} />
                  <span className="font-bold text-white group-hover:text-amber-200">{d.label}</span>
                </div>
                <p className="mt-2 text-sm text-zinc-400">{d.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
