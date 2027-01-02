import type { Metadata } from 'next'
import { ForYou } from '@/components/play/ForYou'
import { forYouCatalogue } from '@/lib/for-you-catalogue'

export const metadata: Metadata = {
  title: 'आपके लिए',
  description: 'आपकी पसंद से चुना गया अगला पाठ, सिम्युलेटर या प्रोजेक्ट।',
  alternates: { canonical: 'https://www.r2bot.in/hi/for-you' },
  robots: { index: false, follow: true },
}
export default function Page() {
  return <ForYou items={forYouCatalogue()} lang="hi" />
}
