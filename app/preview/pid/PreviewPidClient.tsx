'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DroneHover, type Lang } from '@/components/journey/DroneHover'
import { LangToggle } from '@/components/journey/LangToggle'

const T = {
  en: {
    eyebrow: 'Step 2: How does it move?', title: 'How does a drone stay still in the air?',
    example: 'You open the shower. The water is too cold, so you turn the tap. Now it is too hot, so you turn it back, a little less each time. You keep checking and correcting until it feels right.',
    turn: 'A drone does exactly this with its height. Try it.',
    stuck: 'Stuck? Add some brake first. Then add a little memory.',
    what: 'What just happened',
    words: [
      ['Push back', 'The further from the line, the harder it pushes. On its own it overshoots or stops short.'],
      ['Brake', 'It slows down as it approaches, so it stops bouncing.'],
      ['Memory', 'If it has been a bit low for a while, it adds a bit more until the gap closes.'],
    ],
    name: 'This method has a name: PID control. You will find it in drone flight controllers, car cruise control and room heaters with a thermostat dial.',
    withIt: 'With it: a camera drone holds its height and your video stays steady.',
    without: 'Without it: the drone bounces up and down, or hangs too low.',
    q: 'Your drone keeps bouncing above and below the line. What would you add?',
    options: ['More push', 'More brake', 'Nothing, just wait'], answer: 1,
    right: 'Correct. Braking takes the energy out of the bounce.',
    wrong: 'Not yet. Try it on the drone above, then choose again.',
    next: 'Next: how does a robot sense where it is?', nextHref: '/visualizer/fusion',
  },
  hi: {
    eyebrow: 'कदम 2: वह चलता कैसे है?', title: 'ड्रोन हवा में एक जगह कैसे टिकता है?',
    example: 'आप नहाने का नल खोलते हैं। पानी ठंडा है, तो आप नल घुमाते हैं। अब ज़्यादा गर्म है, तो थोड़ा वापस घुमाते हैं, हर बार पहले से कम। पानी सही होने तक आप जाँचते और सुधारते रहते हैं।',
    turn: 'ड्रोन अपनी ऊँचाई के साथ यही करता है। आज़माइए।',
    stuck: 'अटक गए? पहले थोड़ा ब्रेक बढ़ाइए। फिर थोड़ी याद जोड़िए।',
    what: 'अभी क्या हुआ',
    words: [
      ['वापस धकेलना', 'लाइन से जितनी दूर, उतना ज़ोर का धक्का। अकेले यह लाइन से आगे निकल जाता है या पहले रुक जाता है।'],
      ['ब्रेक', 'पास पहुँचते हुए यह धीमा होता है, इसलिए उछलना रुक जाता है।'],
      ['याद', 'अगर यह देर से थोड़ा नीचे है, तो फ़र्क मिटने तक थोड़ा और ज़ोर जोड़ता है।'],
    ],
    name: 'इस तरीके का नाम है PID कंट्रोल। यह ड्रोन के फ़्लाइट कंट्रोलर, कार के क्रूज़ कंट्रोल और थर्मोस्टैट वाले हीटर में मिलता है।',
    withIt: 'इसके साथ: कैमरा ड्रोन अपनी ऊँचाई पर टिका रहता है और वीडियो हिलता नहीं।',
    without: 'इसके बिना: ड्रोन ऊपर-नीचे उछलता है, या नीचे लटका रहता है।',
    q: 'आपका ड्रोन लाइन के ऊपर-नीचे उछल रहा है। आप क्या बढ़ाएँगे?',
    options: ['धक्का', 'ब्रेक', 'कुछ नहीं, बस इंतज़ार'], answer: 1,
    right: 'सही। ब्रेक उछाल की ताकत निकाल देता है।',
    wrong: 'अभी नहीं। ऊपर ड्रोन पर आज़माइए, फिर दोबारा चुनिए।',
    next: 'आगे: रोबोट को कैसे पता चलता है कि वह कहाँ है?', nextHref: '/hi/visualizer/fusion',
  },
} as const

export function PreviewPidClient() {
  const [lang, setLang] = useState<Lang>('en')
  const [choice, setChoice] = useState<number | null>(null)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('lang') === 'hi') setLang('hi')
  }, [])
  const t = T[lang]
  return (
    <main id="main-content" lang={lang} className="pb-20 pt-24">
      <div className="r2-wrap r2-wrap--narrow">
        <LangToggle lang={lang} set={setLang} />
        <p className="r2-eyebrow mt-5">{t.eyebrow}</p>
        <h1 className="r2-h2">{t.title}</h1>
        <p className="text-lg leading-relaxed text-slate-300">{t.example}</p>
        <p className="text-lg font-semibold">{t.turn}</p>
        <DroneHover lang={lang} />
        <p className="mt-3 text-slate-400">{t.stuck}</p>

        <h2 className="r2-h2 mt-12">{t.what}</h2>
        {t.words.map(([k, v]) => (
          <p key={k} className="text-slate-300"><strong className="text-slate-100">{k}.</strong> {v}</p>
        ))}
        <p className="text-slate-300">{t.name}</p>
        <p className="text-emerald-300">{t.withIt}</p>
        <p className="text-amber-300">{t.without}</p>

        <fieldset className="r2-card mt-10 p-4">
          <legend className="px-2 font-semibold">{t.q}</legend>
          {t.options.map((o, n) => (
            <button key={o} type="button" onClick={() => setChoice(n)}
              className={`mt-2 block min-h-[44px] w-full rounded-xl border px-4 text-left ${choice === n ? (n === t.answer ? 'border-emerald-400' : 'border-amber-500') : 'border-white/15'}`}>
              {o}
            </button>
          ))}
          <p role="status" className="mb-0">{choice === null ? '' : choice === t.answer ? t.right : t.wrong}</p>
        </fieldset>

        <Link href={t.nextHref} className="r2-btn r2-btn--primary mt-8">{t.next}</Link>
      </div>
    </main>
  )
}
