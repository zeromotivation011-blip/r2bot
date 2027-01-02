'use client'

import { useRef, type ReactNode } from 'react'

/** Opens the next part when the reader asks for it. Everything also works as plain <details>. */
export function TopicSteps({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const click = (e: React.MouseEvent) => {
    const b = (e.target as HTMLElement).closest('[data-next]')
    if (!b || !box.current) return
    const all = [...box.current.querySelectorAll<HTMLDetailsElement>('details.tp-step')], here = b.closest('details')
    const next = all[all.findIndex((d) => d === here) + 1]
    if (!next || !here) return
    here.open = false; next.open = true
    next.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    next.querySelector('summary')?.focus({ preventScroll: true })
  }
  return <div ref={box} onClick={click}>{children}</div>
}
