import { dayQuestions } from '@/lib/day-questions'
import type { Metadata } from 'next'
import { Nav } from '@/components/Nav'
import { CopilotProvider } from '@/components/CopilotProvider'
import { CopilotBubble } from '@/components/CopilotBubble'
import { CopilotDrawer } from '@/components/CopilotDrawer'
import { HomePage as Home } from '@/components/home/HomePage'
import { liveShorts } from '@/lib/shorts'
import { jsonldScript } from '@/lib/seo/jsonld'
import { HREFLANG_HOME } from '@/lib/hreflang'

export const runtime = 'nodejs'
// 3 hours, so a newly live lesson can show in the "continue" strip.
export const revalidate = 10800

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in')

export const metadata: Metadata = {
  title: { absolute: 'R2BOT: Learn Robotics by Playing With Robots, Free' },
  description:
    'Learn robotics by playing: fly a drone, race a line follower, move a robot arm. Free simulators, courses, real robots and news in English and Hindi.',
  keywords: [
    'learn robotics',
    'ROS2 tutorial beginner',
    'robotics for students',
    'robotics learning platform',
    'robotics atlas',
    'robot projects',
    'how robots work',
    'robotics engineer career',
    'learn robotics online free',
    'robotics explained',
  ],
  alternates: { canonical: SITE_URL, languages: HREFLANG_HOME },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'R2BOT',
    title: 'R2BOT: understand robots by playing with them',
    description: 'Free robot simulators, courses and real robots, in plain words.',
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'R2BOT — the clearest way to learn robotics' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'R2BOT: understand robots by playing with them',
    description: 'Free robot simulators, courses and real robots, in plain words.',
    images: ['/og-default.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'R2BOT',
  url: SITE_URL,
  description: 'Robotics lessons, simulators and topics in plain words.',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/atlas?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'R2BOT',
  url: SITE_URL,
  description: 'Robotics lessons, simulators and topics in plain words.',
  logo: `${SITE_URL}/icon.svg`,
  // Verified accounts only — a wrong URL here maps another account to this
  // brand in Google's knowledge graph.
  sameAs: [
    'https://www.instagram.com/r2bot.in',
    'https://www.youtube.com/channel/UCkqlyCeLtTpT_j6Q-3NFxww',
  ],
  areaServed: 'Worldwide',
}

export default function HomePage() {
  const liveLessons = liveShorts().map((x) => ({ slug: x.slug, title: x.title }))
  return (
    <CopilotProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript([websiteJsonLd, organizationJsonLd]) }} />
      <Nav />
      <Home lang="en" liveLessons={liveLessons} questions={dayQuestions('en')} />
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  )
}
