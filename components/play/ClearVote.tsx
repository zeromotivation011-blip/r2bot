'use client'

import { useState } from 'react'
import { Icon } from '@/components/icons/Icon'
import { trackEvent } from '@/components/SiteViewCounter'

const T = {
  en: { q: 'Was this clear?', yes: 'Yes', no: 'Not yet', thanks: 'Thank you. Good to know.', sorry: 'Thank you for telling us. We use these answers to choose which lessons to rewrite.' },
  hi: { q: 'क्या यह समझ आया?', yes: 'हाँ', no: 'अभी नहीं', thanks: 'धन्यवाद। जानकर अच्छा लगा।', sorry: 'बताने के लिए धन्यवाद। इन्हीं जवाबों से हम तय करते हैं कि कौन से पाठ फिर से लिखने हैं।' },
  es: { q: '¿Se ha entendido?', yes: 'Sí', no: 'Todavía no', thanks: 'Gracias. Nos ayuda saberlo.', sorry: 'Gracias por decirlo. Con estas respuestas elegimos qué lecciones reescribir.' },
} as const

/** One tap, counted per lesson. Nothing about the person is sent. */
export function ClearVote({ lang }: { lang: 'en' | 'hi' | 'es' }) {
  const [vote, setVote] = useState<'yes' | 'no' | null>(null)
  const t = T[lang]
  const pick = (v: 'yes' | 'no') => { setVote(v); trackEvent(v === 'yes' ? 'lesson_clear' : 'lesson_unclear') }
  return (
    <div className="my-8 min-h-[3.5rem]" aria-live="polite">
      {vote ? <p className="r2-body m-0">{vote === 'yes' ? t.thanks : t.sorry}</p> : (
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label={t.q}>
          <span className="r2-body font-semibold">{t.q}</span>
          <button type="button" className="r2-pick inline-flex items-center gap-2" onClick={() => pick('yes')}><Icon name="thumb" size={22} /> {t.yes}</button>
          <button type="button" className="r2-pick inline-flex items-center gap-2" onClick={() => pick('no')}><Icon name="question" size={22} /> {t.no}</button>
        </div>
      )}
    </div>
  )
}
