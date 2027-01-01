import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteChrome } from '@/components/SiteChrome'
import { Door } from '@/components/home/Door'
import { ROBOTS } from '@/lib/robots-data'

const url = 'https://www.r2bot.in/explore'
export const metadata: Metadata = {
  title: 'Explore Robotics: Topics, Real Robots, Daily Life and India',
  description: 'Look up any robotics idea in plain words, meet real robots, see the robots already around you, and find out who is building them in India.',
  alternates: { canonical: url },
  openGraph: { url, title: 'Explore robotics', description: 'Topics, real robots, daily life and India, in plain words.', images: ['/og-default.png'] },
}

const SMALL = [
  ['Glossary A to Z', 'Every term in one line', '/glossary'],
  ['Compare', 'Arduino, ESP32 or Raspberry Pi, and more', '/compare'],
  ['History of robots', 'From a 1921 play to the Moon', '/history'],
  ['Explainers', 'Longer reads and comparisons', '/blog'],
  ['Videos worth watching', 'Picked from robotics channels', '/lens'],
  ['ROS 2 cheat sheet', 'Commands for people who code', '/learn/ros2-cheatsheet'],
  ['Career paths', 'Jobs in robotics and how to start', '/careers'],
  ['For teachers', 'Use R2BOT in your classroom', '/teachers'],
  ['Motor torque calculator', 'Pick the right motor for your robot', '/tools/motor-torque-calculator'],
  ['Get the app', 'Put R2BOT on your home screen', '/app'],
] as const

export default function ExplorePage() {
  return (
    <SiteChrome>
      <main id="main-content" className="r2-wrap pb-16 pt-28">
        <h1 className="r2-display m-0">Explore robotics</h1>
        <p className="r2-lede">Curious about one thing? Start here and follow what interests you.</p>
        <div className="r2-doors">
          <Door art="topics" name="Topics A to Z" sub="Any robotics idea, in plain words" href="/atlas" />
          <Door art="robots" name="Real robots" sub={`${ROBOTS.length} robots: what they do and how they work`} href="/robots" />
          <Door art="life" name="Robots in daily life" sub="The ones already in your home and city" href="/daily-life" />
          <Door art="india" name="Robotics in India" sub="Milestones, companies and how to start" href="/india" />
          <Door art="projects" name="Robot projects" sub="Build one, with a full parts list" href="/build" />
          <Door art="ai" name="AI and robots" sub="How robots see, learn and decide" href="/ai-robotics" />
        </div>
        <div className="pt-16"><h2 className="r2-h2">Also useful</h2></div>
        <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
          {SMALL.map(([name, sub, href]) => (
            <li key={href}>
              <Link href={href} className="r2-card r2-card--interactive block p-4">
                <span className="block font-semibold">{name}</span>
                <span className="block text-sm text-slate-400">{sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </SiteChrome>
  )
}
