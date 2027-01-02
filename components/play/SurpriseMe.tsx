'use client'

import { useRouter } from 'next/navigation'
import { Icon } from '@/components/icons/Icon'

/** Opens something at random from the list. */
export function SurpriseMe({ hrefs, label }: { hrefs: string[]; label: string }) {
  const router = useRouter()
  return (
    <button type="button" className="r2-btn r2-btn--ghost" onClick={() => router.push(hrefs[Math.floor(Math.random() * hrefs.length)])}>
      <Icon name="dice" size={24} /> {label}
    </button>
  )
}
