import type { Metadata } from 'next'
import Link from 'next/link'
import { HI_GLOSSARY } from '@/lib/ai-robotics-hi'
import { RobotWords } from '@/components/words/RobotWords'
import { words } from '@/lib/words'
import { jsonldScript } from '@/lib/seo/jsonld'
import { HREFLANG_AI_GLOSSARY } from '@/lib/hreflang'

const BASE = 'https://www.r2bot.in'
export const metadata: Metadata = {
  title: 'AI और रोबोटिक्स शब्दावली: आसान परिभाषाएँ',
  description: 'रोबोट और AI के आम शब्द एक वाक्य में: SLAM, लिडार, रीइन्फ़ोर्समेंट लर्निंग, सेंसर फ़्यूज़न और बहुत कुछ, अंग्रेज़ी नाम के साथ।',
  alternates: { canonical: `${BASE}/hi/ai-robotics/glossary`, languages: HREFLANG_AI_GLOSSARY },
}
export default function HiGlossary() {
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', inLanguage: 'hi', name: 'AI और रोबोटिक्स शब्दावली',
    hasDefinedTerm: HI_GLOSSARY.map((t) => ({ '@type': 'DefinedTerm', name: `${t.term} (${t.en})`, description: t.plain })) }
  return (
    <main id="main-content" className="r2-wrap pb-20 pt-28" lang="hi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript(ld) }} />
      <Link href="/hi/ai-robotics" className="text-slate-400 underline underline-offset-4">AI और रोबोटिक्स</Link>
      <h1 className="r2-display m-0 mt-3">AI और रोबोट के शब्द, तस्वीरों में</h1>
      <p className="r2-lede !mb-8">तस्वीर देखकर शब्द पहचानिए। फिर किसी भी कार्ड को छूकर उसका मतलब देखिए।</p>
      <RobotWords words={words('hi')} lang="hi" />
    </main>
  )
}
