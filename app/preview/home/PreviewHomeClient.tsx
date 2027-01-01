'use client'

import Link from 'next/link'
import { useState } from 'react'
import { DroneHover, type Lang } from '@/components/journey/DroneHover'
import { LangToggle } from '@/components/journey/LangToggle'

const T = {
  en: {
    title: 'Understand robots by playing with them.',
    lede: 'No formulas first. Start with something from daily life, try it yourself, then learn its name.',
    start: 'Start the journey', path: 'Your path, one step at a time',
    kids: 'Learning with a child?', kidsLink: 'Open R2BOT for kids',
    more: 'Just looking something up?', topics: 'Topics', robots: 'Real robots', shorts: '1-minute lessons',
    steps: [
      ['What is a robot?', 'A washing machine senses, decides and acts.', '/visualizer/sense-think-act'],
      ['How does it move?', 'Like you, turning a shower tap until the water feels right.', '/preview/pid'],
      ['How does it sense?', 'Eyes shut, you still know roughly where you are. Robots combine clues too.', '/visualizer/fusion'],
      ['How does it decide?', 'Like picking the shortest way through a crowded market.', '/visualizer/astar'],
      ['Build your own', 'Write simple commands and watch a robot follow them.', '/visualizer/playground'],
    ],
  },
  hi: {
    title: 'रोबोट से खेलिए, रोबोटिक्स समझिए।',
    lede: 'पहले फ़ॉर्मूले नहीं। रोज़ की ज़िंदगी से शुरू करें, खुद आज़माएँ, फिर उसका नाम जानें।',
    start: 'सफ़र शुरू करें', path: 'आपका रास्ता, एक-एक कदम',
    kids: 'बच्चे के साथ सीख रहे हैं?', kidsLink: 'बच्चों के लिए R2BOT खोलें',
    more: 'कुछ ढूँढना है?', topics: 'विषय', robots: 'असली रोबोट', shorts: '1 मिनट के पाठ',
    steps: [
      ['रोबोट क्या होता है?', 'वॉशिंग मशीन महसूस करती है, तय करती है और काम करती है।', '/hi/visualizer/sense-think-act'],
      ['वह चलता कैसे है?', 'जैसे आप पानी सही होने तक नहाने का नल घुमाते हैं।', '/preview/pid?lang=hi'],
      ['वह महसूस कैसे करता है?', 'आँखें बंद हों, तब भी आपको अंदाज़ा रहता है कि आप कहाँ हैं। रोबोट भी कई सुराग जोड़ता है।', '/hi/visualizer/fusion'],
      ['वह फ़ैसला कैसे करता है?', 'जैसे भीड़ भरे बाज़ार में सबसे छोटा रास्ता चुनना।', '/hi/visualizer/astar'],
      ['अपना बनाइए', 'आसान कमांड लिखिए और रोबोट को उन पर चलते देखिए।', '/hi/visualizer/playground'],
    ],
  },
} as const

export function PreviewHomeClient() {
  const [lang, setLang] = useState<Lang>('en')
  const t = T[lang]
  return (
    <main id="main-content" lang={lang} className="pb-20 pt-24">
      <div className="r2-wrap grid items-center gap-8 lg:grid-cols-2">
        <div>
          <LangToggle lang={lang} set={setLang} />
          <h1 className="r2-display mt-5">{t.title}</h1>
          <p className="r2-lede">{t.lede}</p>
          <a href="#path" className="r2-btn r2-btn--primary mt-4">{t.start}</a>
        </div>
        <DroneHover lang={lang} />
      </div>

      <div id="path" className="r2-wrap r2-wrap--narrow mt-16 scroll-mt-24">
        <h2 className="r2-h2">{t.path}</h2>
        <ol className="m-0 mt-6 list-none space-y-3 p-0">
          {t.steps.map(([name, example, href], n) => (
            <li key={href}>
              <Link href={href} className="r2-card r2-card--interactive flex gap-4 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-500 text-amber-400">{n + 1}</span>
                <span>
                  <span className="block text-lg font-semibold">{name}</span>
                  <span className="block text-slate-400">{example}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-slate-300">{t.kids} <Link href="/kids" className="r2-link">{t.kidsLink}</Link></p>
        <p className="flex flex-wrap gap-x-5 gap-y-2 text-slate-300">
          {t.more}
          <Link href="/atlas" className="r2-link">{t.topics}</Link>
          <Link href="/robots" className="r2-link">{t.robots}</Link>
          <Link href="/shorts" className="r2-link">{t.shorts}</Link>
        </p>
      </div>
    </main>
  )
}
