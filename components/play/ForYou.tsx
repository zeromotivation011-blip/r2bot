'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/components/auth/AuthProvider'
import { Icon, IconTile, type GlyphName } from '@/components/icons/Icon'
import { loadSupabaseBrowser } from '@/lib/supabase/lazy'
import { FOR_YOU_KEYS, KEYS, TOPIC, TOPICS, interests, levelOf, suggest, toState, type Item, type Kind, type State, type Topic } from '@/lib/for-you'
import { WeeklyChallenge } from './WeeklyChallenge'

const T = {
  en: {
    title: 'For you', lede: 'Your next step, picked from what you open and finish here.', empty: 'Nothing here yet, so here is a good place to start. Tell us what you like and the picks will change.',
    next: 'Do this next', kind: { learn: 'Learn', play: 'Play', make: 'Go further', read: 'Read' } as Record<Kind, string>, like: 'What do you like?', likeSub: 'Tap as many as you want.', because: 'Because you like',
    level: 'Your level', names: ['Starting out', 'Finding your way', 'Ready to build'], count: (n: number) => (n === 1 ? '1 thing finished' : `${n} things finished`), left: (n: number) => `${n} more to the next level`, topLevel: 'You are at the top level. Try a project.', test: 'Check my level in 2 minutes',
    recent: 'Recently opened', save: 'Keep this on every device', saveSub: 'Sign in free. Your progress is saved and the Friday email can match what you like.', sign: 'Sign in', saved: 'Saved to your account', dash: 'My courses and certificates',
    clear: 'Clear my history', cleared: 'Cleared.', privacy: 'This list is kept on your device. If you sign in, it is saved to your account too.',
  },
  hi: {
    title: 'आपके लिए', lede: 'आप यहाँ जो खोलते और पूरा करते हैं, उसी से चुना गया अगला कदम।', empty: 'अभी यहाँ कुछ नहीं है, इसलिए शुरुआत के लिए ये अच्छे हैं। बताइए आपको क्या पसंद है, सुझाव बदल जाएँगे।',
    next: 'अब यह कीजिए', kind: { learn: 'सीखिए', play: 'खेलिए', make: 'आगे बढ़िए', read: 'पढ़िए' } as Record<Kind, string>, like: 'आपको क्या पसंद है?', likeSub: 'जितने चाहें चुनिए।', because: 'क्योंकि आपको पसंद है',
    level: 'आपका स्तर', names: ['शुरुआत', 'रास्ते पर', 'बनाने के लिए तैयार'], count: (n: number) => `${n} चीज़ें पूरी`, left: (n: number) => `अगले स्तर तक ${n} और`, topLevel: 'आप सबसे ऊपर के स्तर पर हैं। अब एक प्रोजेक्ट बनाइए।', test: '2 मिनट में अपना स्तर जाँचिए (अंग्रेज़ी में)',
    recent: 'हाल में खोला', save: 'इसे हर डिवाइस पर रखिए', saveSub: 'मुफ़्त साइन-इन कीजिए। आपकी प्रगति सुरक्षित रहेगी और शुक्रवार का ईमेल आपकी पसंद के हिसाब से होगा।', sign: 'साइन-इन', saved: 'आपके अकाउंट में सुरक्षित है', dash: 'मेरे कोर्स और सर्टिफ़िकेट',
    clear: 'मेरा इतिहास मिटाइए', cleared: 'मिटा दिया।', privacy: 'यह सूची आपके डिवाइस पर रहती है। साइन-इन करने पर आपके अकाउंट में भी सुरक्षित होती है।',
  },
} as const

function readState(): State {
  const raw: Record<string, unknown> = {}
  for (const k of FOR_YOU_KEYS) { try { const v = localStorage.getItem(k); raw[k] = v === null ? null : v.startsWith('[') ? JSON.parse(v) : v } catch { raw[k] = null } }
  return toState(raw)
}
/** Hindi readers go to the Hindi page where there is one. */
const open = (i: Item, lang: 'en' | 'hi') => (lang === 'hi' && i.hi ? `/hi${i.href}` : i.href)

