'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { SCENE_SECONDS, STORIES, type StoryId } from '@/lib/motion-stories'
import { SCENES } from './scenes'

const T = {
  en: { play: 'Play', pause: 'Pause', again: 'Play again', scene: (n: number) => `Part ${n} of 4` },
  hi: { play: 'चलाइए', pause: 'रोकिए', again: 'फिर से चलाइए', scene: (n: number) => `4 में से भाग ${n}` },
}

/**
 * A short flat animation that plays like a video: it starts when it is on
 * screen, has captions, can be paused, and each part can be opened by itself.
 * It is drawn by the browser, so it weighs a few kilobytes and stays sharp.
 * For people who ask their device for less motion it waits and shows still pictures.
 */
export function MotionStory({ id, lang }: { id: StoryId; lang: 'en' | 'hi' }) {
  const t = T[lang], words = STORIES[id][lang]
  const box = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const clock = useRef(0)
  const still = useRef(false)
  const [n, setN] = useState(0)
  const [run, setRun] = useState(0) // a new number draws the scene from its start
  const [on, setOn] = useState(false)
  const [ended, setEnded] = useState(false)
  const touched = useRef(false)

  const go = useCallback((scene: number, play: boolean) => { clock.current = 0; setN(scene); setRun((r) => r + 1); setEnded(false); setOn(play) }, [])

  // Start when it is on screen, stop when it leaves. After a tap, the visitor decides.
  useEffect(() => {
    still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = box.current
    if (!el) return
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setOn(false); else if (!touched.current && !still.current) setOn(true) }, { threshold: 0.6 })
    seen.observe(el)
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    const s = svg.current
    if (!s) return
    if (still.current) { s.setCurrentTime(SCENE_SECONDS); s.pauseAnimations(); return }
    s.setCurrentTime(clock.current)
    if (!on) { s.pauseAnimations(); return }
    s.unpauseAnimations()
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      clock.current += Math.min(0.1, (now - last) / 1000); last = now
      if (fill.current) fill.current.style.width = `${Math.min(100, (clock.current / SCENE_SECONDS) * 100)}%`
      if (clock.current >= SCENE_SECONDS) {
        if (n < 3) go(n + 1, true)
        else { setOn(false); setEnded(true) }
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, n, run, go])

  const Scene = SCENES[id][n]
  const button = ended ? t.again : on ? t.pause : t.play
  const press = () => { touched.current = true; if (ended) go(0, true); else if (still.current) go((n + 1) % 4, false); else setOn(!on) }
  return (
    <figure ref={box} className="r2-story dark-zone" aria-label={words.title}>
      <div className="relative">
        <svg key={`${n}-${run}`} ref={svg} viewBox="0 0 640 360" className="block w-full" aria-hidden="true">{Scene()}</svg>
        <button type="button" onClick={press} className={`r2-story__play ${on ? 'is-on' : ''}`} aria-label={button}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d={ended ? 'M12 5V1L6 6l6 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7Z' : on ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'} /></svg>
        </button>
      </div>
      <figcaption className="px-4 pb-3 pt-3 sm:px-5">
        <p className="m-0 min-h-[5.25rem] text-base text-slate-100 sm:min-h-[3.5rem] sm:text-lg">{words.scenes[n]}</p>
        <div className="mt-2 flex gap-2">
          {words.scenes.map((_, i) => (
            <button key={i} type="button" className="r2-story__bar" aria-label={t.scene(i + 1)} aria-current={i === n ? 'step' : undefined} onClick={() => { touched.current = true; go(i, !still.current) }}>
              <span><span ref={i === n ? fill : undefined} style={{ width: i < n ? '100%' : 0 }} /></span>
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
