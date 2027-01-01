import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteChrome } from '@/components/SiteChrome'
import { Lesson } from '@/components/lesson/Lesson'
import { hreflangFor } from '@/lib/hreflang'
import { LESSONS, getLesson, lessonPath } from '@/lib/lessons'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => LESSONS.map((l) => ({ slug: l.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lesson = getLesson((await params).slug)
  if (!lesson) return {}
  const { title, description } = lesson.en
  const url = 'https://www.r2bot.in' + lessonPath(lesson.slug, 'en')
  return {
    title, description,
    alternates: { canonical: url, languages: hreflangFor(lessonPath(lesson.slug, 'en'), ['en', 'hi']) },
    openGraph: { type: 'article', url, title, description, images: ['/og-default.png'] },
  }
}

export default async function Page({ params }: Props) {
  const lesson = getLesson((await params).slug)
  if (!lesson) notFound()
  return <SiteChrome><Lesson lesson={lesson} lang="en" /></SiteChrome>
}
