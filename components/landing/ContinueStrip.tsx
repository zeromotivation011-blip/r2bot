'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/icons/Icon'
import { KEYS } from '@/lib/for-you'

/** For someone who has been here before: one line that leads to their own page. */
export default function ContinueStrip({ lang }: { lang: 'en' | 'hi' }) {
  const [back, setBack] = useState(false)
  useEffect(() => { try { const v: unknown = JSON.parse(localStorage.getItem(KEYS.seen) || '[]'); setBack(Array.isArray(v) && v.length > 0) } catch { /* private mode */ } }, [])
  if (!back) return null
  return (
    <div className="r2-wrap">
      <Link href={lang === 'hi' ? '/hi/for-you' : '/for-you'} className="r2-card r2-card--interactive flex items-center gap-4 p-4">
        <Icon name="spark" size={28} live />
        <span className="flex-1 font-semibold">{lang === 'hi' ? 'फिर से स्वागत है। आपका अगला कदम तैयार है।' : 'Welcome back. Your next step is ready.'}</span>
        <span className="text-cyan-300">{lang === 'hi' ? 'देखिए' : 'See it'} →</span>
      </Link>
    </div>
  )
}
