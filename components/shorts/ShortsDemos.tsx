'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'

// Each demo below is a small physics simulation, so a per-frame loop is the
// right shape for it. What is not right is running that loop while nobody is
// looking: the homepage embeds one of these, and it used to tick at 60fps —
// each tick a React state update — whether the demo was on screen or scrolled
// far above the fold, and whether or not the tab was even in front.
//
// ShortDemo now publishes its host element on this context and useFrame only
// runs while that element intersects the viewport and the page is visible.
const FrameHostContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null)
import type { DemoKind } from '@/lib/shorts'

export type DemoLang = 'en' | 'es' | 'hi'
const LangContext = createContext<DemoLang>('en')
/** Picks the text for the page's language: t(english, spanish, hindi). */
function useT() {
  const lang = useContext(LangContext)
  return (en: string, es: string, hi: string) => (lang === 'hi' ? hi : lang === 'es' ? es : en)
}

const card = { padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', margin: '20px 0' } as const
const label = { color: '#FC6818', fontWeight: 700, fontSize: 14 } as const
const btn = (on = false) => ({ padding: '8px 14px', borderRadius: 999, border: '1px solid ' + (on ? '#FC6818' : 'rgba(255,255,255,0.25)'), background: on ? 'rgba(252,104,24,0.18)' : 'transparent', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }) as const

function useFrame(cb: (dt: number) => void) {
  const ref = useRef(cb)
  ref.current = cb
  const host = useContext(FrameHostContext)

  useEffect(() => {
    let id = 0
    let last = performance.now()
    let running = false

    const loop = (t: number) => {
      // Clamp dt so a long pause (scrolled away, tab in the background) does
      // not resume with one enormous step that throws the simulation.
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      ref.current(dt)
      id = requestAnimationFrame(loop)
    }

    const start = () => {
      if (running) return
      running = true
      last = performance.now()
      id = requestAnimationFrame(loop)
    }

    const stop = () => {
      if (!running) return
      running = false
      cancelAnimationFrame(id)
      id = 0
    }

    const el = host?.current
    let onscreen = !el // no host element (shouldn't happen): behave as before
    const sync = () => {
      if (onscreen && !document.hidden) start()
      else stop()
    }

    let io: IntersectionObserver | undefined
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          onscreen = entries.some((e) => e.isIntersecting)
          sync()
        },
        { rootMargin: '120px' },
      )
      io.observe(el)
    } else {
      onscreen = true
    }

    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      document.removeEventListener('visibilitychange', sync)
      io?.disconnect()
      stop()
    }
  }, [host])
}

// ── Echo: ultrasonic distance ────────────────────────────────────────────
function Echo() {
  const t = useT()
  const [d, setD] = useState(1.5) // metres
  const [p, setP] = useState(0) // 0..1 progress of the round trip (slowed for viewing)
  useFrame((dt) => setP((x) => (x + dt * 0.35) % 1.25))
  const ms = ((2 * d) / 343) * 1000
  const wallX = 90 + (d / 3) * 260
  const out = p < 0.5 ? p * 2 : 1
  const back = p >= 0.5 && p < 1 ? (p - 0.5) * 2 : 0
  const pos = p < 0.5 ? 60 + (wallX - 60) * out : wallX - (wallX - 60) * back
  const show = p < 1
  return (
    <div style={card}>
      <div style={label}>{t('Try it: move the wall', 'Pruébalo: mueve la pared', 'आज़माइए: दीवार को खिसकाइए')}</div>
      <svg viewBox="0 0 400 120" width="100%" role="img" aria-label={t('Ultrasonic pulse travelling to a wall and back', 'Pulso ultrasónico que va a la pared y vuelve', 'आवाज़ दीवार तक जाकर लौटती हुई')}>
        <rect x="20" y="40" width="40" height="40" rx="8" fill="#FC6818" />
        <circle cx="52" cy="60" r="5" fill="var(--void)" />
        <rect x={wallX} y="20" width="10" height="80" rx="3" fill="var(--text-3)" />
        {show && [0, 1, 2].map((i) => <circle key={i} cx={pos - i * 8} cy="60" r={6 + i * 3} fill="none" stroke="#4ade80" strokeWidth="2" opacity={1 - i * 0.3} />)}
      </svg>
      <input aria-label={t('Distance to wall', 'Distancia a la pared', 'दीवार की दूरी')} type="range" min={0.2} max={3} step={0.1} value={d} onChange={(e) => setD(Number(e.target.value))} style={{ width: '100%' }} />
      <p style={{ color: '#e2e8f0', margin: '8px 0 0' }}>{t('Wall at', 'Pared a', 'दीवार की दूरी')} <b>{d.toFixed(1)} m</b> → {t('echo comes back after', 'el eco vuelve en', 'गूँज लौटने का समय')} <b>{ms.toFixed(1)} ms</b>. {t('The robot divides that time by two, then multiplies by the speed of sound (343 m/s).', 'El robot divide ese tiempo entre dos y lo multiplica por la velocidad del sonido (343 m/s).', 'रोबोट इस समय को दो से भाग देकर आवाज़ की रफ़्तार (343 m/s) से गुणा करता है।')}</p>
    </div>
  )
}

