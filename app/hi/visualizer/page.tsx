import type { Metadata } from 'next'
import { SimulatorHub } from '@/components/visualizer/SimulatorHub'
import { SIMULATORS } from '@/lib/simulators'
import { hreflangFor } from '@/lib/hreflang'

const SITE = 'https://www.r2bot.in'

export const metadata: Metadata = {
  title: 'रोबोटिक्स सिम्युलेटर हिंदी में — मुफ़्त और ऑनलाइन',
  description: `लाइन फ़ॉलोअर, रोबोट वैक्यूम, ग्रिपर, PID, A* और SLAM: ${SIMULATORS.length} मुफ़्त रोबोट सिम्युलेटर हिंदी में, सीधे ब्राउज़र में।`,
  alternates: { canonical: `${SITE}/hi/visualizer`, languages: hreflangFor('/visualizer', ['en', 'hi']) },
}

export default function HindiSimulatorsPage() {
  return <SimulatorHub lang="hi" />
}
