'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/icons/Icon'
import type { Word } from '@/lib/words'

const T = {
  en: { ask: 'Which word is this?', right: (w: string) => `Yes, ${w}.`, wrong: 'Not that one. Try again.', next: 'Next', score: (n: number, of: number) => `${n} of ${of}`, done: (n: number, of: number) => (n === of ? 'All of them, first time. You speak robot.' : `${n} of ${of} on the first try. Another round will stick better.`), again: 'Play again', wall: 'All the words, in pictures', wallSub: 'Tap a picture to see what it means.', more: 'Tell me more', sim: 'Try it' },
  hi: { ask: 'यह कौन सा शब्द है?', right: (w: string) => `हाँ, ${w}।`, wrong: 'यह नहीं। फिर कोशिश कीजिए।', next: 'अगला', score: (n: number, of: number) => `${of} में से ${n}`, done: (n: number, of: number) => (n === of ? 'सब पहली बार में सही! अब आप रोबोट की भाषा जानते हैं।' : `पहली बार में ${of} में से ${n} सही। एक बार और खेलिए, बेहतर याद रहेगा।`), again: 'फिर से खेलिए', wall: 'सारे शब्द, तस्वीरों में', wallSub: 'मतलब जानने के लिए तस्वीर छुइए।', more: 'और जानिए', sim: 'आज़माइए' },
}
const ROUND = 6
/** The same order on the server and in the browser; shuffled again after the page is ready. */
const mix = <X,>(a: X[], seed: number) => { const b = [...a]; let s = seed; for (let i = b.length - 1; i > 0; i--) { s = (s * 16807 + 11) % 2147483647; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]] } return b }

/** Learn the words by playing: guess from a picture and a meaning, then a wall of pictures to flip. */
export function RobotWords({ words, lang }: { words: Word[]; lang: 'en' | 'hi' }) {
  const t = T[lang]
  const [seed, setSeed] = useState(7)
  const [n, setN] = useState(0)
  const [tried, setTried] = useState<string[]>([])
  const [first, setFirst] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => setSeed(1 + Math.floor(Math.random() * 1e6)), [])
  const round = useMemo(() => mix(words, seed).slice(0, ROUND).map((w, i) => ({ w, options: mix([w, ...mix(words.filter((x) => x.key !== w.key && x.icon !== w.icon), seed + i * 31 + 5).slice(0, 2)], seed + i * 17 + 3) })), [words, seed])
  const over = n >= ROUND, now = round[Math.min(n, ROUND - 1)], won = tried.includes(now.w.key)
  const guess = (k: string) => { if (won) return; if (k === now.w.key && tried.length === 0) setFirst(first + 1); setTried([...tried, k]) }
  const restart = () => { setSeed(seed + 101); setN(0); setTried([]); setFirst(0) }
  return (
    <>
      <section className="wd-game dark-zone">
        <div className="wd-pic" key={over ? 'end' : now.w.key}><Icon name={over ? 'trophy' : now.w.icon} size="100%" live /></div>
        <div aria-live="polite">
          {over ? (
            <><p className="wd-mean">{t.done(first, ROUND)}</p><button type="button" className="wd-next" onClick={restart}>{t.again}</button></>
          ) : (
            <>
              <p className="wd-mean">{now.w.plain}</p>
              <p className="mb-3 mt-5 text-slate-300">{won ? t.right(now.w.name) : tried.length ? t.wrong : t.ask}</p>
              <div className="wd-options">{now.options.map((o) => <button key={o.key} type="button" onClick={() => guess(o.key)} disabled={won} className={tried.includes(o.key) ? (o.key === now.w.key ? 'is-right' : 'is-wrong') : ''}>{o.name}</button>)}</div>
              <div className="mt-5 flex min-h-[52px] items-center justify-between gap-4">
                <span className="wd-dots" aria-label={t.score(n + 1, ROUND)}>{round.map((r, i) => <i key={r.w.key} className={i < n || (i === n && won) ? 'is-on' : ''} />)}</span>
                {won && <button type="button" className="wd-next" onClick={() => { setN(n + 1); setTried([]) }}>{t.next}</button>}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="pt-16">
        <h2 className="h-head">{t.wall}</h2>
        <p className="r2-lede mt-2">{t.wallSub}</p>
        <ul className="wd-wall">
          {words.map((w) => {
            const on = open === w.key
            return (
              <li key={w.key} className={on ? 'is-open' : ''}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : w.key)}>
                  <Icon name={w.icon} size={on ? 52 : 68} live={on} />
                  <span className="block text-lg font-semibold leading-tight">{w.name}{w.also && <span className="block text-sm font-normal text-slate-400">{w.also}</span>}</span>
                </button>
                {/* Always in the page, so a search engine and a screen reader can find it. */}
                <div hidden={!on} className="wd-text">
                  <p className="m-0">{w.plain}</p>
                  <p className="m-0 mt-2 flex flex-wrap gap-x-4">{w.sim && <Link href={w.sim} className="wd-link">{t.sim}</Link>}{w.more && <Link href={w.more} className="wd-link">{t.more}</Link>}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
