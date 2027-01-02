'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/icons/Icon'
import type { GlyphName } from '@/components/icons/glyphs'

type Kind = { icon: GlyphName; name: string; does: string; hard: string; href: string }

const KINDS: Kind[] = [
  { icon: 'arm', name: 'Industrial robot', does: 'Repeats one job in a factory, such as welding a car door.', hard: 'It is fast and strong, and does not notice people. So it usually works behind a fence.', href: '/atlas/concept/industrial-robot' },
  { icon: 'hands', name: 'Cobot', does: 'A robot arm that works near people, gently.', hard: 'It has to stay slow and light, so it gets less done in an hour.', href: '/atlas/concept/collaborative-robot' },
  { icon: 'box', name: 'Mobile robot', does: 'Drives around by itself, for example carrying boxes in a warehouse.', hard: 'It has to know where it is, and the floor is never quite the same twice.', href: '/atlas/concept/mobile-robot' },
  { icon: 'drone', name: 'Drone', does: 'Flies, to take pictures, make maps or carry small parcels.', hard: 'Staying in the air uses a lot of battery.', href: '/atlas/concept/drone' },
  { icon: 'car', name: 'Self-driving car', does: 'Takes people along real streets with nobody at the wheel.', hard: 'Other people on the road do surprising things.', href: '/atlas/concept/autonomous-vehicle' },
  { icon: 'medical', name: 'Surgical robot', does: 'Turns a surgeon\u2019s hand movements into tiny, steady ones.', hard: 'The surgeon stays in control. The robot decides nothing.', href: '/atlas/concept/surgical-robot' },
]

export function RobotTypesVisual() {
  const [at, setAt] = useState(0)
  const k = KINDS[at]
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3" role="group" aria-label="Kinds of robot">
        {KINDS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            onClick={() => setAt(i)}
            aria-pressed={i === at}
            className={`flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center text-[15px] font-semibold text-white transition-colors ${i === at ? 'border-amber-500 bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
          >
            <Icon name={x.icon} size={48} />
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5" aria-live="polite">
        <p className="text-lg font-semibold text-white">{k.does}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-zinc-300">The hard part: {k.hard}</p>
        <Link href={k.href} className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-white underline underline-offset-4">
          More about the {k.name.toLowerCase()}
        </Link>
      </div>
    </div>
  )
}
