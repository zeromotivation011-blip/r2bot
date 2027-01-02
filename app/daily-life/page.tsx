import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteChrome } from '@/components/SiteChrome'
import { jsonldScript } from '@/lib/seo/jsonld'
import { DAILY_FACTS } from '@/lib/daily-life-data'
import { CATEGORY_LABEL, publishedDailyLifeArticles } from '@/lib/daily-life'
import RobotOrNot from './RobotOrNot'

const url = 'https://www.r2bot.in/daily-life'
const description = 'Walk through one ordinary day and guess: robot or not? A washing machine, a metro train, UPI and a drone, each explained in plain words.'

export const metadata: Metadata = {
  title: 'Robots in Daily Life: Is It a Robot or Just a Machine?',
  description,
  alternates: { canonical: url },
  openGraph: { url, title: 'Robot or not? One ordinary day', description, images: ['/og-default.png'] },
}

const FAQ = [
  { q: 'What makes something a robot?', a: 'A robot senses what is around it, decides what to do, and acts in the real world. If one of the three is missing, it is usually a machine or a piece of software.' },
  { q: 'Is a washing machine a robot?', a: 'Most people say no. It does sense, decide and act, but only inside its own box and always for the same job, so it is called an automatic machine.' },
  { q: 'Is artificial intelligence the same as a robot?', a: 'No. Artificial intelligence is software that makes choices. A robot has a body. Some robots use artificial intelligence, and many do not need it.' },
]
const jsonLd = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

export default function DailyLifePage() {
  const articles = publishedDailyLifeArticles()
  return (
    <SiteChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />
      <main id="main-content" className="r2-wrap pb-16 pt-28">
        <h1 className="r2-h1">Robot or not?</h1>
        <p className="r2-lede">You meet clever machines all day. Only some of them are robots. Here is the test: does it sense, decide and act in the real world?</p>
        <div className="mt-8"><RobotOrNot /></div>

        <h2 className="r2-h2 pt-16">Real numbers</h2>
        <ul className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-3">
          {DAILY_FACTS.map((f) => (
            <li key={f.big} className="r2-card">
              <p className="r2-h2">{f.big}</p>
              <p className="r2-body mb-0 mt-2">{f.text}</p>
              <p className="mb-0 mt-2"><a href={f.href} target="_blank" rel="noopener noreferrer" className="r2-link">{f.source}</a></p>
            </li>
          ))}
        </ul>

        <h2 className="r2-h2 pt-16">Read a story</h2>
        <p className="r2-body mt-2">Where robots already work, and what they still cannot do.</p>
        <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/daily-life/${a.slug}`} className="r2-card r2-card--interactive block h-full">
                <span className="r2-meta block">{CATEGORY_LABEL[a.category]} · {a.readTime}</span>
                <span className="mt-1 block font-semibold">{a.title}</span>
                <span className="mt-1 block text-sm text-slate-400">{a.excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="r2-h2 pt-16">Quick answers</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {FAQ.map((f) => (
            <div key={f.q} className="r2-card"><h3 className="r2-h3">{f.q}</h3><p className="r2-body mb-0 mt-2">{f.a}</p></div>
          ))}
        </div>
        <p className="pt-10"><Link href="/learn/what-makes-a-robot" className="r2-btn r2-btn--primary">Learn how a robot thinks</Link></p>
      </main>
    </SiteChrome>
  )
}
