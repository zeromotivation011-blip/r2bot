'use client'

import { useState } from 'react'

export interface Check { q: string; options: string[]; answer: number; explain?: string }

/** One question at a time. A wrong pick says so and lets you try again. */
export function QuickCheck({ items }: { items: Check[] }) {
  const [n, setN] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const it = items[n], right = pick === it.answer
  return (
    <div className="r2-card p-6 sm:p-8">
      <p className="m-0 text-xl font-semibold text-white">{it.q}</p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {it.options.map((o, i) => (
          <button key={o} type="button" onClick={() => setPick(i)} disabled={right} className={`tp-option ${pick === i ? (right ? 'is-right' : 'is-wrong') : ''}`}>{o}</button>
        ))}
      </div>
      <div aria-live="polite" className="mt-4 min-h-[3rem]">
        {pick !== null && <p className="m-0 text-slate-200"><strong>{right ? 'Yes.' : 'Not that one. Try again.'}</strong> {right ? it.explain : ''}</p>}
        {right && n < items.length - 1 && <button type="button" className="r2-btn r2-btn--primary mt-4" onClick={() => { setN(n + 1); setPick(null) }}>Next question</button>}
      </div>
    </div>
  )
}
