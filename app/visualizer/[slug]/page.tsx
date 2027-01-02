import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Nav } from '@/components/Nav'
import { CopilotProvider } from '@/components/CopilotProvider'
import { CopilotBubble } from '@/components/CopilotBubble'
import { CopilotDrawer } from '@/components/CopilotDrawer'
import { SimulatorShare } from '@/components/visualizer/SimulatorShare'
import { EmbedThis } from '@/components/visualizer/EmbedThis'
import {
  SIMULATORS,
  getSimulator,
  type SimulatorId,
  resolveSimulatorId,
} from '@/lib/simulators'
import { jsonldScript } from '@/lib/seo/jsonld'
import { WeeklyChallenge } from '@/components/play/WeeklyChallenge'
import { UseCases } from '@/components/visualizer/UseCases'
import { SIMULATOR_USES } from '@/lib/simulator-uses'
import { COMPONENTS } from '@/components/visualizer/simulator-components'
import { hreflangFor } from '@/lib/hreflang'

// NEXT_PUBLIC_SITE_URL is set to the *.vercel.app deployment URL in some
// environments. Emitting that as the canonical tells Google the content lives
// on the preview domain, which is worse than having no canonical at all. Every
// other file in this repo guards the same way — keep this consistent.
const SITE =
  process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('vercel.app')
    ? process.env.NEXT_PUBLIC_SITE_URL
    : 'https://www.r2bot.in'

export const revalidate = 86400

// Anything not returned by generateStaticParams 404s properly instead of being
// rendered on demand. Without this an unknown slug returned HTTP 200 with a
// "not found" body — a soft 404, which Google will index as a real page.
// Legacy aliases are handled as 308 redirects in next.config.mjs, so they never
// reach this route.
export const dynamicParams = false

export function generateStaticParams() {
  return SIMULATORS.map((s) => ({ slug: s.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const id = resolveSimulatorId(slug)
  const sim = id ? getSimulator(id) : undefined
  if (!sim) return { title: 'Simulator not found · R2BOT' }

  const url = `${SITE}/visualizer/${sim.id}`
  return {
    title: sim.heading,
    description: sim.description,
    keywords: sim.keywords,
    alternates: { canonical: url, languages: hreflangFor(`/visualizer/${sim.id}`, ['en', 'hi']) },
    openGraph: {
      title: sim.heading,
      description: sim.description,
      url,
      siteName: 'R2BOT',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: sim.heading,
      description: sim.description,
    },
  }
}

export default async function SimulatorPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // With dynamicParams = false only canonical ids reach this point; aliases are
  // 308-redirected by next.config.mjs before routing. resolveSimulatorId still
  // runs as a safety net.
  const id = resolveSimulatorId(slug)
  if (!id) notFound()

  const sim = getSimulator(id)
  if (!sim) notFound()

  const Component = COMPONENTS[id]
  const url = `${SITE}/visualizer/${sim.id}`

  // SoftwareApplication is the right type for a free interactive tool, and is
  // what makes this eligible for app-style treatment in search results.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: sim.heading,
    url,
    description: sim.description,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any (web browser)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'R2BOT', url: SITE },
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Simulators', item: `${SITE}/visualizer` },
      { '@type': 'ListItem', position: 2, name: sim.title, item: url },
    ],
  }

  const others = SIMULATORS.filter((s) => s.id !== sim.id).slice(0, 6)

  return (
    <CopilotProvider>
      <Nav />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonldScript(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonldScript(breadcrumbLd) }}
      />

      <main id="main-content" style={{ paddingTop: 120, paddingBottom: 90 }}>
        <div className="container" style={{ maxWidth: 1100 }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: '#5F6B78', marginBottom: 14 }}>
            <Link href="/visualizer" style={{ color: '#5F6B78' }}>
              Simulators
            </Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#45505C' }}>{sim.title}</span>
          </nav>

          <h1
            className="display"
            style={{ fontSize: 'clamp(30px, 4.2vw, 46px)', margin: '0 0 12px', color: '#12171E' }}
          >
            {sim.heading}
          </h1>
          <p style={{ fontSize: 18, color: '#45505C', margin: '0 0 6px', maxWidth: 680 }}>
            {sim.blurb}
          </p>
          <p style={{ fontSize: 14, color: '#5F6B78', margin: '0 0 18px' }}>
            Free · runs in your browser · no signup, no install
          </p>

          {/* The tool itself sits as high on the page as possible — someone
              arriving from a shared link wants to play with it, not read. */}
          <div className="dark-zone rounded-2xl bg-[#0E151E] p-3 sm:p-5" style={{ marginTop: 8, marginBottom: 20 }}>
            <Component />
          </div>

          <WeeklyChallenge lang="en" sim={sim.id} />
          <SimulatorShare id={sim.id} title={sim.heading} url={url} />

          <section style={{ marginTop: 46 }}>
            <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 14px' }}>
              What you can do here
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20, color: '#45505C', fontSize: 15, lineHeight: 1.9 }}>
              {sim.whatYouCanDo.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <UseCases lang="en" use={SIMULATOR_USES.en[sim.id as SimulatorId]} />

          {sim.lesson && (
            <section style={{ marginTop: 36 }}>
              <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 12px' }}>
                Go deeper
              </h2>
              <Link
                href={sim.lesson.href}
                style={{
                  display: 'inline-block', padding: '12px 20px', borderRadius: 12,
                  border: `1px solid ${sim.accent}55`, background: `${sim.accent}14`,
                  color: sim.accent, fontWeight: 700, fontSize: 15,
                }}
              >
                {sim.lesson.title} →
              </Link>
            </section>
          )}

          {/* The link-earning block. Deliberately above "Related concepts":
              anyone still reading this far is the kind of person who might host
              the tool, and the share row's small "Embed" button was invisible. */}
          <EmbedThis id={sim.id} title={sim.heading} url={url} />

          <section style={{ marginTop: 36 }}>
            <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 12px' }}>
              Related concepts
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {sim.related.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  style={{
                    padding: '8px 14px', borderRadius: 999, fontSize: 14,
                    border: '1px solid rgba(18, 23, 30, 0.108)',
                    background: 'rgba(18, 23, 30, 0.018)', color: '#45505C',
                  }}
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </section>

          <section style={{ marginTop: 46 }}>
            <h2 className="display" style={{ fontSize: 24, color: '#12171E', margin: '0 0 14px' }}>
              More simulators
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 12,
              }}
            >
              {others.map((s) => (
                <Link
                  key={s.id}
                  href={`/visualizer/${s.id}`}
                  className="r2-lift"
                  style={{
                    display: 'block', padding: 16, borderRadius: 14,
                    border: '1px solid rgba(18, 23, 30, 0.09)',
                    background: 'var(--surface-1)',
                  }}
                >
                  <div style={{ color: '#12171E', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                    {s.title}
                  </div>
                  <div style={{ color: '#5F6B78', fontSize: 13, lineHeight: 1.5 }}>{s.blurb}</div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <CopilotBubble />
      <CopilotDrawer />
    </CopilotProvider>
  )
}