export function ForYou({ items, lang }: { items: Item[]; lang: 'en' | 'hi' }) {
  const t = T[lang]
  const { user } = useAuth()
  const [s, setS] = useState<State>(() => toState({}))
  const [note, setNote] = useState('')
  useEffect(() => {
    const sync = () => setS(readState())
    sync()
    window.addEventListener('r2bot-synced', sync)
    return () => window.removeEventListener('r2bot-synced', sync)
  }, [])

  const picks = useMemo(() => suggest(s, items), [s, items])
  const like = useMemo(() => interests(s, items), [s, items])
  const best = TOPICS.reduce((a, b) => (like[b] > like[a] ? b : a))
  const lv = levelOf(s)
  const fresh = s.seen.length === 0 && lv.done === 0 && s.likes.length === 0
  const by = useMemo(() => new Map(items.map((i) => [i.href, i])), [items])
  const recent = s.seen.map((p) => by.get(p)).filter((i): i is Item => Boolean(i)).slice(0, 5)

  const toggle = (x: Topic) => {
    const likes = s.likes.includes(x) ? s.likes.filter((y) => y !== x) : [...s.likes, x]
    setS({ ...s, likes })
    try { localStorage.setItem(KEYS.likes, JSON.stringify(likes)) } catch { /* private mode */ }
  }
  const clear = async () => {
    try { for (const k of [KEYS.seen, KEYS.likes]) localStorage.removeItem(k) } catch { /* private mode */ }
    if (user) { const sb = await loadSupabaseBrowser(); await sb.from('user_progress_sync').delete().eq('user_id', user.id).in('progress_key', [KEYS.seen, KEYS.likes]) }
    setS(readState()); setNote(t.cleared)
  }

  return (
    <main id="main-content" lang={lang} className="r2-wrap pb-16 pt-28">
      <h1 className="r2-h1">{t.title}</h1>
      <p className="r2-lede">{fresh ? t.empty : t.lede}</p>

      <h2 className="r2-h2 pt-10">{t.next}</h2>
      {!fresh && like[best] > 0 && <p className="r2-body m-0 mt-2 flex items-center gap-2"><Icon name={TOPIC[best].icon} size={22} /> {t.because}: {TOPIC[best][lang]}</p>}
      <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
        {picks.map((i, n) => (
          <li key={i.href}>
            <Link href={open(i, lang)} className={`r2-card r2-card--interactive flex h-full items-center gap-4 ${n === 0 ? 'r2-card--next' : ''}`}>
              <IconTile name={i.icon} size={64} />
              <span><span className="r2-meta block">{t.kind[i.kind]}</span><span className="block text-lg font-semibold">{(lang === 'hi' && i.hi) || i.en}</span></span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-8 pt-14 lg:grid-cols-2">
        <section>
          <h2 className="r2-h2">{t.like}</h2>
          <p className="r2-body mt-2">{t.likeSub}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {TOPICS.map((x) => <button key={x} type="button" aria-pressed={s.likes.includes(x)} onClick={() => toggle(x)} className={`r2-pick inline-flex items-center gap-2 text-left ${s.likes.includes(x) ? 'r2-pick--on' : ''}`}><Icon name={TOPIC[x].icon as GlyphName} size={22} /> {TOPIC[x][lang]}</button>)}
          </div>
        </section>
        <section>
          <h2 className="r2-h2">{t.level}: {t.names[lv.level - 1]}</h2>
          <p className="r2-body mt-2">{t.count(lv.done)}. {lv.level === 3 ? t.topLevel : t.left(Math.max(0, lv.to - lv.done))}</p>
          <div className="r2-meter mt-4"><span style={{ width: `${Math.min(100, Math.max(3, ((lv.done - lv.from) / (lv.to - lv.from)) * 100))}%` }} /></div>
          <p className="mt-4"><Link href="/diagnostic" className="r2-btn r2-btn--ghost">{t.test}</Link></p>
        </section>
      </div>

      <div className="pt-12"><WeeklyChallenge lang={lang} /></div>

      <div className="grid gap-8 pt-14 lg:grid-cols-2">
        {recent.length > 0 && (
          <section>
            <h2 className="r2-h2">{t.recent}</h2>
            <ul className="r2-linklist mt-4">{recent.map((i) => <li key={i.href}><Link href={open(i, lang)}>{(lang === 'hi' && i.hi) || i.en}</Link></li>)}</ul>
          </section>
        )}
        <section>
          <h2 className="r2-h2">{user ? t.saved : t.save}</h2>
          {!user && <p className="r2-body mt-2">{t.saveSub}</p>}
          <p className="mt-4">{user ? <Link href="/dashboard" className="r2-btn r2-btn--ghost">{t.dash}</Link> : <Link href="/login" className="r2-btn r2-btn--primary">{t.sign}</Link>}</p>
        </section>
      </div>
      <p className="r2-meta pt-12">{t.privacy} <button type="button" className="r2-link" onClick={clear}>{t.clear}</button> <span role="status">{note}</span></p>
    </main>
  )
}
