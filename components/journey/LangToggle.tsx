'use client'

import type { Lang } from './DroneHover'

export function LangToggle({ lang, set }: { lang: Lang; set: (l: Lang) => void }) {
  return (
    <div className="flex gap-2">
      {(['en', 'hi'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => set(l)}
          className={`min-h-[44px] rounded-full border px-4 text-sm ${lang === l ? 'border-cyan-400 text-cyan-300' : 'border-white/15 text-slate-400'}`}>
          {l === 'en' ? 'English' : 'हिन्दी'}
        </button>
      ))}
    </div>
  )
}
