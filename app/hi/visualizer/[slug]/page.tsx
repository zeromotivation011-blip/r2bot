import { WeeklyChallenge } from '@/components/play/WeeklyChallenge'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { SimulatorShare } from '@/components/visualizer/SimulatorShare'
import { HindiSimulatorText } from '@/components/visualizer/HindiSimulatorText'
import { UseCases } from '@/components/visualizer/UseCases'
import { SIMULATOR_USES } from '@/lib/simulator-uses'
import { COMPONENTS } from '@/components/visualizer/simulator-components'
import { SIMULATORS, getSimulator, type SimulatorId } from '@/lib/simulators'
import { SIMULATORS_HI } from '@/lib/simulators-hi'
import { hreflangFor } from '@/lib/hreflang'
import { jsonldScript } from '@/lib/seo/jsonld'

const SITE = 'https://www.r2bot.in'

export const revalidate = 86400
export const dynamicParams = false

export function generateStaticParams() {
  return SIMULATORS.map((s) => ({ slug: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const sim = getSimulator(slug)
  if (!sim) return {}
  const hi = SIMULATORS_HI[sim.id]
  const url = `${SITE}/hi/visualizer/${sim.id}`
  return {
    title: hi.heading,
    description: hi.description,
    alternates: { canonical: url, languages: hreflangFor(`/visualizer/${sim.id}`, ['en', 'hi']) },
    openGraph: { title: hi.heading, description: hi.description, url, siteName: 'R2BOT', type: 'website', locale: 'hi_IN' },
  }
}

export default async function HindiSimulatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sim = getSimulator(slug)
  if (!sim) notFound()
  const id = sim.id as SimulatorId
  const hi = SIMULATORS_HI[id]
  const Component = COMPONENTS[id]
  const url = `${SITE}/hi/visualizer/${id}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: hi.heading,
    url,
    description: hi.description,
    inLanguage: 'hi',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any (web browser)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true,
  }

  return (
    <main id="main-content" style={{ paddingTop: 120, paddingBottom: 90 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }} />
      <div className="container" style={{ maxWidth: 1100 }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: 14, marginBottom: 14, color: '#5F6B78' }}>
          <Link href="/hi/visualizer" style={{ color: '#5F6B78' }}>सिम्युलेटर</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <span>{hi.title}</span>
        </nav>
        <h1 className="display" style={{ fontSize: 'clamp(28px, 4vw, 42px)', lineHeight: 1.3, margin: '0 0 12px', color: '#12171E' }}>
          {hi.heading}
        </h1>
        <p style={{ fontSize: 18, color: '#45505C', margin: '0 0 6px', maxWidth: 680 }}>{hi.blurb}</p>
        <p style={{ fontSize: 14, color: '#5F6B78', margin: '0 0 18px' }}>मुफ़्त · ब्राउज़र में चलता है · साइन-अप या इंस्टॉल की ज़रूरत नहीं</p>

        <HindiSimulatorText>
          <div className="dark-zone rounded-2xl bg-[#0E151E] p-3 sm:p-5" style={{ marginTop: 8, marginBottom: 20 }}>
            <Component />
          </div>
          <SimulatorShare id={id} title={hi.heading} url={url} />
        </HindiSimulatorText>
        <WeeklyChallenge lang="hi" sim={id} />

        <section style={{ marginTop: 46 }}>
          <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 14px' }}>यहाँ आप क्या कर सकते हैं</h2>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#45505C', fontSize: 16, lineHeight: 1.9 }}>
            {hi.whatYouCanDo.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </section>

        <UseCases lang="hi" use={SIMULATOR_USES.hi[id]} />

        <section style={{ marginTop: 46 }}>
          <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 14px' }}>और सिम्युलेटर</h2>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 0, listStyle: 'none' }}>
            {SIMULATORS.filter((s) => s.id !== id).map((s) => (
              <li key={s.id}>
                <Link href={`/hi/visualizer/${s.id}`} style={{ display: 'inline-block', padding: '10px 16px', borderRadius: 999, border: '1px solid rgba(18, 23, 30, 0.108)', color: '#45505C' }}>
                  {SIMULATORS_HI[s.id].title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
