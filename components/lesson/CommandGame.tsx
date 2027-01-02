'use client'

import { useEffect, useRef, useState } from 'react'

// A robot on a grid that does exactly what the list says, mistakes included.
type Cmd = 'go' | 'left' | 'right'
const SIZE = 5
const WALLS = ['2,3', '2,2', '3,1']
const START = { x: 0, y: 4, dir: 1, hit: false }
const GOAL = { x: 4, y: 2 }
const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const T = {
  en: { goal: 'Your challenge: write a list of commands that brings the robot to the flag.', go: 'Forward', left: 'Turn left', right: 'Turn right', run: 'Run the program', undo: 'Remove last', clear: 'Clear all', empty: 'Your program is empty. Add a command.', list: 'Your program', ready: 'The robot does not see the flag. It only knows your list.', hit: 'It hit a wall at the marked step. Fix that step and run it again.', short: 'It stopped before the flag. What is missing?', win: 'You programmed a robot! It did exactly what you wrote.', label: 'Grid with a robot, walls and a flag' },
  hi: { goal: 'आपकी चुनौती: ऐसी कमांड लिखिए जो रोबोट को झंडे तक ले जाएँ।', go: 'आगे', left: 'बाएँ मुड़ो', right: 'दाएँ मुड़ो', run: 'प्रोग्राम चलाएँ', undo: 'आख़िरी हटाएँ', clear: 'सब हटाएँ', empty: 'प्रोग्राम खाली है। एक कमांड जोड़िए।', list: 'आपका प्रोग्राम', ready: 'रोबोट को झंडा नहीं दिखता। उसे बस आपकी सूची पता है।', hit: 'निशान वाले कदम पर यह दीवार से टकराया। वही कदम ठीक करके फिर चलाइए।', short: 'यह झंडे से पहले रुक गया। क्या छूट गया?', win: 'आपने रोबोट को प्रोग्राम कर दिया! उसने ठीक वही किया जो आपने लिखा।', label: 'रोबोट, दीवारों और झंडे वाला खाना' },
} as const

export function CommandGame({ lang }: { lang: 'en' | 'hi' }) {
  const t = T[lang]
  const [list, setList] = useState<Cmd[]>([])
  const [bot, setBot] = useState(START)
  const [at, setAt] = useState(-1)
  const [end, setEnd] = useState<'' | 'hit' | 'short' | 'win'>('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stop = () => { if (timer.current) clearTimeout(timer.current); timer.current = null }
  useEffect(() => stop, [])
  const reset = () => { stop(); setBot(START); setAt(-1); setEnd('') }
  const edit = (next: Cmd[]) => { reset(); setList(next) }
  const run = () => {
    reset()
    const step = (n: number, b: typeof START) => {
      if (n >= list.length) { setEnd(b.x === GOAL.x && b.y === GOAL.y ? 'win' : 'short'); return }
      setAt(n)
      const c = list[n]
      let next = b
      if (c === 'go') {
        const x = b.x + MOVES[b.dir][0], y = b.y + MOVES[b.dir][1]
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || WALLS.includes(`${x},${y}`)) { setBot({ ...b, hit: true }); setEnd('hit'); return }
        next = { ...b, x, y }
      } else next = { ...b, dir: (b.dir + (c === 'left' ? 3 : 1)) % 4 }
      setBot(next)
      timer.current = setTimeout(() => step(n + 1, next), 450)
    }
    timer.current = setTimeout(() => step(0, START), 200)
  }
  const cells = Array.from({ length: SIZE * SIZE }, (_, i) => `${i % SIZE},${Math.floor(i / SIZE)}`)
  return (
    <div className="r2-card">
      <p className="m-0 mb-3 font-semibold text-slate-100">{t.goal}</p>
      <div role="img" aria-label={t.label} className="mx-auto grid max-w-[20rem] grid-cols-5 gap-1.5">
        {cells.map((c) => {
          const here = c === `${bot.x},${bot.y}`
          const goal = c === `${GOAL.x},${GOAL.y}`
          return (
            <div key={c} className={`flex aspect-square items-center justify-center rounded-lg ${WALLS.includes(c) ? 'bg-slate-500' : 'bg-[#FFFFFF]'} ${goal ? 'ring-2 ring-amber-500' : ''}`}>
              {here ? (
                <svg viewBox="0 0 40 40" className="h-3/4 w-3/4 transition-transform" style={{ transform: `rotate(${bot.dir * 90}deg)` }} aria-hidden="true">
                  <rect x="7" y="9" width="26" height="24" rx="7" fill={bot.hit ? '#D01212' : '#137482'} /><circle cx="15" cy="17" r="3" fill="#fff" /><circle cx="25" cy="17" r="3" fill="#fff" /><path d="M20 1l6 7H14z" fill="var(--amber)" />
                </svg>
              ) : goal ? <svg viewBox="0 0 40 40" className="h-3/4 w-3/4" aria-hidden="true"><path d="M12 36V5l18 8-18 8" fill="var(--amber)" stroke="#e8edf5" strokeWidth="2.500" /></svg> : null}
            </div>
          )
        })}
      </div>
      <p role="status" className={`my-3 min-h-[3rem] ${end === 'win' ? 'font-semibold text-emerald-400' : end ? 'font-semibold text-amber-300' : 'text-slate-300'}`}>{end ? t[end] : list.length ? t.ready : t.empty}</p>
      <div className="flex flex-wrap gap-2">
        {(['go', 'left', 'right'] as const).map((c) => <button key={c} type="button" className="r2-pick" disabled={list.length >= 16} onClick={() => edit([...list, c])}>{t[c]}</button>)}
      </div>
      <ol aria-label={t.list} className="my-4 flex min-h-[2.500rem] list-none flex-wrap gap-2 p-0 text-base">
        {list.map((c, n) => <li key={n} className={`rounded-lg border px-3 py-1 ${n === at ? (end === 'hit' ? 'border-red-400 bg-red-500/20' : 'border-cyan-400 bg-cyan-500/20') : 'border-white/20'}`}>{n + 1}. {t[c]}</li>)}
      </ol>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="r2-btn r2-btn--primary" disabled={!list.length} onClick={run}>{t.run}</button>
        <button type="button" className="r2-btn r2-btn--ghost" disabled={!list.length} onClick={() => edit(list.slice(0, -1))}>{t.undo}</button>
        <button type="button" className="r2-btn r2-btn--ghost" disabled={!list.length} onClick={() => edit([])}>{t.clear}</button>
      </div>
    </div>
  )
}
