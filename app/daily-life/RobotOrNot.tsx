'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconTile } from '@/components/icons/Icon'
import { DAY_ICON } from '@/lib/topic-icons'
import { DAY_THINGS, VERDICT_LABEL, type DayThing } from '@/lib/daily-life-data'

function Thing({ t, guess, onGuess }: { t: DayThing; guess?: boolean; onGuess: (isRobot: boolean) => void }) {
  const done = guess !== undefined
  const right = guess === (t.verdict === 'robot')
  return (
    <li className="r2-card">
      <div className="flex items-center gap-4">
        <IconTile name={DAY_ICON[t.id] ?? 'robot'} />
        <div>
          <p className="r2-meta m-0">{t.time}</p>
          <h3 className="r2-h3">{t.name}</h3>
        </div>
      </div>
      {!done && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Is this a robot? ${t.name}`}>
          <button type="button" className="r2-pick" onClick={() => onGuess(true)}>Robot</button>
          <button type="button" className="r2-pick" onClick={() => onGuess(false)}>Not a robot</button>
        </div>
      )}
      <div aria-live="polite">
        {done && <p className="r2-body mb-0 mt-3" style={{ color: 'var(--text-1)' }}><strong>{right ? 'Correct. ' : 'Look again. '}{VERDICT_LABEL[t.verdict]}.</strong></p>}
      </div>
      {/* In the page for everyone, including search engines. It opens after a guess, or on a tap. */}
      <details className="r2-more mt-3" open={done}>
        <summary>{done ? 'Why' : 'Show me the answer'}</summary>
        <dl className="r2-sta">
          <div><dt>Senses</dt><dd>{t.senses}</dd></div>
          <div><dt>Decides</dt><dd>{t.decides}</dd></div>
          <div><dt>Acts</dt><dd>{t.acts}</dd></div>
        </dl>
        <p className="r2-body mb-0">{!done && <strong>{VERDICT_LABEL[t.verdict]}. </strong>}{t.why}</p>
        {t.link && <p className="mb-0 mt-2"><Link href={t.link.href} className="r2-link">{t.link.label} →</Link></p>}
      </details>
    </li>
  )
}

export default function RobotOrNot() {
  const [guesses, setGuesses] = useState<Record<string, boolean>>({})
  const answered = DAY_THINGS.filter((t) => t.id in guesses)
  const correct = answered.filter((t) => guesses[t.id] === (t.verdict === 'robot')).length
  return (
    <>
      <p className="r2-body" aria-live="polite">
        {answered.length === 0
          ? `${DAY_THINGS.length} things from one day. Take a guess on each.`
          : `You got ${correct} right out of ${answered.length}.${answered.length === DAY_THINGS.length ? ' You have seen the whole day.' : ''}`}
      </p>
      <ul className="m-0 mt-4 grid list-none items-start gap-3 p-0 md:grid-cols-2">
        {DAY_THINGS.map((t) => (
          <Thing key={t.id} t={t} guess={guesses[t.id]} onGuess={(g) => setGuesses((p) => ({ ...p, [t.id]: g }))} />
        ))}
      </ul>
    </>
  )
}
