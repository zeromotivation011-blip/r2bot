'use client'

import { useEffect, useRef, useState } from 'react'
import { report } from '@/lib/weekly-challenge'
import { H, W, firstValues, type SimDef, type Tone, type Values } from './types'

const TONE: Record<Tone, string> = { plain: 'text-slate-300', good: 'font-semibold text-emerald-400', bad: 'font-semibold text-amber-300' }

/** The run as plain numbers, for the weekly challenge. A list counts as its length. */
export function numbers(s: unknown, v: Values, tone: Tone): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [k, x] of Object.entries(s as Record<string, unknown>)) {
    if (typeof x === 'number') out[k] = x
    else if (typeof x === 'boolean') out[k] = x ? 1 : 0
    else if (Array.isArray(x)) out[k] = x.length
  }
  return { ...out, ...v, won: tone === 'good' ? 1 : 0 }
}

export function SimKit<S>({ def }: { def: SimDef<S> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [v, setV] = useState<Values>(() => firstValues(def))
  const live = useRef(v)
  const state = useRef<S | null>(null)
  if (state.current === null) state.current = def.init(v)
  const [view, setView] = useState(() => ({ say: def.say(state.current as S, v), stats: def.stats?.(state.current as S, v) ?? [] }))

  const change = (patch: Values, fresh: boolean) => {
    const next = { ...live.current, ...patch }
    live.current = next
    setV(next)
    if (fresh) state.current = def.init(next)
  }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let raf = 0
    let last = performance.now()
    let told = 0
    let shown = ''
    let onScreen = true
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; last = performance.now() })
    seen.observe(el)
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!onScreen) return
      let left = Math.min((now - last) / 1000, 0.1)
      last = now
      const s = state.current as S
      while (left > 0.0001) { const dt = Math.min(left, 1 / 60); def.step(s, live.current, dt); left -= dt }
      ctx.clearRect(0, 0, W, H)
      ctx.save()
      def.draw(ctx, s, live.current)
      ctx.restore()
      // Text changes at most five times a second, so it can be read (and heard).
      if (now - told > 200) {
        told = now
        const next = { say: def.say(s, live.current), stats: def.stats?.(s, live.current) ?? [] }
        const key = JSON.stringify(next)
        if (key !== shown) { shown = key; setView(next); report(numbers(s, live.current, next.say[1])) }
      }
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); seen.disconnect() }
  }, [def])

  return (
    <div className="r2-card">
      <p className="m-0 mb-3 font-semibold">{def.goal}</p>
      <canvas ref={canvas} width={W} height={H} role="img" aria-label={def.aria}
        className={`r2-stage block w-full rounded-xl bg-[#0b1426] ${def.tap ? 'cursor-pointer' : ''}`}
        onClick={def.tap && ((e) => {
          const r = e.currentTarget.getBoundingClientRect()
          def.tap?.(state.current as S, live.current, ((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H)
        })} />
      <p role="status" className={`my-3 min-h-[3rem] ${TONE[view.say[1]]}`}>{view.say[0]}</p>
      {view.stats.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-300">
          {view.stats.map(([label, value]) => <p key={label} className="m-0"><span>{label}</span> <strong className="text-white">{value}</strong></p>)}
        </div>
      )}
      {def.choices?.map((c) => (
        <div key={c.key} role="group" aria-label={c.label} className="mb-3">
          <p className="m-0 mb-1 text-sm text-slate-300">{c.label}</p>
          <div className="flex flex-wrap gap-2">
            {c.options.map((o, n) => (
              <button key={o} type="button" aria-pressed={v[c.key] === n} onClick={() => change({ [c.key]: n }, def.resets?.includes(c.key) ?? false)}
                className={`r2-pick ${v[c.key] === n ? 'r2-pick--on' : ''}`}>{o}</button>
            ))}
          </div>
        </div>
      ))}
      {def.sliders?.map((x) => (
        <label key={x.key} className="mb-2 block text-sm text-slate-300">
          <span>{x.label}</span>
          <input type="range" min={x.min} max={x.max} step={x.by} value={v[x.key]}
            onChange={(e) => change({ [x.key]: Number(e.target.value) }, def.resets?.includes(x.key) ?? false)}
            className="block h-11 w-full accent-cyan-500" />
        </label>
      ))}
      <div className="mt-2 flex flex-wrap gap-3">
        {def.action && <button type="button" className="r2-btn r2-btn--primary" onClick={() => def.action?.run(state.current as S)}>{def.action.label}</button>}
        <button type="button" className={`r2-btn ${def.action ? 'r2-btn--ghost' : 'r2-btn--primary'}`} onClick={() => change({}, true)}>{def.restart}</button>
        {def.hint && <button type="button" className="r2-btn r2-btn--ghost" onClick={() => { change(def.hint?.values ?? {}, !def.hint?.keep); def.hint?.run?.(state.current as S) }}>{def.hint.label}</button>}
      </div>
    </div>
  )
}
