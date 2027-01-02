'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Icon, type GlyphName } from '@/components/icons/Icon'

type PartId = 'eye' | 'brain' | 'echo' | 'battery' | 'arm' | 'wheels'
type Words = [name: string, does: string, without: string, link: string]
const PARTS: { id: PartId; icon: GlyphName; href: string; en: Words; hi: Words }[] = [
  { id: 'eye', icon: 'eye', href: '/shorts/computer-vision', en: ['Camera', 'It turns what is in front of the robot into numbers, so software can find a cup, a face or a line on the floor.', 'The robot has to be told exactly where everything is. Move the cup a little and it misses.', 'How robots see'], hi: ['कैमरा', 'यह सामने की चीज़ों को नंबरों में बदलता है, ताकि सॉफ़्टवेयर कप, चेहरा या फ़र्श की लाइन पहचान सके।', 'रोबोट को हर चीज़ की सही जगह बतानी पड़ेगी। कप थोड़ा खिसका तो वह चूक जाएगा।', 'रोबोट कैसे देखते हैं'] },
  { id: 'brain', icon: 'brain', href: '/learn/how-a-robot-finds-its-way', en: ['Computer', 'It takes in every sensor reading, decides what to do next, and tells the motors. Then it starts again, many times a second.', 'The sensors would see and the motors could move, but nothing would join the two together.', 'How a robot decides'], hi: ['कंप्यूटर', 'यह हर सेंसर की बात सुनता है, तय करता है कि आगे क्या करना है, और मोटरों को बताता है। यह काम एक सेकंड में कई बार होता है।', 'सेंसर देख लेते और मोटर चल सकती थी, पर दोनों को जोड़ने वाला कोई नहीं होता।', 'रोबोट फ़ैसला कैसे करता है'] },
  { id: 'echo', icon: 'echo', href: '/learn/how-a-robot-measures-distance', en: ['Distance sensor', 'It sends out a sound you cannot hear and times the echo. That tells the robot how far away the wall is.', 'The robot finds the wall by hitting it.', 'How a robot measures distance'], hi: ['दूरी का सेंसर', 'यह ऐसी आवाज़ भेजता है जो हमें सुनाई नहीं देती, और गूँज का समय नापता है। इससे पता चलता है कि दीवार कितनी दूर है।', 'रोबोट को दीवार का पता टकराकर ही चलेगा।', 'रोबोट दूरी कैसे नापता है'] },
  { id: 'battery', icon: 'battery', href: '/visualizer/robot-battery', en: ['Battery', 'It feeds the motors, the computer and the sensors. Lifting and carrying use it up fastest.', 'The robot needs a cable, and can only go as far as the cable does.', 'Plan a robot\'s battery'], hi: ['बैटरी', 'यह मोटर, कंप्यूटर और सेंसर को बिजली देती है। उठाने और ढोने में यह सबसे जल्दी खर्च होती है।', 'रोबोट को तार चाहिए होगा, और वह तार जितनी दूर ही जा पाएगा।', 'रोबोट की बैटरी का हिसाब लगाइए'] },
  { id: 'arm', icon: 'gripper', href: '/visualizer/robot-gripper', en: ['Arm and gripper', 'The arm reaches and the gripper holds. The hard part is squeezing enough to hold, but not enough to break.', 'The robot can look at things and drive around them, but never pick one up.', 'Try gripping an egg'], hi: ['बाँह और पकड़', 'बाँह पहुँचती है और पकड़ थामती है। मुश्किल यह है कि इतना दबाए कि चीज़ न गिरे, पर इतना नहीं कि टूट जाए।', 'रोबोट चीज़ों को देख सकता है और उनके पास घूम सकता है, पर उठा नहीं सकता।', 'अंडा पकड़कर देखिए'] },
  { id: 'wheels', icon: 'gear', href: '/visualizer/two-wheel-robot', en: ['Motors and wheels', 'Each wheel has its own motor. Turn both the same and the robot goes straight. Turn one faster and it curves.', 'It is a very clever box that stays where you put it.', 'Drive with two wheels'], hi: ['मोटर और पहिए', 'हर पहिए की अपनी मोटर है। दोनों बराबर घूमें तो रोबोट सीधा चलता है। एक तेज़ घूमे तो वह मुड़ता है।', 'वह बस एक समझदार डिब्बा है जो वहीं पड़ा रहता है।', 'दो पहियों से चलाकर देखिए'] },
]
const HI_PAGES = ['/shorts/computer-vision', '/learn/', '/visualizer/']

