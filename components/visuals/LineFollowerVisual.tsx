'use client'

import { useEffect, useRef, useState } from 'react'
import { report } from '@/lib/weekly-challenge'
import { H, LINE, TRACK, W, lapDone, sensor, start, step, type Settings } from '@/lib/line-follower-sim'

const FIRST: Settings = { speed: 130, steer: 1.5, brake: 0 }
type View = 'run' | 'lost' | 'win'
const SAY: Record<View, string> = {
  run: 'The orange dot shows where the line is under the robot. Keep it near the middle.',
  lost: 'It lost the line. Try stronger steering, or go slower.',
  win: 'A full lap! Now raise the speed and beat your time.',
}

export function LineFollowerVisual() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [s, setS] = useState(FIRST)
  const [view, setView] = useState<View>('run')
  const [lap, setLap] = useState<number | null>(null)
  const [best, setBest] = useState<number | null>(null)
  const settings = useRef(s)
  settings.current = s
  const bot = useRef(start())

  const again = () => { bot.current = start(); setView('run') }

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    let raf = 0
    let last = performance.now()
    let onScreen = true
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; last = performance.now() })
    seen.observe(c)
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!onScreen) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const b = bot.current
      const was = b.status
      for (let k = 0; k < 12; k++) step(b, settings.current, dt / 12)
      if (b.status === 'lost' && was !== 'lost') setView('lost')
      if (b.status === 'run' && lapDone(b)) {
        const t = b.time
        setLap(t)
        report({ lap: t })
        setBest((v) => (v === null || t < v ? t : v))
        setView('win')
        b.done = 0
        b.time = 0
      }
      ctx.fillStyle = '#e9edf3'
      ctx.fillRect(0, 0, W, H)
      ctx.beginPath()
      TRACK.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      ctx.closePath()
      ctx.lineWidth = LINE
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#10182a'
      ctx.stroke()
      // start line
      ctx.fillStyle = '#FC6818'
      ctx.fillRect(TRACK[0].x - 3, TRACK[0].y - 24, 6, 48)
      // robot
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(b.a)
      ctx.fillStyle = '#10182a'
      ctx.fillRect(-9, -24, 18, 8)
      ctx.fillRect(-9, 16, 18, 8)
      ctx.fillStyle = b.status === 'lost' ? '#dc2626' : '#0891b2'
      ctx.beginPath()
      ctx.roundRect(-20, -17, 42, 34, 9)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.beginPath(); ctx.arc(8, -7, 4.5, 0, 7); ctx.arc(8, 7, 4.5, 0, 7); ctx.fill()
      ctx.fillStyle = '#334155'
      ctx.fillRect(25, -26, 6, 52)
      ctx.restore()
      // where it sees the line
      const p = sensor(b)
      if (b.off === 0) {
        ctx.fillStyle = '#FC6818'
        ctx.beginPath()
        ctx.arc(p.x - Math.sin(b.a) * b.err * 26, p.y + Math.cos(b.a) * b.err * 26, 7, 0, 7)
        ctx.fill()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); seen.disconnect() }
  }, [])

  const sliders = [
    { key: 'speed', label: 'Speed', min: 60, max: 260, by: 10 },
    { key: 'steer', label: 'Steering strength', min: 0, max: 8, by: 0.5 },
    { key: 'brake', label: 'Calm the wobble', min: 0, max: 0.3, by: 0.05 },
  ] as const

  return (
    <div className="r2-card" style={{ padding: 16 }}>
      <p className="m-0 mb-3 font-semibold">Your challenge: finish one full lap without losing the black line.</p>
      <canvas ref={canvas} width={W} height={H} role="img" aria-label="A small robot following a black line around a track" className="r2-stage block w-full rounded-xl" />
      <p role="status" className={`my-3 min-h-[3rem] ${view === 'win' ? 'font-semibold text-emerald-400' : view === 'lost' ? 'font-semibold text-amber-300' : 'text-slate-300'}`}>{SAY[view]}</p>
      <div className="mb-3 flex flex-wrap gap-6 text-sm text-slate-300">
        <p className="m-0"><span>Last lap</span> <strong className="text-white">{lap ? `${lap.toFixed(1)} s` : '–'}</strong></p>
        <p className="m-0"><span>Best lap</span> <strong className="text-white">{best ? `${best.toFixed(1)} s` : '–'}</strong></p>
      </div>
      {sliders.map((x) => (
        <label key={x.key} className="mb-2 block text-sm text-slate-300">
          <span>{x.label}</span>
          <input type="range" min={x.min} max={x.max} step={x.by} value={s[x.key]}
            onChange={(e) => setS({ ...s, [x.key]: Number(e.target.value) })}
            className="block h-11 w-full accent-cyan-500" />
        </label>
      ))}
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" className="r2-btn r2-btn--primary" onClick={again}>Put it back on the line</button>
        <button type="button" className="r2-btn r2-btn--ghost" onClick={() => { setS({ speed: 130, steer: 5, brake: 0.2 }); again() }}>Show me a good setting</button>
      </div>
    </div>
  )
}