// ── Feedback: servo / cruise control ─────────────────────────────────────
function Feedback() {
  const t = useT()
  const [target, setTarget] = useState(60)
  const [fb, setFb] = useState(true)
  const angle = useRef(60)
  const vel = useRef(0)
  const [, tick] = useState(0)
  useFrame((dt) => {
    if (fb) {
      const err = target - angle.current
      const u = 40 * err - 9 * vel.current
      vel.current += u * dt
    } else {
      vel.current *= 0.9 // no controller: friction only
    }
    angle.current += vel.current * dt
    angle.current = Math.max(-10, Math.min(170, angle.current))
    tick((n) => (n + 1) % 1000)
  })
  const a = angle.current
  const rad = (-a * Math.PI) / 180
  const x2 = 90 + 80 * Math.cos(rad)
  const y2 = 100 + 80 * Math.sin(rad)
  const tr = (-target * Math.PI) / 180
  return (
    <div style={card}>
      <div style={label}>{t('Try it: push the arm', 'Pruébalo: empuja el brazo', 'आज़माइए: बाँह को धक्का दीजिए')}</div>
      <svg viewBox="0 0 400 130" width="100%" role="img" aria-label={t('Arm that returns to a target angle when feedback is on', 'Brazo que vuelve al ángulo pedido con realimentación', 'फ़ीडबैक चालू होने पर तय कोण पर लौटती बाँह')}>
        <line x1="90" y1="100" x2={90 + 80 * Math.cos(tr)} y2={100 + 80 * Math.sin(tr)} stroke="#4ade80" strokeDasharray="4 4" strokeWidth="2" />
        <line x1="90" y1="100" x2={x2} y2={y2} stroke="#FC6818" strokeWidth="10" strokeLinecap="round" />
        <circle cx="90" cy="100" r="12" fill="var(--border-2)" stroke="#FC6818" strokeWidth="3" />
        <text x="220" y="60" fill="#e2e8f0" fontSize="16" fontWeight="700">{t('Angle', 'Ángulo', 'कोण')} {a.toFixed(0)}°</text>
        <text x="220" y="84" fill="#4ade80" fontSize="13">{t('Target', 'Objetivo', 'लक्ष्य')} {target}°</text>
      </svg>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '8px 0' }}>
        <button style={btn(fb)} onClick={() => setFb(true)}>{t('Feedback on', 'Con realimentación', 'फ़ीडबैक चालू')}</button>
        <button style={btn(!fb)} onClick={() => setFb(false)}>{t('Feedback off', 'Sin realimentación', 'फ़ीडबैक बंद')}</button>
        <button style={btn()} onClick={() => { vel.current += 220 }}>{t('Push the arm', 'Empujar el brazo', 'बाँह को धक्का दें')}</button>
      </div>
      <input aria-label={t('Target angle', 'Ángulo objetivo', 'तय कोण')} type="range" min={0} max={150} value={target} onChange={(e) => setTarget(Number(e.target.value))} style={{ width: '100%' }} />
      <p style={{ color: '#e2e8f0', margin: '8px 0 0' }}>{fb ? t('The controller keeps measuring the angle and pulls the arm back to the green target.', 'El controlador mide el ángulo sin parar y devuelve el brazo al objetivo verde.', 'कंट्रोलर कोण नापता रहता है और बाँह को हरे निशान पर लौटाता है।') : t('With no feedback the arm stays wherever it was pushed. It never knows it is wrong.', 'Sin realimentación el brazo se queda donde lo empujaste. Nunca sabe que está mal.', 'फ़ीडबैक के बिना बाँह वहीं रहती है जहाँ धक्का मिला। उसे गलती का पता ही नहीं चलता।')}</p>
    </div>
  )
}

