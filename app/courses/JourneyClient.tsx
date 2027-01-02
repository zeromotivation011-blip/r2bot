'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CourseArt } from '@/components/courses/CourseArt'

export interface JourneyCourse {
  slug: string; title: string; tagline: string; level: string; order: number
  lessons: number; videosReady: number; minutes: number; prerequisites: string
}
interface Prog { signedIn: boolean; counts?: Record<string, number>; certificates?: Record<string, string> }

export default function JourneyClient({ courses }: { courses: JourneyCourse[] }) {
  const [prog, setProg] = useState<Prog | null>(null)
  useEffect(() => {
    fetch(`/api/courses/progress?courses=${courses.map((c) => c.slug).join(',')}`).then((r) => r.json()).then(setProg).catch(() => setProg({ signedIn: false }))
  }, [courses])
  const counts = prog?.counts ?? {}
  const totalLessons = courses.reduce((a, c) => a + c.lessons, 0)
  const doneLessons = courses.reduce((a, c) => a + Math.min(c.lessons, counts[c.slug] ?? 0), 0)
  const certs = Object.keys(prog?.certificates ?? {}).length
  const firstOpen = courses.find((c) => (counts[c.slug] ?? 0) < c.lessons && c.videosReady > 0) ?? courses[0]

  return (
    <div className="mt-6 sm:mt-10">
      {prog?.signedIn && (
        <div className="rounded-2xl border border-white/10 p-5 mb-8">
          <div className="flex justify-between text-sm text-gray-300"><span>Your journey</span><span>{doneLessons} of {totalLessons} lessons · {certs} of {courses.length} certificates</span></div>
          <div className="h-2 rounded bg-white/10 mt-2 overflow-hidden"><div className="h-full bg-amber-500" style={{ width: `${Math.round((doneLessons / totalLessons) * 100)}%` }} /></div>
          <Link href={`/courses/${firstOpen.slug}`} className="r2-link mt-3">Continue: {firstOpen.title}</Link>
        </div>
      )}
      {/* A picture, a name and one line. On a phone the picture sits beside the words. */}
      <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-5">
        {courses.map((c) => {
          const done = Math.min(c.lessons, counts[c.slug] ?? 0)
          const cert = prog?.certificates?.[c.slug]
          return (
            <li key={c.slug}>
              <Link href={`/courses/${c.slug}`} className="r2-card r2-card--interactive flex h-full overflow-hidden !p-0 sm:flex-col">
                <CourseArt slug={c.slug} order={c.order} title={c.title} className="w-[34%] shrink-0 sm:aspect-[16/8] sm:w-full" />
                <span className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                  <span className="text-sm text-slate-400">Course {c.order}, {c.level.split(',')[0].toLowerCase()}</span>
                  <span className="mt-0.5 block text-lg font-semibold leading-snug text-white sm:text-xl">{c.title}</span>
                  <span className="mt-1 hidden text-slate-400 sm:block">{c.tagline}</span>
                  <span className="mt-2 block text-sm text-slate-300">
                    {c.videosReady === 0 ? 'Recording now' : c.videosReady < c.lessons ? `${c.videosReady} of ${c.lessons} videos ready` : `${c.lessons} lessons, ${c.minutes} min`}
                    {cert ? <span className="text-green-400">, certificate earned</span> : prog?.signedIn && done > 0 && <span className="text-green-400">, {done} done</span>}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
