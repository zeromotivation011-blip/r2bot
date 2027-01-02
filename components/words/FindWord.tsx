'use client'

import { useState } from 'react'

/** Filters the links below it as you type. Without JavaScript every link is still there. */
export function FindWord({ children }: { children: React.ReactNode }) {
  const [q, setQ] = useState('')
  const type = (v: string) => {
    setQ(v)
    const s = v.trim().toLowerCase(), box = document.getElementById('wd-all')
    if (!box) return
    box.querySelectorAll<HTMLElement>('a').forEach((a) => { a.hidden = s.length > 0 && !(a.textContent ?? '').toLowerCase().includes(s) })
    box.querySelectorAll<HTMLDetailsElement>('details').forEach((d) => { const any = [...d.querySelectorAll('a')].some((a) => !a.hidden); d.hidden = !any; d.open = s.length > 0 && any })
  }
  return (
    <>
      <label className="mt-6 block max-w-xl"><span className="sr-only">Find a word</span><input type="search" value={q} onChange={(e) => type(e.target.value)} placeholder="Type a word, like gyroscope" className="wd-find" /></label>
      <div id="wd-all" className="mt-6">{children}</div>
    </>
  )
}
