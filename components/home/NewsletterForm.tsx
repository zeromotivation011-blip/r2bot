'use client'

import { useState } from 'react'
import { trackLead } from '@/lib/analytics'

const T = {
  en: { label: 'Your email', button: 'Send me the brief', ok: 'Almost done. Check your inbox and confirm your email.', net: 'Network error. Try again.', bad: 'Something went wrong.', small: 'One email a week. Free. Unsubscribe any time.' },
  hi: { label: 'आपका ईमेल', button: 'मुझे भेजिए', ok: 'बस एक कदम और। अपना इनबॉक्स देखिए और ईमेल की पुष्टि कीजिए।', net: 'नेटवर्क में दिक्कत है। दोबारा कोशिश कीजिए।', bad: 'कुछ गड़बड़ हुई।', small: 'हफ़्ते में एक ईमेल, अंग्रेज़ी में। मुफ़्त। जब चाहें बंद कर सकते हैं।' },
}

export function NewsletterForm({ lang }: { lang: 'en' | 'hi' }) {
  const t = T[lang]
  const [email, setEmail] = useState('')
  // Honeypot: a real person never sees this field, so anything in it is a bot.
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle')
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/leads', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'home-digest', page: lang === 'hi' ? '/hi' : '/', honeypot: trap }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (json.ok) { setStatus('ok'); setEmail(''); trackLead('home-digest') }
      else { setStatus('err'); setError(json.error || t.bad) }
    } catch { setStatus('err'); setError(t.net) }
  }

  return (
    <form onSubmit={submit} className="mt-5 max-w-md">
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden value={trap} onChange={(e) => setTrap(e.target.value)} name="company" className="absolute left-[-9999px] h-px w-px opacity-0" />
      <label htmlFor="brief-email" className="mb-2 block text-sm text-slate-300">{t.label}</label>
      <div className="flex flex-wrap gap-2">
        <input id="brief-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"
          className="min-h-[44px] min-w-0 flex-[1_1_200px] rounded-xl border border-white/20 bg-[var(--surface-1)] px-4 text-slate-100" />
        <button type="submit" disabled={status === 'loading'} className="r2-btn r2-btn--ghost">{status === 'loading' ? '…' : t.button}</button>
      </div>
      <p role="status" className={`mb-0 mt-3 text-sm ${status === 'ok' ? 'text-emerald-400' : status === 'err' ? 'text-red-300' : 'text-slate-400'}`}>
        {status === 'ok' ? t.ok : status === 'err' ? error : t.small}
      </p>
    </form>
  )
}
