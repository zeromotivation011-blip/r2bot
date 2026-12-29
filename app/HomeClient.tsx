'use client'

import { useState } from 'react'
import Link from 'next/link'
import { trackLead } from '@/lib/analytics'
import ContinueStrip from '@/components/landing/ContinueStrip'

// One start, three places to go, one email ask (30 Dec 2026). The page used to
// offer 66 links and four ways to learn; visitors could not tell where to begin.
const PLACES = [
  { name: 'Simulators', sub: 'Move a slider and watch a robot react', href: '/visualizer' },
  { name: 'Topics', sub: 'Look up any robotics idea in plain English', href: '/atlas' },
  { name: 'Robots', sub: 'Meet the robots people talk about', href: '/robots' },
]

export default function HomeClient({ liveLessons }: { liveLessons: { slug: string; title: string }[] }) {
  return (
    <main style={{ background: 'var(--void)', color: '#fff' }}>
      <section className="r2-section r2-home-hero">
        <div className="r2-wrap" style={{ textAlign: 'center' }}>
          <h1 className="r2-display" style={{ marginInline: 'auto' }}>Learn robotics, fast.</h1>
          <p className="r2-lede" style={{ marginInline: 'auto' }}>
            One idea a minute, in plain words. For students, engineers and anyone curious.
          </p>
          <div className="r2-hero__actions" style={{ justifyContent: 'center' }}>
            <Link href="/shorts" className="r2-btn r2-btn--primary">Start with a 1-minute lesson</Link>
          </div>
          <p style={{ marginTop: '1.25rem' }}>
            <a href="/hi" className="r2-link" lang="hi">हिन्दी में सीखें</a>
          </p>
        </div>
      </section>

      <ContinueStrip lessons={liveLessons} />

      <section className="r2-section r2-section--band">
        <div className="r2-wrap">
          <ul className="r2-index r2-places">
            {PLACES.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="r2-index__row">
                  <span className="r2-h3">{r.name}</span>
                  <span className="r2-body r2-index__sub">{r.sub}</span>
                  <span className="r2-index__arrow" aria-hidden>&rarr;</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NewsletterCTA />

      <p className="r2-meta" style={{ textAlign: 'center', padding: '32px 20px' }}>
        Want a longer path? <Link href="/courses" className="r2-link">Free video courses</Link>
      </p>

      <style jsx global>{`
        :global(body) { background: var(--void); }
      `}</style>
    </main>
  )
}

// ─── NEWSLETTER ───────────────────────────────────────────────────────────
function NewsletterCTA() {
  const [email, setEmail] = useState('')
  // Honeypot: a real person never sees this field, so anything in it is a bot.
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle')
  const [errText, setErrText] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading'); setErrText(null)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'home-digest', page: '/', honeypot: trap }),
      })
      const json = await res.json()
      if (json.ok) { setStatus('ok'); setEmail(''); trackLead('home-digest') }
      else { setStatus('err'); setErrText(json.error || 'Something went wrong.') }
    } catch {
      setStatus('err'); setErrText('Network error. Try again.')
    }
  }

  return (
    <section style={{ padding: '72px 20px', background: 'var(--void)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        <p className="r2-eyebrow">R2BOT Weekly</p>
        <h2 className="r2-h2" style={{ marginBottom: 12 }}>
          This week in robotics, every Friday
        </h2>
        <p className="r2-body" style={{ marginInline: 'auto', marginBottom: 28 }}>
          IFR reports, new research, standout robotics startups, and R2BOT updates. Curated, not dumped.
        </p>
        <form onSubmit={submit} style={{ display: 'flex', gap: 10, maxWidth: 440, margin: '0 auto 12px', flexWrap: 'wrap' }}>
          <input
            type="text" tabIndex={-1} autoComplete="off" aria-hidden value={trap}
            onChange={e => setTrap(e.target.value)} name="company"
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />
          <input
            type="email" required value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            style={{
              flex: '1 1 200px', minWidth: 0, background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f4f4f5', padding: '12px 16px',
              borderRadius: 12, fontSize: 14, outline: 'none',
            }}
          />
          <button
            type="submit" disabled={status === 'loading'}
            style={{
              padding: '12px 20px', flex: '1 1 auto', background: 'var(--amber)', color: 'var(--amber-ink)',
              fontWeight: 650, fontSize: 14, border: 'none',
              borderRadius: 999, cursor: 'pointer', whiteSpace: 'nowrap', minHeight: 44,
              opacity: status === 'loading' ? 0.6 : 1,
            }}
          >
            {status === 'loading' ? '…' : 'Subscribe'}
          </button>
        </form>
        {status === 'ok'  && <p style={{ color: 'var(--green)', fontSize: 13 }}>✓ Subscribed. Welcome to R2BOT Weekly.</p>}
        {status === 'err' && <p style={{ color: '#F87171', fontSize: 13 }} role="alert">{errText}</p>}
        <p className="r2-meta" style={{ marginTop: 8 }}>One email a week. Free. We never ask for your phone number or share your email. Unsubscribe anytime.</p>
      </div>
    </section>
  )
}

