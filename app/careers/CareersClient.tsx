'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Icon, IconTile } from '@/components/icons/Icon'
import { ROBOT_JOBS } from '@/lib/robot-jobs'

/** Tap what you enjoy, see the job. Every job's words are in the page's HTML. */
export function CareersClient() {
  const [on, setOn] = useState(ROBOT_JOBS[0].id)
  return (
    <div className="mt-8">
      <h2 className="h-head !mb-4">What do you enjoy?</h2>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="What do you enjoy?">
        {ROBOT_JOBS.map((j) => (
          <button key={j.id} type="button" aria-pressed={on === j.id} aria-controls={`job-${j.id}`} onClick={() => setOn(j.id)}
            className={`job-pick ${on === j.id ? 'is-on' : ''}`}><Icon name={j.icon} size={34} />{j.like}</button>
        ))}
      </div>
      {ROBOT_JOBS.map((j) => (
        <article key={j.id} id={`job-${j.id}`} hidden={on !== j.id} className="r2-card mt-4 p-5 sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h3 className="r2-h2 m-0">{j.title}</h3>
              <p className="r2-lede mt-2">{j.line}</p>
              <h4 className="mb-3 mt-6 text-base font-semibold text-white">A normal day</h4>
              <ol className="m-0 list-none space-y-3 p-0">{j.day.map((d, i) => <li key={d} className="flex gap-3 text-slate-200"><span className="job-n" aria-hidden="true">{i + 1}</span><span className="pt-1">{d}</span></li>)}</ol>
              <p className="mb-0 mt-6 text-slate-400"><strong className="text-white">School:</strong> {j.school} <a href={j.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Source: O*NET, US Department of Labor</a></p>
            </div>
            <div>
              <Link href={`/visualizer/${j.sim.id}`} className="job-try dark-zone"><span><span className="block text-sm text-slate-300">Try the job for two minutes</span><span className="mt-1 block text-xl font-semibold leading-snug text-white">{j.sim.text}</span></span><Icon name={j.icon} size={84} live /></Link>
              <h4 className="mb-2 mt-6 text-base font-semibold text-white">Learn these first</h4>
              <ul className="m-0 list-none space-y-2 p-0">{j.learn.map(([name, href]) => <li key={href}><Link href={href} className="flex min-h-[52px] items-center justify-between rounded-2xl border border-white/15 px-4 font-semibold text-white">{name}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></Link></li>)}</ul>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export function JobSteps({ steps }: { steps: { icon: Parameters<typeof IconTile>[0]['name']; title: string; text: string; href: string }[] }) {
  return (
    <ol className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title}><Link href={s.href} className="r2-card r2-card--interactive flex h-full items-start gap-4 p-5 lg:flex-col"><IconTile name={s.icon} className="shrink-0" /><span><span className="block text-lg font-semibold text-white">{i + 1}. {s.title}</span><span className="mt-1 block text-slate-400">{s.text}</span></span></Link></li>
      ))}
    </ol>
  )
}
