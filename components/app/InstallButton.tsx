'use client'

import { useEffect, useState } from 'react'

interface InstallEvent extends Event { prompt: () => Promise<void> }

/** Real install button where the browser offers one. Nothing is shown elsewhere. */
export function InstallButton() {
  const [ev, setEv] = useState<InstallEvent | null>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const ready = (e: Event) => { e.preventDefault(); setEv(e as InstallEvent) }
    const installed = () => { setDone(true); setEv(null) }
    window.addEventListener('beforeinstallprompt', ready)
    window.addEventListener('appinstalled', installed)
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', installed) }
  }, [])
  return (
    <div role="status" className="mt-6 min-h-[44px]">
      {done ? <p className="text-emerald-300">Done. Look for R2BOT on your home screen.</p>
        : ev ? <button type="button" className="r2-btn r2-btn--primary" onClick={() => { void ev.prompt(); setEv(null) }}>Install R2BOT</button> : null}
    </div>
  )
}
