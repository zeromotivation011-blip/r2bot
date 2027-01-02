'use client'

import Link from 'next/link'
import { Icon, IconTile } from '@/components/icons/Icon'
import { PATH_ICON } from '@/lib/topic-icons'
import { usePathDone } from './progress'

/** The five steps, with a tick on each one you have finished. */
export function PathSteps({ steps, lang }: { steps: readonly (readonly [string, string, string])[]; lang: 'en' | 'hi' }) {
  const done = usePathDone()
  const slugs = steps.map((s) => s[2].split('/').pop() ?? '')
  const n = slugs.filter((s) => done.includes(s)).length
  const next = slugs.findIndex((s) => !done.includes(s))
  return (
    <>
      <ol className="m-row m-0 mt-6 list-none space-y-3 p-0">
        {steps.map(([name, example, href], i) => {
          const ok = done.includes(slugs[i])
          return (
            <li key={href}>
              <Link href={href} className={`r2-card r2-card--interactive path-card flex items-center gap-4 p-4 ${n > 0 && i === next ? 'r2-card--next' : ''}`}>
                <IconTile name={PATH_ICON[i]} />
                <span className="flex-1">
                  <span className="block text-lg font-semibold">{i + 1}. {name}</span>
                  <span className="block text-slate-400">{example}</span>
                </span>
                {ok && <><Icon name="check" size={28} /><span className="sr-only">{lang === 'hi' ? 'पूरा हुआ' : 'Done'}</span></>}
              </Link>
            </li>
          )
        })}
      </ol>
      <div className="mt-4" aria-live="polite">
        {n > 0 && (
          <>
            <p className="r2-body m-0">{n === steps.length ? (lang === 'hi' ? 'पाँचों कदम पूरे। शाबाश!' : 'All five steps done. Well done!') : lang === 'hi' ? `${steps.length} में से ${n} कदम पूरे` : `${n} of ${steps.length} steps done`}</p>
            <div className="r2-meter mt-2"><span style={{ width: `${(n / steps.length) * 100}%` }} /></div>
          </>
        )}
      </div>
    </>
  )
}