/** A robot you can take apart by tapping. Its eyes follow your finger or mouse. */
export function RobotParts({ lang }: { lang: 'en' | 'hi' }) {
  const [on, setOn] = useState<PartId>('eye')
  const svg = useRef<SVGSVGElement>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const b = svg.current?.getBoundingClientRect()
        if (!b || b.bottom < 0 || b.top > window.innerHeight) return
        const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * 0.24), d = Math.hypot(dx, dy) || 1, r = Math.min(5, d / 30)
        setLook({ x: (dx / d) * r, y: (dy / d) * r })
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(frame) }
  }, [])
  const part = PARTS.find((p) => p.id === on)!
  const [name, does, without, link] = part[lang]
  const href = lang === 'hi' && HI_PAGES.some((p) => part.href.startsWith(p)) ? `/hi${part.href}` : part.href
  const g = (id: PartId) => ({ onClick: () => setOn(id), className: `r2-part ${on === id ? 'r2-part--on' : ''}` })
  return (
    <div className="grid items-center gap-6 md:grid-cols-2">
      {/* The drawing is a shortcut for eyes and fingers. The buttons below do the same job for everyone. */}
      <svg ref={svg} viewBox="0 0 320 300" className="mx-auto block w-full max-w-md" aria-hidden="true">
        <ellipse cx="160" cy="282" rx="120" ry="9" fill="#111C32" />
        <g {...g('echo')}><path d="M160 52V30" stroke="#7F93AF" strokeWidth="6" /><circle cx="160" cy="24" r="10" fill="#FC6818" /><path d="M140 12a24 24 0 0 0 0 24M180 12a24 24 0 0 1 0 24" fill="none" stroke="#29C7E0" strokeWidth="5" strokeLinecap="round" /><rect x="126" y="0" width="68" height="50" fill="transparent" /></g>
        <rect x="92" y="50" width="136" height="88" rx="28" fill="#DCE6F2" />
        <g {...g('eye')}><rect x="108" y="68" width="104" height="52" rx="20" fill="#0A1120" /><g transform={`translate(${look.x} ${look.y})`}><circle cx="138" cy="94" r="11" fill="#29C7E0" /><circle cx="182" cy="94" r="11" fill="#29C7E0" /><circle cx="141" cy="91" r="3.500" fill="#fff" /><circle cx="185" cy="91" r="3.500" fill="#fff" /></g></g>
        <rect x="146" y="138" width="28" height="12" fill="#7F93AF" />
        <rect x="82" y="148" width="156" height="92" rx="20" fill="#DCE6F2" />
        <g {...g('brain')}><rect x="98" y="164" width="58" height="58" rx="10" fill="#29C7E0" /><path d="M108 158v8m19-8v8m19-8v8M108 220v8m19-8v8m19-8v8" stroke="#7F93AF" strokeWidth="5" /><rect x="114" y="180" width="26" height="26" rx="5" fill="#0A1120" /></g>
        <g {...g('battery')}><rect x="172" y="168" width="48" height="50" rx="8" fill="#0A1120" /><rect x="188" y="162" width="16" height="7" rx="2" fill="#7F93AF" /><rect x="178" y="184" width="36" height="28" rx="4" fill="#22C55E" /><path d="m198 176-10 16h8l-3 14 12-18h-8Z" fill="#F0C028" /></g>
        <g {...g('arm')}><path d="M238 176h28l16-42" fill="none" stroke="#FC6818" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /><circle cx="266" cy="176" r="8" fill="#DCE6F2" /><path d="M282 130l-15-14 6-16m9 30 18-8-2-18" fill="none" stroke="#DCE6F2" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>
        <path d="M82 176H56l-8 34" fill="none" stroke="#7F93AF" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        <g {...g('wheels')}><rect x="84" y="238" width="152" height="14" rx="5" fill="#7F93AF" />{[108, 212].map((x) => <g key={x}><circle cx={x} cy="258" r="23" fill="#FC6818" /><circle cx={x} cy="258" r="9" fill="#0A1120" /><path className="r2-wheel" d={`M${x} 239v8m0 22v8m-19-19h8m22 0h8`} stroke="#0A1120" strokeWidth="4" strokeLinecap="round" /></g>)}</g>
      </svg>
      <div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'hi' ? 'रोबोट के हिस्से' : 'Parts of the robot'}>
          {PARTS.map((p) => (
            <button key={p.id} type="button" aria-pressed={on === p.id} className={`r2-pick inline-flex items-center gap-2 ${on === p.id ? 'r2-pick--on' : ''}`} onClick={() => setOn(p.id)}><Icon name={p.icon} size={22} /> {p[lang][0]}</button>
          ))}
        </div>
        <div className="mt-5 md:min-h-[14rem]" aria-live="polite">
          <h3 className="r2-h3 flex items-center gap-3"><Icon name={part.icon} size={36} live /> {name}</h3>
          <p className="r2-body mb-0 mt-3">{does}</p>
          <p className="r2-body mb-0 mt-3"><strong style={{ color: 'var(--text-1)' }}>{lang === 'hi' ? 'इसके बिना:' : 'Without it:'}</strong> {without}</p>
          <p className="mb-0 mt-3"><Link href={href} className="r2-link">{link} →</Link></p>
        </div>
      </div>
    </div>
  )
}
