'use client'

// Shows the simulators in Hindi without forking ten components: it swaps the
// text the children render for the entry in lib/sim-hi.ts, and keeps doing so
// as React updates them. English pages never mount this.

import { useEffect, useRef } from 'react'
import { SIM_HI } from '@/lib/sim-hi'

function translate(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node: Node | null = root.nodeType === Node.TEXT_NODE ? root : walker.nextNode()
  while (node) {
    const raw = node.nodeValue ?? ''
    const key = raw.trim()
    const hi = SIM_HI[key]
    // The code editor is left alone: its text is the program itself.
    if (hi && !node.parentElement?.closest('.monaco-editor, pre, code')) {
      node.nodeValue = raw.replace(key, () => hi)
    }
    node = walker.nextNode()
  }
}

export function HindiSimulatorText({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    translate(el)
    const observer = new MutationObserver((changes) => {
      for (const c of changes) {
        if (c.type === 'characterData') translate(c.target)
        else c.addedNodes.forEach(translate)
      }
    })
    observer.observe(el, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} translate="no">
      {children}
    </div>
  )
}
