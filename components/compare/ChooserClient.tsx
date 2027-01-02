'use client'

import { useState } from 'react'

export interface Side { name: string; reasons: string[] }

/**
 * "Which one is for me?" Tap what is true for you and the bars show where your
 * answers point. The statements are the "choose when" reasons of the page, one
 * from each side in turn, so the order gives nothing away.
 */
export function Chooser({ sides }: { sides: Side[] }) {
  const [on, setOn] = useState<string[]>([])
  const list = Array.from({ length: Math.max(...sides.map((s) => s.reasons.length)) }, (_, r) => sides.map((s, k) => ({ text: s.reasons[r], k }))).flat().filter((x) => x.text)
  const score = sides.map((s) => s.reasons.filter((r) => on.includes(r)).length)
  const top = Math.max(...score), best = sides.filter((_, k) => top > 0 && score[k] === top)
  return (
    <div className="r2-card p-5 sm:p-8">
      <p className="m-0 text-slate-300">Tap everything that is true for you.</p>
      <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
        {list.map(({ text }) => (
          <button key={text} type="button" aria-pressed={on.includes(text)} onClick={() => setOn(on.includes(text) ? on.filter((x) => x !== text) : [...on, text])} className={`cmp-pick ${on.includes(text) ? 'is-on' : ''}`}>
            <span className="cmp-box" aria-hidden="true">{on.includes(text) && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>}</span>{text}
          </button>
        ))}
      </div>
      <div className="cmp-result"><div className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
        {sides.map((s, k) => (
          <div key={s.name}>
            <div className="flex justify-between font-semibold text-white"><span>{s.name}</span><span>{score[k]}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10"><div className={`cmp-fill ${best.length === 1 && best[0] === s ? 'is-best' : ''}`} style={{ width: `${(score[k] / s.reasons.length) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mb-0 mt-3 text-white">
        {best.length === 0 ? 'Your answer shows here.' : best.length === 1 ? <>Your answers point to <strong>{best[0].name}</strong>.</> : <>It is a tie between {best.map((b) => b.name).join(' and ')}. Keep tapping, or read the differences below.</>}
      </p></div>
    </div>
  )
}
