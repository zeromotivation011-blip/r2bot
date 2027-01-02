'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type Id = 'host' | 'drone' | 'arm' | 'dog' | 'cleaner'
type Words = [name: string, line: string, link: string]
const CAST: { id: Id; href: string; en: Words; hi: Words }[] = [
  { id: 'host', href: '/learn/what-makes-a-robot', en: ['R2BOT', 'Hello! I sense, think and act, again and again. That loop is what makes me a robot.', 'What makes a robot'], hi: ['R2BOT', 'नमस्ते! मैं महसूस करता हूँ, सोचता हूँ और काम करता हूँ, बार-बार। यही चक्र मुझे रोबोट बनाता है।', 'मशीन रोबोट कब बनती है'] },
  { id: 'drone', href: '/learn/how-a-drone-hovers', en: ['Drone', 'It looks still, but it is catching itself from falling all the time.', 'Fly it yourself'], hi: ['ड्रोन', 'यह रुका हुआ दिखता है, पर हर पल खुद को गिरने से बचा रहा है।', 'इसे खुद उड़ाइए'] },
  { id: 'arm', href: '/visualizer/ik', en: ['Robot arm', 'You choose where the hand should go. It works out how far to bend each joint.', 'Move the arm'], hi: ['रोबोट बाँह', 'आप बताइए हाथ कहाँ जाए। कौन सा जोड़ कितना मुड़े, यह खुद निकालती है।', 'बाँह चलाइए'] },
  { id: 'dog', href: '/visualizer/robot-types', en: ['Robot dog', 'Wheels stop at stairs. Legs can step over them, but balancing is much harder.', 'Compare robot types'], hi: ['रोबोट कुत्ता', 'पहिए सीढ़ियों पर रुक जाते हैं। पैर चढ़ सकते हैं, पर संतुलन बनाना बहुत मुश्किल है।', 'रोबोट के प्रकार देखिए'] },
  { id: 'cleaner', href: '/learn/how-a-robot-finds-its-way', en: ['Cleaning robot', 'It draws its own map of the floor, then picks a way around everything in it.', 'Help it find the way'], hi: ['सफ़ाई रोबोट', 'यह फ़र्श का नक्शा खुद बनाता है, फिर हर चीज़ से बचकर रास्ता चुनता है।', 'रास्ता खोजने में मदद कीजिए'] },
]

const C = '#29C7E0', O = '#FC6818', P = '#DCE6F2', L = '#7F93AF', K = '#0A1120', Y = '#F0C028'
// Buildings: x, width, height, and which windows are lit.
const BACK = [[560, 90, 210], [668, 120, 290], [806, 84, 190], [1130, 110, 300], [1256, 96, 220], [1368, 100, 270]]
const FRONT = [[612, 84, 130], [1196, 92, 150], [1318, 74, 120]]

/**
 * The opening picture: a small town of working robots. Tap one and it says how
 * it works. The drawing is for eyes and fingers; the buttons do the same job
 * for keyboards and screen readers.
 */
