'use client'

import { useState } from 'react'
import { Icon } from '@/components/icons/Icon'
import { markPathDone } from '@/components/play/progress'

export interface QuizText { q: string; options: readonly string[]; answer: number; right: string; wrong: string }

/** One question, instant feedback, as many tries as you like. `pathStep` ticks that step of the path once the answer is right. */
export function Quiz({ quiz, pathStep }: { quiz: QuizText; pathStep?: string }) {
  const [choice, setChoice] = useState<number | null>(null)
  const ok = choice === quiz.answer
  return (
    <div role="group" aria-labelledby="quiz-q" className="r2-card">
      <p id="quiz-q" className="font-semibold text-slate-100">{quiz.q}</p>
      {quiz.options.map((o, n) => (
        <button key={o} type="button" aria-pressed={choice === n} onClick={() => { setChoice(n); if (pathStep && n === quiz.answer) markPathDone(pathStep) }}
          className={`r2-option ${choice === n ? (ok ? 'r2-option--right' : 'r2-option--wrong') : ''}`}>
          {o}
        </button>
      ))}
      <p role="status" className="mb-0 min-h-[1.5rem]">{choice === null ? '' : ok ? <><Icon name="check" size="1.4em" live /> {quiz.right}</> : quiz.wrong}</p>
    </div>
  )
}
