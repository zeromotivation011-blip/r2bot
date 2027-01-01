'use client'

import { useState } from 'react'

export interface QuizText { q: string; options: readonly string[]; answer: number; right: string; wrong: string }

/** One question, instant feedback, as many tries as you like. */
export function Quiz({ quiz }: { quiz: QuizText }) {
  const [choice, setChoice] = useState<number | null>(null)
  const ok = choice === quiz.answer
  return (
    <div role="group" aria-labelledby="quiz-q" className="r2-card">
      <p id="quiz-q" className="font-semibold text-slate-100">{quiz.q}</p>
      {quiz.options.map((o, n) => (
        <button key={o} type="button" aria-pressed={choice === n} onClick={() => setChoice(n)}
          className={`r2-option ${choice === n ? (ok ? 'r2-option--right' : 'r2-option--wrong') : ''}`}>
          {o}
        </button>
      ))}
      <p role="status" className="mb-0 min-h-[1.5rem]">{choice === null ? '' : ok ? quiz.right : quiz.wrong}</p>
    </div>
  )
}
