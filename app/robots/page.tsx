import type { Metadata } from 'next';
import { Nav } from '@/components/Nav';
import { CopilotProvider } from '@/components/CopilotProvider';
import { CopilotBubble } from '@/components/CopilotBubble';
import { CopilotDrawer } from '@/components/CopilotDrawer';
import { RobotsIndexClient } from './RobotsIndexClient';
import { ROBOTS } from '@/lib/robots-data';
import { jsonldScript } from '@/lib/seo/jsonld';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.r2bot.in');
const PAGE_URL = `${BASE_URL}/robots`;

// The robot list is code (lib/robots-data.ts) and changes only with a deploy.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Famous Real Robots: 60+ Examples, From Unimate to Today',
  description:
    "Explore 60+ famous real robots, from Unimate and Shakey to Spot, Atlas, Digit and Unitree G1. Sourced specs, plain-English explanations, videos and fun facts.",
  keywords: [
    'famous robots',
    'real robots',
    'ASIMO robot',
    'Boston Dynamics Atlas robot',
    'Spot robot dog',
    'Curiosity Mars rover',
    'da Vinci surgical robot',
    'Tesla Optimus',
    'Figure 02',
    'Vyommitra',
    'GreyOrange Butler',
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    siteName: 'R2BOT',
    title: 'Famous Robots — Encyclopedia of Real Robots',
    description:
      "20+ profiles of real robots — humanoid, industrial, space, medical, India. Specs, fun facts, video.",
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'Famous Robots — R2BOT' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Famous Robots',
    description: '20+ real-robot profiles with specs, videos, and fun facts.',
    images: ['/og-default.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const collectionJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Famous Robots — Encyclopedia of Real Robots',
  description:
    "60+ sourced profiles of famous real robots: humanoids, quadrupeds, space rovers, surgical, industrial, warehouse and home robots from around the world.",
  url: PAGE_URL,
  isPartOf: {
    '@type': 'WebSite',
    name: 'R2BOT',
    url: BASE_URL,
  },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: ROBOTS.length,
    itemListElement: ROBOTS.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${BASE_URL}/robots/${r.slug}`,
      name: `${r.name} — ${r.maker}`,
    })),
  },
};

export default function RobotsIndexPage() {
  return (
    <CopilotProvider>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: jsonldScript(collectionJsonLd) }}
      />
      <Nav />
      <main id="main-content">
        <RobotsIndexClient />
        <p style={{ textAlign: 'center', margin: '10px 20px 60px', color: 'var(--text-2)' }}>Looking for more? <a href="/robots/directory" style={{ color: '#FC6818', fontWeight: 700 }}>Browse the robot directory</a> with filters by type and country.</p>
      </main>
      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  );
}