export function RobotTown({ lang, children }: { lang: 'en' | 'hi'; children: React.ReactNode }) {
  const [on, setOn] = useState<Id>('host')
  const svg = useRef<SVGSVGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const [away, setAway] = useState(false)

  useEffect(() => {
    const el = svg.current
    if (!el) return
    const seen = new IntersectionObserver(([e]) => setAway(!e.isIntersecting))
    seen.observe(el)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => seen.disconnect()
    let frame = 0
    const look = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const b = eyes.current?.parentElement?.getBoundingClientRect()
        if (!b || b.bottom < 0) return
        const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, r = Math.min(7, d / 25)
        eyes.current?.setAttribute('transform', `translate(${(dx / d) * r} ${(dy / d) * r})`)
      })
    }
    window.addEventListener('pointermove', look, { passive: true })
    return () => { seen.disconnect(); window.removeEventListener('pointermove', look); cancelAnimationFrame(frame) }
  }, [])

  const now = CAST.find((c) => c.id === on)!
  const [name, line, link] = now[lang]
  const g = (id: Id) => ({ onClick: () => setOn(id), className: `town-bot ${on === id ? 'is-on' : ''}` })
  return (
    <section className={`town ${away ? 'is-away' : ''}`}>
      <div className="town__view">
        <svg ref={svg} viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" className="town__svg" aria-hidden="true">
          <defs>
            <linearGradient id="town-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1120" /><stop offset="0.62" stopColor="#12304F" /><stop offset="0.86" stopColor="#1C5A78" /></linearGradient>
            <linearGradient id="town-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0A1120" /><stop offset="1" stopColor="#0A1120" stopOpacity="0" /></linearGradient>
          </defs>
          <rect y="-400" width="1440" height="402" fill="#0A1120" /><rect width="1440" height="560" fill="url(#town-sky)" />
          {[[620, 90], [742, 52], [880, 96], [1010, 60], [1160, 88], [1400, 60], [1060, 130], [690, 176]].map(([x, y], i) => <circle key={x} className="town-star" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r={i % 3 ? 2 : 3} fill={P} />)}
          <circle cx="1290" cy="128" r="46" fill={Y} /><circle cx="1272" cy="116" r="9" fill="#D9A91A" /><circle cx="1304" cy="144" r="6" fill="#D9A91A" />
          <g fill="#173A5A">{BACK.map(([x, w, h]) => <rect key={x} x={x} y={540 - h} width={w} height={h} rx="6" />)}</g>
          <g fill={Y}>{BACK.flatMap(([x, w, h], b) => Array.from({ length: Math.floor((w - 20) / 26) * Math.floor((h - 30) / 34) }, (_, i) => {
            const cols = Math.floor((w - 20) / 26)
            return (i * 7 + b * 5) % 4 === 0 ? <rect key={`${x}-${i}`} className={i % 3 ? undefined : 'town-star'} x={x + 14 + (i % cols) * 26} y={540 - h + 18 + Math.floor(i / cols) * 34} width="11" height="15" rx="2" opacity="0.75" /> : null
          }))}</g>
          <g fill="#0F2740">{FRONT.map(([x, w, h]) => <rect key={x} x={x} y={540 - h} width={w} height={h} rx="6" />)}</g>
          <rect width="760" height="560" fill="url(#town-fade)" />
          <rect y="536" width="1440" height="104" fill="#16263F" /><path d="M0 538h1440" stroke={C} strokeWidth="4" opacity="0.55" /><path d="M20 592h1400" stroke="#2C4468" strokeWidth="5" strokeDasharray="44 34" strokeLinecap="round" />

          <g {...g('arm')} transform="translate(742 536)">
            <rect x="-60" y="-190" width="160" height="196" fill="transparent" />
            <rect x="-34" y="-22" width="68" height="22" rx="6" fill={L} />
            <g className="town-arm"><path d="M0-28V-104" stroke={O} strokeWidth="24" strokeLinecap="round" /><g className="town-arm2"><path d="M0-104l62-36" stroke={O} strokeWidth="18" strokeLinecap="round" /><circle cy="-104" r="13" fill={P} /><path d="M62-140v22m-15 0h30m-30 0v18m30-18v18" fill="none" stroke={P} strokeWidth="8" strokeLinecap="round" /><rect x="50" y="-106" width="24" height="22" rx="4" fill={Y} /></g></g>
            <circle cy="-28" r="17" fill={P} />
          </g>

          <g {...g('drone')}><g className="town-fly">
            <rect x="650" y="180" width="210" height="140" fill="transparent" />
            <path d="M692 232h128" stroke={L} strokeWidth="9" strokeLinecap="round" /><path d="M698 232v-14m116 14v-14" stroke={L} strokeWidth="7" strokeLinecap="round" />
            <rect x="726" y="214" width="60" height="42" rx="15" fill={O} /><circle cx="756" cy="235" r="9" fill={K} /><circle cx="756" cy="235" r="4" fill={C} />
            <g className="town-prop" fill={C}><ellipse cx="698" cy="214" rx="36" ry="5" /><ellipse cx="814" cy="214" rx="36" ry="5" /></g>
            <path d="M742 256v14m28-14v14" stroke={L} strokeWidth="4" /><rect x="732" y="270" width="48" height="36" rx="5" fill="#C98B4A" /><path d="M752 270h8v36h-8Z" fill="#E8B878" />
          </g></g>

          <g {...g('host')} transform="translate(862 196) scale(1.18)">
            <ellipse cx="160" cy="288" rx="112" ry="9" fill={K} opacity="0.45" />
            <path d="M160 52V30" stroke={L} strokeWidth="6" /><circle className="town-beep" cx="160" cy="24" r="10" fill={O} /><path className="town-beep" d="M140 12a24 24 0 0 0 0 24M180 12a24 24 0 0 1 0 24" fill="none" stroke={C} strokeWidth="5" strokeLinecap="round" />
            <path d="M82 176H56l-8 34" fill="none" stroke={L} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <g className="town-wave"><path d="M238 176h28l16-42" fill="none" stroke={O} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /><circle cx="266" cy="176" r="8" fill={P} /><path d="M282 130l-15-14 6-16m9 30 18-8-2-18" fill="none" stroke={P} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>
            <rect x="92" y="50" width="136" height="88" rx="28" fill={P} /><rect x="108" y="68" width="104" height="52" rx="20" fill={K} />
            <g><g ref={eyes}><g className="town-blink"><circle cx="138" cy="94" r="11" fill={C} /><circle cx="182" cy="94" r="11" fill={C} /><circle cx="141" cy="91" r="3.500" fill="#fff" /><circle cx="185" cy="91" r="3.500" fill="#fff" /></g></g></g>
            <rect x="146" y="138" width="28" height="12" fill={L} /><rect x="82" y="148" width="156" height="92" rx="20" fill={P} />
            <rect x="104" y="168" width="52" height="52" rx="10" fill={C} /><rect x="118" y="182" width="24" height="24" rx="5" fill={K} /><circle cx="188" cy="182" r="9" fill={O} /><circle cx="212" cy="182" r="9" fill={Y} /><path d="M180 208h40" stroke={L} strokeWidth="7" strokeLinecap="round" />
            <rect x="84" y="238" width="152" height="14" rx="5" fill={L} />{[108, 212].map((x) => <g key={x}><circle cx={x} cy="264" r="23" fill={O} /><circle cx={x} cy="264" r="9" fill={K} /></g>)}
          </g>

          <g {...g('dog')} transform="translate(1262 434)">
            <rect x="-30" y="-20" width="170" height="130" fill="transparent" />
            <g stroke={L} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none"><path className="town-leg" d="M14 46l-12 26 14 28" /><path className="town-leg town-leg--b" d="M28 46l-12 26 14 28" /><path className="town-leg town-leg--b" d="M84 46l-12 26 14 28" /><path className="town-leg" d="M98 46l-12 26 14 28" /></g>
            <g className="town-nod"><rect x="0" y="16" width="112" height="36" rx="15" fill={Y} /><path d="M2 26l-20-16" stroke={Y} strokeWidth="9" strokeLinecap="round" /><path d="M104 26l16-18" stroke={L} strokeWidth="12" strokeLinecap="round" /><rect x="102" y="-16" width="46" height="30" rx="10" fill={P} /><circle cx="134" cy="-2" r="6" fill={K} /><circle cx="134" cy="-2" r="2.500" fill={C} /></g>
          </g>

          <g {...g('cleaner')}><g className="town-drive">
            <rect x="660" y="550" width="130" height="70" fill="transparent" /><path d="M674 606a50 34 0 0 1 100 0Z" fill={P} /><path d="M674 604h100v5a6 6 0 0 1-6 6h-88a6 6 0 0 1-6-6Z" fill={C} /><circle cx="724" cy="582" r="8" fill={O} /><path d="M790 592q10 10 0 20m12-27q17 17 0 34" fill="none" stroke={C} strokeWidth="5" strokeLinecap="round" className="town-beep" />
          </g></g>
        </svg>
      </div>

      <div className="r2-wrap town__copy">
        {children}
        <div className="town__card">
          <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'hi' ? 'एक रोबोट चुनिए' : 'Pick a robot'}>
            {CAST.map((c) => <button key={c.id} type="button" aria-pressed={on === c.id} className={`r2-pick ${on === c.id ? 'r2-pick--on' : ''}`} onClick={() => setOn(c.id)}>{c[lang][0]}</button>)}
          </div>
          <div aria-live="polite" className="mt-3">
            <p className="m-0 min-h-[4.5rem] text-slate-100 sm:min-h-[3.25rem]"><span className="sr-only">{name}: </span>{line}</p>
            <Link href={`${lang === 'hi' ? '/hi' : ''}${now.href}`} className="r2-link inline-flex min-h-[44px] items-center">{link} →</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
