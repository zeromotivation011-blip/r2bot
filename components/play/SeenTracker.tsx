'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { hasSupabaseSessionCookie } from '@/lib/supabase/lazy'
import { KEYS, MAX_SEEN, seenPath } from '@/lib/for-you'

const ASK_AGAIN_DAYS = 14
const DISMISSED = 'r2bot_signin_ask'
const QUIET = /^\/(kids|login|signup|auth|admin|dashboard|profile|confirm|privacy|terms|for-you|hi\/for-you|visualizer\/embed|app|verify|courses\/[^/]+\/)/
const T = {
  en: { text: 'Like it here? Sign in free to keep your place on every device.', sign: 'Sign in', page: 'See what to do next', close: 'Close' },
  hi: { text: 'पसंद आ रहा है? मुफ़्त साइन-इन कीजिए, ताकि आपकी प्रगति हर डिवाइस पर रहे।', sign: 'साइन-इन', page: 'आगे क्या करें, देखिए', close: 'बंद करें' },
}

/**
 * Remembers, on this device only, which lessons and simulators were opened, so
 * /for-you can suggest the next one. Nothing is recorded in the kids area.
 * From the third page on, a signed-out visitor sees one small bar. It covers
 * nothing that matters, closes with one tap and then stays away for two weeks.
 */
export function SeenTracker() {
  const path = usePathname() ?? '/'
  const [ask, setAsk] = useState(false)
  useEffect(() => {
    setAsk(false)
    if (path.startsWith('/kids') || path.startsWith('/admin')) return
    try {
      const here = seenPath(path)
      if (here) {
        const was: unknown = JSON.parse(localStorage.getItem(KEYS.seen) || '[]')
        const list = Array.isArray(was) ? was.filter((x) => x !== here) : []
        localStorage.setItem(KEYS.seen, JSON.stringify([here, ...list].slice(0, MAX_SEEN)))
      }
      const pages = Number(sessionStorage.getItem('r2bot_pages') || 0) + 1
      sessionStorage.setItem('r2bot_pages', String(pages))
      const last = Number(localStorage.getItem(DISMISSED) || 0)
      if (pages > 2 && !QUIET.test(path) && !hasSupabaseSessionCookie() && Date.now() - last > ASK_AGAIN_DAYS * 864e5) setAsk(true)
    } catch { /* private mode: nothing is remembered and nothing is asked */ }
  }, [path])

  if (!ask) return null
  const hi = path === '/hi' || path.startsWith('/hi/')
  const t = hi ? T.hi : T.en
  const close = () => { setAsk(false); try { localStorage.setItem(DISMISSED, String(Date.now())) } catch { /* private mode */ } }
  return (
    <aside className="r2-ask" aria-label={t.sign}>
      <p className="m-0">{t.text}</p>
      <div className="flex items-center gap-2">
        <Link href="/login" className="r2-btn r2-btn--ghost" onClick={close}>{t.sign}</Link>
        <Link href={hi ? '/hi/for-you' : '/for-you'} className="r2-link px-2">{t.page}</Link>
      </div>
      <button type="button" className="r2-ask__x" onClick={close} aria-label={t.close}>×</button>
    </aside>
  )
}
