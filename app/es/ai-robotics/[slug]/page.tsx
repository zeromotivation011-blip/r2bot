import type { Metadata } from 'next'
import Link from 'next/link'
import InlineSignup from '@/components/InlineSignup'
import { notFound } from 'next/navigation'
import { ES_TOPICS, getEsTopic } from '@/lib/ai-robotics-es'
import { ES_TOPIC_EXTRAS } from '@/lib/ai-robotics-es-extra'
import { SHORTS_ES } from '@/lib/shorts-es'
import { jsonldScript } from '@/lib/seo/jsonld'
import { aiTopicHreflang } from '@/lib/hreflang'

const BASE = 'https://www.r2bot.in'
export function generateStaticParams() { return ES_TOPICS.map((t) => ({ slug: t.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug
  const t = getEsTopic(slug)
  if (!t) return {}
  return { title: t.title, description: t.short.slice(0, 150),
    alternates: { canonical: `${BASE}/es/ai-robotics/${slug}`, languages: aiTopicHreflang(slug) } }
}
/** Lecciones rápidas en español que continúan cada tema. */
const RELATED: Record<string, string[]> = {'what-is-ai-in-robotics': ['feedback-control', 'state-machine'], 'machine-learning-for-robots': ['fruit-recognition', 'computer-vision'], 'computer-vision-for-robots': ['computer-vision', 'fruit-recognition'], 'reinforcement-learning-for-robots': ['robots-learn-to-walk', 'reward-hacking'], 'large-language-models-and-robots': ['state-machine', 'wake-word'], 'sensor-fusion': ['sensor-fusion', 'gyroscope-imu'], 'slam-and-navigation': ['slam', 'slam-loop-closure'], 'path-planning': ['a-star', 'agv-vs-amr'], 'imitation-learning': ['robot-hand-egg', 'laundry-folding'], 'edge-ai-on-small-robots': ['robot-latency', 'drone-stays-level'], 'safety-and-ai-limits': ['safety-cages', 'cobot'], 'ai-robotics-careers': ['ros2', 'line-follower']}
const box = { padding: 16, borderRadius: 12, background: 'rgba(18, 23, 30, 0.024)', border: '1px solid rgba(18, 23, 30, 0.09)' } as const

export default async function EsTopic({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug
  const t = getEsTopic(slug)
  if (!t) notFound()
  const extra = ES_TOPIC_EXTRAS[slug]
  const related = (RELATED[slug] ?? []).filter((x) => SHORTS_ES[x])
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', inLanguage: 'es', headline: t.title, description: t.short, author: { '@type': 'Organization', name: 'R2BOT' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'es', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ]
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '110px 20px 80px' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(ld) }} />
      <Link href="/es/ai-robotics" style={{ color: 'var(--text-2)', fontSize: 13 }}>← IA y robótica</Link>
      <h1 style={{ fontSize: 'clamp(28px,5vw,38px)', fontWeight: 900, color: '#12171E', margin: '8px 0 6px', lineHeight: 1.4 }}>{t.title}</h1>
      <p style={{ color: 'var(--amber)', fontSize: 13, fontWeight: 800, margin: '0 0 16px' }}>{t.level} · unos {t.minutes} min de lectura</p>
      <p style={{ color: '#12171E', fontSize: 19, lineHeight: 1.9 }}>{t.short}</p>
      {t.what.map((p, i) => <p key={i} className="r2-body r2-lesson__p mt-4">{p}</p>)}
      {extra && (
        <>
          <h2 className="r2-h2 r2-lesson__h2">{slug === 'ai-robotics-careers' ? 'Un plan, paso a paso' : 'Cómo funciona, paso a paso'}</h2>
          <ol className="m-0 list-decimal pl-6">{extra.steps.map((x) => <li key={x} className="r2-body mt-2">{x}</li>)}</ol>
        </>
      )}
      <div style={{ ...box, margin: '20px 0' }}><div style={{ color: 'var(--amber)', fontWeight: 800, fontSize: 13 }}>Ejemplo real</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.9 }}>{t.example}</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12, marginBottom: 20 }}>
        <div style={box}><div style={{ color: '#16793A', fontWeight: 800, fontSize: 13 }}>Qué puedes hacer con ello</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.9 }}>{t.withIt}</p></div>
        <div style={box}><div style={{ color: '#D31111', fontWeight: 800, fontSize: 13 }}>Qué pasa sin ello</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.9 }}>{t.without}</p></div>
      </div>
      <div style={{ ...box, marginBottom: 24 }}><div style={{ color: 'var(--amber)', fontWeight: 800, fontSize: 13 }}>Pruébalo tú (5 minutos)</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.9 }}>{t.tryIt}</p></div>
      {extra && (
        <>
          <h2 className="r2-h2 r2-lesson__h2">Un error común</h2>
          <p className="r2-body r2-lesson__p">{extra.mistake}</p>
        </>
      )}
      <h2 style={{ color: '#12171E', fontSize: 22 }}>Preguntas frecuentes</h2>
      {t.faq.map((f) => <div key={f.q} style={{ margin: '12px 0' }}><h3 style={{ color: '#12171E', fontSize: 16, margin: '0 0 4px' }}>{f.q}</h3><p style={{ color: 'var(--text-2)', margin: 0, lineHeight: 1.9 }}>{f.a}</p></div>)}
      {related.length > 0 && (
        <>
          <h2 className="r2-h2 r2-lesson__h2">Sigue con una lección de un minuto</h2>
          <ul className="r2-linklist">{related.map((x) => <li key={x}><Link href={`/es/shorts/${x}`}>{SHORTS_ES[x].title}</Link></li>)}</ul>
        </>
      )}
      <InlineSignup lang="es" />
      <p style={{ color: 'var(--text-2)', marginTop: 28, lineHeight: 2 }}>¿Quieres jugar y aprender? <Link href={`/ai-robotics/${t.slug}`} style={{ color: 'var(--amber)', fontWeight: 700 }}>Abre la demo interactiva en la página en inglés →</Link> · <Link href="/es/ai-robotics/glossary" style={{ color: 'var(--amber)' }}>Glosario</Link></p>
    </main>
  )
}