// ── Gears ────────────────────────────────────────────────────────────────
function Gears() {
  const t = useT()
  const [ratio, setRatio] = useState(4)
  const [rot, setRot] = useState(0)
  useFrame((dt) => setRot((r) => r + dt * 180))
  const motorRpm = 3000
  return (
    <div style={card}>
      <div style={label}>{t('Try it: change the gear ratio', 'Pruébalo: cambia la relación de engranajes', 'आज़माइए: गियर का अनुपात बदलिए')}</div>
      <svg viewBox="0 0 400 140" width="100%" role="img" aria-label={t('Small motor gear driving a larger output gear', 'Engranaje pequeño que mueve uno grande', 'छोटा गियर बड़े गियर को घुमाता हुआ')}>
        <g transform={`translate(90 70) rotate(${rot})`}>
          <circle r="26" fill="var(--border-2)" stroke="#FC6818" strokeWidth="3" strokeDasharray="6 4" />
          <line x1="0" y1="0" x2="22" y2="0" stroke="#FC6818" strokeWidth="3" />
        </g>
        <g transform={`translate(${160 + Math.min(ratio, 8) * 6} 70) rotate(${-rot / ratio})`}>
          <circle r={26 + Math.min(ratio, 8) * 6} fill="var(--border-2)" stroke="#4ade80" strokeWidth="3" strokeDasharray="6 4" />
          <line x1="0" y1="0" x2={20 + Math.min(ratio, 8) * 6} y2="0" stroke="#4ade80" strokeWidth="3" />
        </g>
      </svg>
      <input aria-label={t('Gear ratio', 'Relación de engranajes', 'गियर अनुपात')} type="range" min={1} max={10} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} style={{ width: '100%' }} />
      <p style={{ color: '#e2e8f0', margin: '8px 0 0' }}>{t('Ratio', 'Relación', 'अनुपात')} <b>{ratio}:1</b> → {t('output about', 'salida de unas', 'आउटपुट करीब')} <b>{Math.round(motorRpm / ratio)} rpm</b>, {t('turning force about', 'fuerza de giro de unas', 'घुमाने की ताकत करीब')} <b>{ratio}×</b>. {t('Real gearboxes lose a little to friction.', 'Las cajas reales pierden un poco por rozamiento.', 'असली गियरबॉक्स में घर्षण से थोड़ी कम होती है।')}</p>
    </div>
  )
}

// ── Tilt / balance (inverted pendulum) ───────────────────────────────────
function Tilt() {
  const t = useT()
  const [on, setOn] = useState(true)
  const th = useRef(0.02)
  const w = useRef(0)
  const [, tick] = useState(0)
  useFrame((dt) => {
    const u = on ? -60 * th.current - 12 * w.current : 0 // sensed tilt and rate drive the correction
    const acc = 9 * Math.sin(th.current) + u
    w.current += acc * dt
    th.current += w.current * dt
    if (Math.abs(th.current) > 1.4) { th.current = Math.sign(th.current) * 1.4; w.current = 0 }
    tick((n) => (n + 1) % 1000)
  })
  const deg = (th.current * 180) / Math.PI
  const fell = Math.abs(th.current) >= 1.39
  return (
    <div style={card}>
      <div style={label}>{t('Try it: nudge the robot', 'Pruébalo: da un toque al robot', 'आज़माइए: रोबोट को हल्का धक्का दीजिए')}</div>
      <svg viewBox="0 0 400 150" width="100%" role="img" aria-label={t('Balancing robot that corrects tilt when its gyroscope is on', 'Robot que corrige su inclinación con el giroscopio', 'जाइरोस्कोप से झुकाव ठीक करता रोबोट')}>
        <line x1="20" y1="130" x2="380" y2="130" stroke="#475569" strokeWidth="3" />
        <g transform={`translate(200 130) rotate(${deg})`}>
          <rect x="-16" y="-100" width="32" height="100" rx="8" fill="#FC6818" />
          <circle cx="-5" cy="-80" r="4" fill="var(--void)" /><circle cx="5" cy="-80" r="4" fill="var(--void)" />
        </g>
        <circle cx="200" cy="130" r="9" fill="var(--border-2)" stroke="#FC6818" strokeWidth="2" />
        <text x="270" y="40" fill="#e2e8f0" fontSize="15" fontWeight="700">{t('Tilt', 'Inclinación', 'झुकाव')} {deg.toFixed(0)}°</text>
        <text x="270" y="62" fill={fell ? '#f87171' : '#4ade80'} fontSize="13">{fell ? t('Fell over', 'Se cayó', 'गिर गया') : t('Upright', 'De pie', 'सीधा खड़ा')}</text>
      </svg>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        <button style={btn(on)} onClick={() => { setOn(true); th.current = 0.05; w.current = 0 }}>{t('Balance on', 'Equilibrio activado', 'संतुलन चालू')}</button>
        <button style={btn(!on)} onClick={() => { setOn(false); th.current = 0.05; w.current = 0 }}>{t('Balance off', 'Equilibrio apagado', 'संतुलन बंद')}</button>
        <button style={btn()} onClick={() => { w.current += 1.2 }}>{t('Nudge', 'Dar un toque', 'धक्का दें')}</button>
      </div>
      <p style={{ color: '#e2e8f0', margin: '8px 0 0' }}>{on ? t('The sensor reports the tilt, and the controller pushes back at once.', 'El sensor avisa de la inclinación y el controlador empuja de vuelta al momento.', 'सेंसर झुकाव बताता है और कंट्रोलर तुरंत वापस धकेलता है।') : t('Without the sensor and correction, a tiny lean grows until it falls.', 'Sin sensor ni corrección, una pequeña inclinación crece hasta que se cae.', 'सेंसर और सुधार के बिना हल्का झुकाव बढ़ता जाता है और वह गिर जाता है।')}</p>
    </div>
  )
}

