import type { Metadata } from 'next'
import Link from 'next/link'

import { SIMULATORS } from '@/lib/simulators'
import { SIMULATORS_HI } from '@/lib/simulators-hi'
import { hreflangFor } from '@/lib/hreflang'

const SITE = 'https://www.r2bot.in'

export const metadata: Metadata = {
  title: 'रोबोटिक्स सिम्युलेटर हिंदी में — मुफ़्त और ऑनलाइन',
  description: 'PID, A*, SLAM, इनवर्स काइनेमेटिक्स, सेंसर फ़्यूज़न और मोटर कंट्रोल — 10 मुफ़्त रोबोटिक्स सिम्युलेटर हिंदी में, सीधे ब्राउज़र में।',
  alternates: { canonical: `${SITE}/hi/visualizer`, languages: hreflangFor('/visualizer', ['en', 'hi']) },
}

export default function HindiSimulatorsPage() {
  return (
    <main id="main-content" style={{ paddingTop: 130, paddingBottom: 90 }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 className="display" style={{ fontSize: 'clamp(30px, 4.5vw, 48px)', lineHeight: 1.3, margin: '0 0 14px', color: '#E8ECF1' }}>
          रोबोटिक्स सिम्युलेटर
        </h1>
        <p style={{ fontSize: 18, color: '#B0B8C5', margin: '0 0 30px' }}>
          पढ़ने के साथ खुद चलाकर देखिए। {SIMULATORS.length} सिम्युलेटर, मुफ़्त, बिना इंस्टॉल।
        </p>
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14, padding: 0, listStyle: 'none' }}>
          {SIMULATORS.map((s) => (
            <li key={s.id}>
              <Link href={`/hi/visualizer/${s.id}`} className="r2-lift" style={{ display: 'block', height: '100%', padding: 18, borderRadius: 14, border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: '#E8ECF1', fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{SIMULATORS_HI[s.id].title}</div>
                <div style={{ color: '#94A3B8', fontSize: 14, lineHeight: 1.6 }}>{SIMULATORS_HI[s.id].blurb}</div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
