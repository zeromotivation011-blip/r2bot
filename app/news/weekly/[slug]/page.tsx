import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteChrome } from '@/components/SiteChrome'
import { AUTHOR } from '@/lib/author'
import { jsonldScript } from '@/lib/seo/jsonld'
import { WEEKLY, getWeekly } from '@/lib/weekly'

const BASE = 'https://www.r2bot.in'
export const dynamicParams = false
export const generateStaticParams = () => WEEKLY.map((w) => ({ slug: w.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWeekly((await params).slug)
  if (!w) return {}
  const url = `${BASE}/news/weekly/${w.slug}`
  return {
    title: w.title, description: w.description, alternates: { canonical: url },
    openGraph: { type: 'article', url, title: w.title, description: w.description, publishedTime: w.date, images: ['/og-default.png'] },
  }
}

export default async function WeeklyPage({ params }: Props) {
  const w = getWeekly((await params).slug)
  if (!w) notFound()
  const date = new Date(w.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <SiteChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript({
        '@context': 'https://schema.org', '@type': 'NewsArticle', headline: w.title, description: w.description,
        datePublished: w.date, dateModified: w.date, url: `${BASE}/news/weekly/${w.slug}`, inLanguage: 'en',
        author: { '@type': 'Organization', name: 'R2BOT', url: BASE }, publisher: { '@type': 'Organization', name: 'R2BOT', url: BASE },
        citation: w.stories.flatMap((s) => s.sources.map((x) => x.url)),
      }) }} />
      <main id="main-content" className="r2-wrap r2-wrap--narrow pb-16 pt-28">
        <p className="r2-meta"><Link href="/news" className="r2-link">News</Link> · {date}</p>
        <h1 className="r2-h1 mt-3">{w.title}</h1>
        <p className="r2-lede">{w.description}</p>
        {w.stories.map((s) => (
          <article key={s.id} id={s.id} className="r2-flow mt-14 scroll-mt-24">
            <p className="r2-meta m-0">{s.where}</p>
            <h2 className="r2-h2">{s.title}</h2>
            <p className="text-slate-300">{s.what}</p>
            <h3 className="r2-h3">Why it matters</h3>
            <p className="mt-0 text-slate-300">{s.why}</p>
            <h3 className="r2-h3">In daily life</h3>
            <p className="mt-0 text-slate-300">{s.idea}</p>
            <p><Link href={s.tryIt.href} className="r2-btn r2-btn--ghost">{s.tryIt.label}</Link></p>
            <p className="r2-meta">Source: {s.sources.map((x, i) => <span key={x.url}>{i > 0 && '; '}<a href={x.url} rel="noopener" target="_blank" className="r2-link">{x.name}</a></span>)}</p>
          </article>
        ))}
        <p className="r2-meta mt-14">By {AUTHOR.name}. We open every source before we write, and say so when a number comes only from the company. Spotted a mistake? <a href={`mailto:${AUTHOR.email}`} className="r2-link">Tell us</a>.</p>
      </main>
    </SiteChrome>
  )
}