// ── Generic sense → think → act loop ─────────────────────────────────────
function Loop({ steps }: { steps: [string, string, string] }) {
  const t = useT()
  const [paused, setPaused] = useState(false)
  const [i, setI] = useState(0)
  useEffect(() => { if (paused) return; const id = setInterval(() => setI((x) => (x + 1) % 3), 1500); return () => clearInterval(id) }, [paused])
  const names = [t('Sense', 'Sentir', 'महसूस करो'), t('Think', 'Pensar', 'सोचो'), t('Act', 'Actuar', 'काम करो')]
  return (
    <div style={card}>
      <div style={label}>{t('The loop, step by step', 'El ciclo, paso a paso', 'पूरा चक्र, एक-एक कदम')}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, marginTop: 10 }}>
        {steps.map((s, k) => (
          <button key={k} onClick={() => { setPaused(!(paused && i === k)); setI(k) }} aria-pressed={paused && i === k} style={{ textAlign: 'left', padding: 12, borderRadius: 12, cursor: 'pointer', color: '#fff', background: i === k ? 'rgba(252,104,24,0.2)' : 'rgba(255,255,255,0.03)', border: '1px solid ' + (i === k ? '#FC6818' : 'rgba(255,255,255,0.12)'), transition: 'all .3s', transform: i === k ? 'translateY(-3px)' : 'none' }}>
            <div style={{ color: i === k ? '#FC6818' : 'var(--text-2)', fontWeight: 800, fontSize: 11 }}>{k + 1}. {names[k]}</div>
            <div style={{ fontSize: 14, marginTop: 4 }}>{s}</div>
          </button>
        ))}
      </div>
      <p style={{ color: 'var(--text-2)', fontSize: 14, margin: '10px 0 0' }}>{t('The robot repeats this loop again and again. Tap a step to pause on it.', 'El robot repite este ciclo una y otra vez. Toca un paso para pararlo.', 'रोबोट यह चक्र बार-बार दोहराता है। रोकने के लिए किसी कदम पर टैप कीजिए।')}</p>
    </div>
  )
}

export default function ShortDemo({ kind, loop, lang = 'en' }: { kind: DemoKind; loop?: [string, string, string]; lang?: DemoLang }) {
  const host = useRef<HTMLDivElement>(null)
  const demo =
    kind === 'echo' ? <Echo /> :
    kind === 'feedback' ? <Feedback /> :
    kind === 'gears' ? <Gears /> :
    kind === 'tilt' ? <Tilt /> :
    <Loop steps={loop ?? ['Sense the world', 'Think and decide', 'Act']} />

  // Unstyled wrapper: it exists only to give the IntersectionObserver a box to
  // watch. The demos are block-level, so it changes no layout.
  return (
    <div ref={host}>
      <LangContext.Provider value={lang}><FrameHostContext.Provider value={host}>{demo}</FrameHostContext.Provider></LangContext.Provider>
    </div>
  )
}
