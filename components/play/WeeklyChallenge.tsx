'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Icon, IconTile } from '@/components/icons/Icon'
import { simIcon } from '@/lib/topic-icons'
import { PLAY_EVENT, challengeFor, weekOf, type Play } from '@/lib/weekly-challenge'

const KEY = 'r2bot_week_done'
const T = {
  en: { title: 'This week’s challenge', go: 'Take the challenge', done: 'Done! A new challenge starts on Monday.', again: 'Play again', tip: 'You will see a tick here when you do it.' },
  hi: { title: 'इस हफ़्ते की चुनौती', go: 'चुनौती लीजिए', done: 'हो गया! नई चुनौती सोमवार को आएगी।', again: 'फिर खेलिए', tip: 'पूरा होते ही यहाँ सही का निशान दिखेगा।' },
} as const

/**
 * With `sim`, this sits under that simulator, shows only in its week and watches
 * the play. Without it, it is the card that leads there.
 */
export function WeeklyChallenge({ lang, sim }: { lang: 'en' | 'hi'; sim?: string }) {
  const [week, setWeek] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const now = weekOf(new Date())
    setWeek(now)
    let was = false
    try { was = localStorage.getItem(KEY) === String(now) } catch { /* private mode */ }
    setDone(was)
    const c = challengeFor(now)
    if (was || c.sim !== sim) return
    const on = (e: Event) => {
      if (!c.done((e as CustomEvent<Play>).detail)) return
      setDone(true)
      try { localStorage.setItem(KEY, String(now)) } catch { /* private mode: the tick lasts until the page closes */ }
    }
    window.addEventListener(PLAY_EVENT, on)
    return () => window.removeEventListener(PLAY_EVENT, on)
  }, [sim])

  const t = T[lang]
  const c = week === null ? null : challengeFor(week)
  if (sim && c?.sim !== sim) return null
  return (
    <section className={`r2-card flex flex-wrap items-center gap-4 ${sim ? 'my-4' : 'min-h-[8.5rem]'}`} aria-label={t.title}>
      {c && (
        <>
          <IconTile name={done ? 'trophy' : simIcon(c.sim)} />
          <div className="min-w-[14rem] flex-1">
            <h2 className="r2-h3 m-0">{t.title}</h2>
            <p className="r2-body m-0 mt-1">{c[lang]}</p>
            <p className="r2-meta m-0 mt-1" role="status">{done ? <><Icon name="check" size="1.3em" /> {t.done}</> : sim ? t.tip : ''}</p>
          </div>
          {!sim && <Link href={`${lang === 'hi' ? '/hi' : ''}/visualizer/${c.sim}`} className="r2-btn r2-btn--ghost">{done ? t.again : t.go}</Link>}
        </>
      )}
    </section>
  )
}
