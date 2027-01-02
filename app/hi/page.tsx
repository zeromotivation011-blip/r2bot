import type { Metadata } from 'next'
import { HomePage } from '@/components/home/HomePage'
import { dayQuestions } from '@/lib/day-questions'
import { HREFLANG_HOME } from '@/lib/hreflang'

const BASE = 'https://www.r2bot.in'
export const metadata: Metadata = {
  title: 'R2BOT: रोबोटिक्स सीखिए, मुफ़्त और आसान हिंदी में',
  description: 'ड्रोन उड़ाइए, लाइन फ़ॉलोअर दौड़ाइए, रोबोटिक आर्म चलाइए और रोबोटिक्स समझिए। मुफ़्त सिम्युलेटर और पाठ, आसान हिंदी में।',
  alternates: { canonical: `${BASE}/hi`, languages: HREFLANG_HOME },
}

export default function HiHome() {
  return <HomePage lang="hi" questions={dayQuestions('hi')} />
}
