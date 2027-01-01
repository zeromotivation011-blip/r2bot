import type { Metadata } from 'next'
import { SiteChrome } from '@/components/SiteChrome'
import { DRONE_LESSON, DroneLesson } from '@/components/lesson/DroneLesson'
import { hreflangFor } from '@/lib/hreflang'

const t = DRONE_LESSON.en
const url = 'https://www.r2bot.in' + t.path
export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: url, languages: hreflangFor('/learn/how-a-drone-hovers', ['en', 'hi']) },
  openGraph: { type: 'article', url, title: t.title, description: t.description, images: ['/og-default.png'] },
}

export default function Page() {
  return <SiteChrome><DroneLesson lang="en" /></SiteChrome>
}
