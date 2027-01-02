import { IconTile } from '@/components/icons/Icon'
import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteChrome } from '@/components/SiteChrome'
import { AUTHOR } from '@/lib/author'
import { MOMENTS } from '@/lib/history'
import { jsonldScript } from '@/lib/seo/jsonld'

const BASE = 'https://www.r2bot.in'
const url = `${BASE}/history`
const title = 'History of Robots: 11 Moments From 1921 to 2023'
const description = 'How robots went from a word in a play to driving on the Moon. Eleven moments in plain words, each with its source and something you can try.'
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: 'article', url, title, description, images: ['/og-default.png'] },
}

export default function HistoryPage() {
  return (
    <SiteChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript({
        '@context': 'https://schema.org', '@type': 'Article', headline: title, description, url, inLanguage: 'en',
        dateModified: '2027-01-02', author: { '@type': 'Organization', name: AUTHOR.name, url: BASE }, publisher: { '@type': 'Organization', name: 'R2BOT', url: BASE },
        citation: MOMENTS.flatMap((m) => m.sources.map((s) => s.url)),
      }) }} />
      <main id="main-content" className="r2-wrap r2-wrap--narrow pb-16 pt-28">
        <h1 className="r2-h1">The history of robots, in eleven moments</h1>
        <p className="r2-lede">The word robot comes from a play. A hundred years later, robots had driven on Mars and on the Moon. Here is how it happened, with the source for every moment.</p>
        <ol className="r2-time">
          {MOMENTS.map((m) => (
            <li key={m.year} className="r2-flow text-slate-300">
              <IconTile name={m.icon} />
              <p className="r2-time__year">{m.year}{m.india ? ' · India' : ''}</p>
              <h2 className="r2-h2">{m.title}</h2>
              <p>{m.what}</p>
              <p><strong className="text-slate-100">Why it still matters.</strong> {m.today}</p>
              <p><Link href={m.link.href} className="r2-btn r2-btn--ghost">{m.link.label}</Link></p>
              <p className="r2-meta">Source: {m.sources.map((s, i) => <span key={s.url}>{i > 0 && '; '}<a href={s.url} className="r2-link" target="_blank" rel="noopener">{s.name}</a></span>)}</p>
            </li>
          ))}
        </ol>
        <p className="r2-meta mt-14">By {AUTHOR.name}. What is happening now is in <Link href="/news" className="r2-link">the news</Link>. Spotted a mistake? <a href={`mailto:${AUTHOR.email}`} className="r2-link">Tell us</a>.</p>
      </main>
    </SiteChrome>
  )
}
