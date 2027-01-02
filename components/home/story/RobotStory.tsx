'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import type { RobotStage } from './robot3d'

interface Words { title: string; line: string }
const T = {
  en: {
    meet: { title: 'Meet a robot. Then take it apart.', line: 'Free lessons you play, not read.' }, go: 'Take it apart', other: 'हिन्दी में सीखें',
    see: { title: 'It sees.', line: 'Move the ball. The robot turns what it sees into a number.' },
    left: (n: number) => `The ball is ${n}° to my left`, right: (n: number) => `The ball is ${n}° to my right`, ahead: 'The ball is straight ahead',
    think: { title: 'It thinks.', line: 'Inside is a small computer that follows rules. Move the ball and watch it choose.' },
    rules: ['Ball on the left? Turn left.', 'Ball in the middle? Go straight.', 'Ball on the right? Turn right.'],
    move: { title: 'It moves.', line: 'Two wheels, two motors. Hold one button, then hold both.' }, wl: 'Left wheel', wr: 'Right wheel',
    did: ['Hold a button to drive', 'Left wheel only: it turns right', 'Right wheel only: it turns left', 'Both wheels: it goes straight'],
    end: { title: 'See, think, move. Again and again.', line: 'That loop is what makes a machine a robot. You just learned it by playing.' }, next: 'Start lesson one', down: 'Next', step: (n: number) => `Part ${n} of 5`, slide: 'Move the ball',
  },
  hi: {
    meet: { title: 'रोबोट से मिलिए। फिर उसे खोलकर देखिए।', line: 'मुफ़्त पाठ, जो पढ़ने नहीं, खेलने के लिए हैं।' }, go: 'खोलकर देखिए', other: 'English',
    see: { title: 'यह देखता है।', line: 'गेंद को हिलाइए। रोबोट जो देखता है उसे एक नंबर में बदल देता है।' },
    left: (n: number) => `गेंद मेरे बाएँ ${n}° पर है`, right: (n: number) => `गेंद मेरे दाएँ ${n}° पर है`, ahead: 'गेंद ठीक सामने है',
    think: { title: 'यह सोचता है।', line: 'अंदर एक छोटा कंप्यूटर है जो नियमों पर चलता है। गेंद हिलाइए और देखिए वह क्या चुनता है।' },
    rules: ['गेंद बाएँ है? बाएँ मुड़ो।', 'गेंद बीच में है? सीधे चलो।', 'गेंद दाएँ है? दाएँ मुड़ो।'],
    move: { title: 'यह चलता है।', line: 'दो पहिए, दो मोटर। पहले एक बटन दबाकर रखिए, फिर दोनों।' }, wl: 'बायाँ पहिया', wr: 'दायाँ पहिया',
    did: ['चलाने के लिए बटन दबाकर रखिए', 'सिर्फ़ बायाँ पहिया: यह दाएँ मुड़ता है', 'सिर्फ़ दायाँ पहिया: यह बाएँ मुड़ता है', 'दोनों पहिए: यह सीधा चलता है'],
    end: { title: 'देखो, सोचो, चलो। बार-बार।', line: 'यही चक्र किसी मशीन को रोबोट बनाता है। आपने यह अभी खेलते-खेलते सीख लिया।' }, next: 'पहला पाठ शुरू कीजिए', down: 'आगे', step: (n: number) => `5 में से भाग ${n}`, slide: 'गेंद हिलाइए',
  },
}
// The studio wall behind the robot. It goes dark once, when the robot opens.
const WALL = [[226, 231, 236], [200, 218, 227], [13, 18, 25], [229, 226, 221], [226, 231, 236]]
const FIELD = 50 // degrees from the middle to the edge of its view

