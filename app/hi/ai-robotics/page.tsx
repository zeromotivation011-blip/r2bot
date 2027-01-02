import { IconTile } from '@/components/icons/Icon'
import { aiIcon } from '@/lib/topic-icons'
import type { Metadata } from 'next'
import Link from 'next/link'
import InlineSignup from '@/components/InlineSignup'
import { HI_TOPICS } from '@/lib/ai-robotics-hi'
import { HREFLANG_AI_HUB } from '@/lib/hreflang'

const BASE = 'https://www.r2bot.in'
export const metadata: Metadata = {
  title: 'AI और रोबोटिक्स: सरल हिंदी गाइड',
  description: 'रोबोट में AI कैसे काम करता है, सरल हिंदी में: विज़न, सीखना, SLAM, पाथ प्लानिंग, भाषा मॉडल और सुरक्षा, असली उदाहरणों के साथ। मुफ़्त।',
  alternates: { canonical: `${BASE}/hi/ai-robotics`, languages: HREFLANG_AI_HUB },
}
const card = { display: 'block', padding: 18, borderRadius: 14, background: 'rgba(18, 23, 30, 0.024)', border: '1px solid rgba(18, 23, 30, 0.09)', textDecoration: 'none' } as const

export default function HiAiHub() {
  return (
    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '110px 20px 80px' }}>
      <Link href="/hi" style={{ color: 'var(--text-2)', fontSize: 13 }}>← होम</Link>
      <h1 style={{ fontSize: 'clamp(30px,5vw,42px)', fontWeight: 900, color: '#12171E', margin: '8px 0 10px' }}>AI और रोबोटिक्स, आसान भाषा में</h1>
      <p style={{ color: 'var(--text-2)', fontSize: 18, lineHeight: 1.9, maxWidth: 740 }}>रोबोट को महसूस करना, सोचना और करना होता है। AI सोचने का एक तरीक़ा है। हर गाइड तीन बातें बताती है: यह क्या है, आप इससे क्या कर सकते हैं, और इसके बिना क्या ग़लत हो सकता है।</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 14, margin: '24px 0' }}>
        {HI_TOPICS.map((t) => (
          <Link key={t.slug} href={`/hi/ai-robotics/${t.slug}`} style={card}>
            <IconTile name={aiIcon(t.slug)} className="mb-3" />
            <div style={{ color: 'var(--amber)', fontSize: 12, fontWeight: 800 }}>{t.level} · {t.minutes} मिनट</div>
            <div style={{ color: '#12171E', fontWeight: 800, fontSize: 17, margin: '6px 0' }}>{t.title}</div>
            <div style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.8 }}>{t.short}</div>
          </Link>
        ))}
      </div>
      <InlineSignup lang="hi" />
      <p style={{ color: 'var(--text-2)', lineHeight: 1.9 }}>कोई शब्द समझ नहीं आया? <Link href="/hi/ai-robotics/glossary" style={{ color: 'var(--amber)', fontWeight: 700 }}>शब्दावली देखिए</Link>। डेमो आज़माना है? <Link href="/ai-robotics" style={{ color: 'var(--amber)', fontWeight: 700 }}>अंग्रेज़ी पेज पर 10 इंटरैक्टिव डेमो हैं</Link>।</p>
    </main>
  )
}
