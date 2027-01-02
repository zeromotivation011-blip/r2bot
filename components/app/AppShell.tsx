'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const TABS = [
  { label: 'Learn', hi: 'सीखिए', href: '/courses', also: ['/shorts', '/learn', '/academy', '/build', '/diagnostic', '/hi/learn', '/hi/shorts'], d: 'M3 7l9-4 9 4-9 4-9-4zm4 3v5c3 2 7 2 10 0v-5' },
  { label: 'Simulators', hi: 'सिम्युलेटर', href: '/visualizer', also: ['/hi/visualizer'], d: 'M5 9a7 7 0 0114 0v6a3 3 0 01-6 1h-2a3 3 0 01-6-1V9zm3 2h3m-1.500-1.500v3M16 11h.01' },
  { label: 'Explore', hi: 'खोजिए', href: '/explore', also: ['/atlas', '/robots', '/daily-life', '/ai-robotics', '/blog', '/lens', '/hi/ai-robotics', '/hi/atlas', '/compare', '/glossary', '/history'], d: 'M12 3a9 9 0 100 18 9 9 0 000-18zm4 5l-2.500 5.500L8 16l2.500-5.500L16 8z' },
  { label: 'News', hi: 'खबरें', href: '/news', also: ['/india', '/careers'], d: 'M4 5h13v14H6a2 2 0 01-2-2V5zm13 4h3v8a2 2 0 01-2 2M8 9h5M8 13h5' },
  { label: 'Kids', hi: 'बच्चे', href: '/kids', also: [], d: 'M12 3v3M6 8h12v10H6V8zm3.500 4h.01M14.500 12h.01M10 15h4M3 11v4M21 11v4' },
] as const

/** Bottom tabs: the same five places as the menu, in reach of a thumb. On phones, and in the app. CSS decides, so there is no flash. */
export function AppShell() {
  const path = usePathname() ?? '/'
  const hi = path === '/hi' || path.startsWith('/hi/')
  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return
    const go = () => { navigator.serviceWorker.register('/sw.js').catch(() => undefined) }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => window.removeEventListener('load', go)
  }, [])
  return (
    <nav className="r2-tabs" aria-label="Main sections">
      {TABS.map((t) => {
        const on = [t.href, ...t.also].some((h) => path === h || path.startsWith(`${h}/`))
        return (
          <Link key={t.href} href={t.href} aria-current={on ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={t.d} /></svg>
            {hi ? t.hi : t.label}
          </Link>
        )
      })}
    </nav>
  )
}