/** The front page opening: one robot, taken apart as you scroll, with something to do at each step. */
export function RobotStory({ lang }: { lang: 'en' | 'hi' }) {
  const t = T[lang]
  const track = useRef<HTMLDivElement>(null)
  const stageBox = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const robot = useRef<RobotStage | null>(null)
  const [ready, setReady] = useState(false)
  const [part, setPart] = useState(0)
  const [ball, setBall] = useState(-0.4)
  const [drive, setDrive] = useState({ l: false, r: false })
  const touched = useRef(false)

  const aim = (x: number, y = 0.1) => { setBall(x); robot.current?.point(x, y) }

  useEffect(() => { robot.current?.wheels(drive.l ? 1 : 0, drive.r ? 1 : 0) }, [drive])

  useEffect(() => {
    const el = track.current, box = stageBox.current, cv = canvas.current
    if (!el || !box || !cv) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let dead = false, queued = 0
    const scroll = () => {
      queued = 0
      const b = el.getBoundingClientRect(), view = window.innerHeight
      const c = Math.max(0, Math.min(4, (-b.top / Math.max(1, b.height - view)) * 4))
      // Rest on each chapter and change colour quickly in between.
      const i = Math.min(3, Math.floor(c)), f = Math.max(0, Math.min(1, (c - i - 0.32) / 0.36)), e = f * f * (3 - 2 * f)
      setPart(Math.min(4, Math.round(c)))
      const wall = WALL[i].map((v, n) => Math.round(v + (WALL[i + 1][n] - v) * e)), night = wall[1] < 120
      el.style.setProperty('--rs-wall', `rgb(${wall.join(',')})`); el.style.setProperty('--rs-ink', night ? '#F6F8FA' : '#12171E'); el.style.setProperty('--rs-paper', night ? '#12171E' : '#F6F8FA'); el.style.setProperty('--rs-light', (0.1 + (wall[1] / 232) * 0.75).toFixed(2))
      robot.current?.chapter(still ? Math.round(c) : i + e)
      robot.current?.running(b.bottom > 0 && b.top < view && !document.hidden)
    }
    const queue = () => { if (!queued) queued = requestAnimationFrame(scroll) }
    scroll()
    window.addEventListener('scroll', queue, { passive: true }); window.addEventListener('resize', queue); document.addEventListener('visibilitychange', queue)
    // The words are already on screen. The 3D part comes after, and if a phone
    // cannot draw it the picture simply stays.
    const load = async () => {
      try {
        const { createRobot } = await import('./robot3d')
        if (dead) return
        robot.current = createRobot(cv, still, () => setReady(true)); robot.current.point(0.25, 0.1); scroll()
      } catch { /* no WebGL: keep the picture */ }
    }
    const wait = 'requestIdleCallback' in window ? window.requestIdleCallback(() => { void load() }, { timeout: 1200 }) : 0
    if (!wait) void load()
    return () => { dead = true; cancelAnimationFrame(queued); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); document.removeEventListener('visibilitychange', queue); if (wait) window.cancelIdleCallback(wait); robot.current?.dispose(); robot.current = null }
  }, [])

  // The robot watches the pointer. On a phone, a sideways swipe moves the ball and an up or down swipe still scrolls.
  const onMove = (e: React.PointerEvent) => {
    if (drive.l || drive.r || e.target instanceof HTMLInputElement) return
    const w = window.innerWidth, mid = w >= 900 ? 0.7 : 0.5
    touched.current = true
    aim(Math.max(-1, Math.min(1, (e.clientX / w - mid) / (w >= 900 ? 0.28 : 0.42))), Math.max(-1, Math.min(1, 0.45 - (e.clientY / window.innerHeight) * 1.1)))
  }
  // The robot faces us, so the ball on our left is on its right.
  const deg = Math.round(Math.abs(ball) * FIELD), side = deg < 9 ? 1 : ball < 0 ? 2 : 0
  const reading = side === 1 ? t.ahead : side === 0 ? t.left(deg) : t.right(deg)
  const hold = (k: 'l' | 'r') => ({
    'aria-pressed': drive[k],
    onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); setDrive((d) => ({ ...d, [k]: true })) },
    onPointerUp: () => setDrive((d) => ({ ...d, [k]: false })), onPointerCancel: () => setDrive((d) => ({ ...d, [k]: false })), onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setDrive((d) => (d[k] ? d : { ...d, [k]: true })) } },
    onKeyUp: () => setDrive((d) => ({ ...d, [k]: false })), onBlur: () => setDrive((d) => ({ ...d, [k]: false })),
  })
  const slider = <input type="range" min={-100} max={100} value={Math.round(ball * 100)} aria-label={t.slide} onChange={(e) => aim(Number(e.target.value) / 100)} className="rs-slide" />
  const head = (w: Words) => <><h2 className="rs-title">{w.title}</h2><p className="rs-line">{w.line}</p></>

  const go = (k: number) => {
    const el = track.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((el.offsetHeight - window.innerHeight) * k) / 4, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const first = lang === 'hi' ? '/hi/learn/what-makes-a-robot' : '/learn/what-makes-a-robot'
  const parts = [
    <><h1 className="rs-title rs-title--first">{t.meet.title}</h1><p className="rs-line">{t.meet.line}</p>
      <div className="rs-do flex flex-wrap items-center gap-6"><button type="button" className="rs-btn" onClick={() => go(1)}>{t.go}</button><a href={lang === 'hi' ? '/' : '/hi'} lang={lang === 'hi' ? 'en' : 'hi'} className="rs-link">{t.other}</a></div></>,
    <>{head(t.see)}<p className="rs-read" aria-live="off">{reading}</p>{slider}</>,
    <>{head(t.think)}<ol className="rs-rules">{t.rules.map((r, i) => <li key={r} className={i === side ? 'is-on' : ''}>{r}</li>)}</ol>{slider}</>,
    <>{head(t.move)}<div className="rs-do flex gap-3"><button type="button" className="rs-hold" {...hold('l')}>{t.wl}</button><button type="button" className="rs-hold" {...hold('r')}>{t.wr}</button></div><p className="rs-did" aria-live="polite">{t.did[(drive.l ? 1 : 0) + (drive.r ? 2 : 0)]}</p></>,
    <>{head(t.end)}<div className="rs-do"><a href={first} className="rs-btn">{t.next}</a></div></>,
  ]

  // The words never scroll over the robot. They stay in their own place and
  // change when the next part begins. On a phone that place is under the robot.
  return (
    <div ref={track} className="rs" onPointerMove={onMove}>
      <div ref={stageBox} className="rs-stage">
        <div className="rs-view" aria-hidden="true">
          <Image src="/images/home/robot.webp" alt="" width={900} height={1100} priority className={`rs-still ${ready ? 'is-off' : ''}`} />
          <canvas ref={canvas} className={`rs-canvas ${ready ? 'is-on' : ''}`} />
        </div>
        <div className="rs-panel">
          <div className="rs-stack">{parts.map((p, i) => <section key={i} className={`rs-box ${i === part ? 'is-on' : ''}`} inert={i !== part}>{p}</section>)}</div>
          <div className="rs-steps">
            {parts.map((_, i) => <button key={i} type="button" onClick={() => go(i)} aria-label={t.step(i + 1)} aria-current={i === part ? 'step' : undefined}><span /></button>)}
            {part < 4 && <button type="button" className="rs-down" onClick={() => go(part + 1)}>{t.down}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" /></svg></button>}
          </div>
        </div>
      </div>
    </div>
  )
}
