import type { Metadata } from 'next'
import { SiteChrome } from '@/components/SiteChrome'
import { SimulatorHub } from '@/components/visualizer/SimulatorHub'
import { SIMULATORS } from '@/lib/simulators'
import { hreflangFor } from '@/lib/hreflang'

const url = 'https://www.r2bot.in/visualizer'
const description = `${SIMULATORS.length} free robot simulators in your browser: line follower, robot arm, robot vacuum, PID tuner, A* pathfinder, SLAM and more. No install, no sign-in.`

export const metadata: Metadata = {
  title: 'Robot Simulators Online: Free and in Your Browser',
  description,
  alternates: { canonical: url, languages: hreflangFor('/visualizer', ['en', 'hi']) },
  openGraph: { url, title: 'Robot simulators you can play with', description, images: ['/og-default.png'] },
}

export default function VisualizerPage() {
  return <SiteChrome><SimulatorHub lang="en" /></SiteChrome>
}
