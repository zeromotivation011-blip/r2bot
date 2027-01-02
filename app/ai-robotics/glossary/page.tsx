import type { Metadata } from 'next'
import Link from 'next/link'
import { GLOSSARY } from '@/lib/ai-robotics'
import { RobotWords } from '@/components/words/RobotWords'
import { words } from '@/lib/words'
import { jsonldScript } from '@/lib/seo/jsonld'
import { HREFLANG_AI_GLOSSARY } from '@/lib/hreflang'

const BASE = 'https://www.r2bot.in'
export const metadata: Metadata = {
  title: 'AI and Robotics Glossary: Plain-English Definitions',
  description: 'Short, plain definitions of the words you meet in AI and robotics: SLAM, lidar, reinforcement learning, sensor fusion and more.',
  alternates: { canonical: `${BASE}/ai-robotics/glossary`, languages: HREFLANG_AI_GLOSSARY },
}

export default function Glossary() {
  const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term))
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'AI and Robotics Glossary',
    hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.plain })) }
  return (
    <main id="main-content" className="r2-wrap pb-20 pt-28" lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(ld) }} />
      <Link href="/ai-robotics" className="text-slate-400 underline underline-offset-4">AI and robotics</Link>
      <h1 className="r2-display m-0 mt-3">AI and robot words, in pictures</h1>
      <p className="r2-lede !mb-8">Guess the word from the picture. Then flip any card to see what it means.</p>
      <RobotWords words={words('en')} lang="en" />
    </main>
  )
}
