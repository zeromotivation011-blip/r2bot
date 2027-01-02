'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Quiz } from '@/components/lesson/Quiz'
import { IconTile, type GlyphName } from '@/components/icons/Icon'

export interface DayQuestion { slug: string; title: string; icon: GlyphName; q: string; options: readonly string[]; answer: number; why: string }

/** One question a day, the same for everyone that day. No score is kept and nothing is sent. */
export function QuestionOfDay({ items, lang }: { items: DayQuestion[]; lang: 'en' | 'hi' }) {
  const [i, setI] = useState<number | null>(null)
  // The day is only known in the browser, so the question appears after load.
  useEffect(() => { const d = new Date(); setI(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % items.length) }, [items.length])
  const hi = lang === 'hi'
  const it = i === null ? null : items[i]
  return (
    <div className="min-h-[27rem]">
      {it && (
        <>
          <div className="mb-4 flex items-center gap-4"><IconTile name={it.icon} /><p className="r2-body m-0">{hi ? 'विषय' : 'Topic'}: {it.title}</p></div>
          <Quiz key={it.slug} quiz={{ q: it.q, options: it.options, answer: it.answer, right: `${hi ? 'सही।' : 'Correct.'} ${it.why}`, wrong: hi ? 'यह नहीं। एक बार और कोशिश कीजिए।' : 'Not that one. Have another go.' }} />
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`${hi ? '/hi' : ''}/shorts/${it.slug}`} className="r2-btn r2-btn--ghost">{hi ? '1 मिनट का पाठ देखिए' : 'Watch the 1-minute lesson'}</Link>
            <button type="button" className="r2-btn r2-btn--ghost" onClick={() => setI(((i ?? 0) + 1) % items.length)}>{hi ? 'एक और सवाल' : 'Another question'}</button>
          </div>
        </>
      )}
    </div>
  )
}
