import type { Metadata } from 'next'
import { SiteChrome } from '@/components/SiteChrome'
import { ForYou } from '@/components/play/ForYou'
import { forYouCatalogue } from '@/lib/for-you-catalogue'

// Personal, so it has nothing to rank.
export const metadata: Metadata = {
  title: 'For you',
  description: 'Your next robotics lesson, simulator or project, picked from what you like.',
  alternates: { canonical: 'https://www.r2bot.in/for-you' },
  robots: { index: false, follow: true },
}
export default function Page() {
  return <SiteChrome><ForYou items={forYouCatalogue()} lang="en" /></SiteChrome>
}
