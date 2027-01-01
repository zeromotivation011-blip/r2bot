'use client'

// A drone that has to hold a line. Three plain-word sliders are P, D and I.
import { useEffect, useRef, useState } from 'react'

export type Lang = 'en' | 'hi'
const TARGET = 0.6
const GRAVITY = 1.5

const T = {
  en: {
    goal: 'Your challenge: hold the drone on the dashed line, without bouncing.',
    push: 'How hard it pushes back', brake: 'How much it brakes', memory: 'How much it remembers the miss',
    gust: 'Blow wind on it', restart: 'Start again', win: 'You did it! The drone is steady on the line.',
    low: 'It sits below the line. Gravity is winning.', bounce: 'It keeps bouncing.', near: 'Close. Let it settle.',
    names: 'Engineers call these three P, D and I.', label: 'Drone trying to hold a height',
  },
  hi: {
    goal: 'आपकी चुनौती: ड्रोन को बिंदीदार लाइन पर टिकाइए, बिना उछले।',
    push: 'कितनी ज़ोर से वापस धकेले', brake: 'कितना ब्रेक लगाए', memory: 'पिछली चूक को कितना याद रखे',
    gust: 'हवा का झोंका दें', restart: 'फिर से शुरू करें', win: 'शाबाश! ड्रोन लाइन पर टिक गया।',
    low: 'यह लाइन से नीचे अटका है। गुरुत्वाकर्षण जीत रहा है।', bounce: 'यह बार-बार उछल रहा है।', near: 'बहुत पास। थोड़ा रुकिए।',
    names: 'इंजीनियर इन तीनों को P, D और I कहते हैं।', label: 'ऊँचाई पर टिकने की कोशिश करता ड्रोन',
  },
}
type State = 'low' | 'bounce' | 'near' | 'win'

export function DroneHover({ lang, onWin }: { lang: Lang; onWin?: () => void }) {
  const t = T[lang]
  const [gains, setGains] = useState({ p: 3, d: 0.5, i: 0 })
  const [state, setState] = useState<State>('bounce')
  const g = useRef(gains)
  g.current = gains
  const sim = useRef({ y: 0.1, v: 0, integ: 0, held: 0 })
  const canvas = useRef<HTMLCanvasElement>(null)
  const won = useRef(onWin)
  won.current = onWin

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    let raf = 0
    let last = performance.now()
    let shown: State = 'bounce'
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const s = sim.current
      const { p, d, i } = g.current
      for (let k = 0; k < 4; k++) {
        const h = dt / 4
        const e = TARGET - s.y
        s.integ = Math.max(-2, Math.min(2, s.integ + e * h))
        s.v += (p * e + i * s.integ - d * s.v - GRAVITY) * h
        s.y += s.v * h
        if (s.y < 0.03) { s.y = 0.03; s.v = Math.max(0, s.v) }
        if (s.y > 0.97) { s.y = 0.97; s.v = Math.min(0, s.v) }
      }
      const err = TARGET - s.y
      s.held = Math.abs(err) < 0.03 && Math.abs(s.v) < 0.06 ? s.held + dt : 0
      const next: State = s.held > 2 ? 'win' : Math.abs(s.v) > 0.12 ? 'bounce' : err > 0.06 ? 'low' : 'near'
      if (next !== shown) {
        shown = next
        setState(next)
        if (next === 'win') won.current?.()
      }

      const W = c.width, H = c.height
      const py = (y: number) => H - y * H
      ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, 0, W, H)
      ctx.setLineDash([14, 12]); ctx.strokeStyle = next === 'win' ? '#34d399' : '#94a3b8'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(0, py(TARGET)); ctx.lineTo(W, py(TARGET)); ctx.stroke(); ctx.setLineDash([])
      const x = W / 2, y = py(s.y)
      ctx.strokeStyle = '#E8ECF1'; ctx.lineWidth = 7
      ctx.beginPath(); ctx.moveTo(x - 62, y - 8); ctx.lineTo(x + 62, y - 8); ctx.stroke()
      ctx.fillStyle = '#00B8D4'
      for (const dx of [-62, 62]) {
        const w = 30 * (0.55 + 0.45 * Math.abs(Math.sin(now / 35 + dx)))
        ctx.fillRect(x + dx - w, y - 19, w * 2, 5)
      }
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(x, y, 28, 17, 0, 0, Math.PI * 2); ctx.fill()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  const sliders = [
    { key: 'p', label: t.push, max: 12 },
    { key: 'd', label: t.brake, max: 6 },
    { key: 'i', label: t.memory, max: 6 },
  ] as const

  return (
    <div className="r2-card" style={{ padding: 16 }}>
      <p className="m-0 mb-3 font-semibold">{t.goal}</p>
      <canvas ref={canvas} width={640} height={360} role="img" aria-label={t.label} className="block w-full rounded-xl" />
      <p role="status" className={`my-3 min-h-[3rem] ${state === 'win' ? 'font-semibold text-emerald-400' : 'text-slate-300'}`}>{t[state]}</p>
      {sliders.map((s) => (
        <label key={s.key} className="mb-2 block text-sm text-slate-300">
          {s.label}
          <input
            type="range" min={0} max={s.max} step={0.1} value={gains[s.key]}
            onChange={(e) => setGains({ ...gains, [s.key]: Number(e.target.value) })}
            className="block h-11 w-full accent-cyan-500"
          />
        </label>
      ))}
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" className="r2-btn r2-btn--ghost" onClick={() => { sim.current.v -= 0.9; sim.current.held = 0 }}>{t.gust}</button>
        <button type="button" className="r2-btn r2-btn--ghost" onClick={() => { sim.current = { y: 0.1, v: 0, integ: 0, held: 0 }; setGains({ p: 3, d: 0.5, i: 0 }) }}>{t.restart}</button>
      </div>
      <p className="mb-0 mt-3 text-xs text-slate-400">{t.names}</p>
    </div>
  )
}
