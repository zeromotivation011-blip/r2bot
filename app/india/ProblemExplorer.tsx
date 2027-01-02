'use client'
import { useState } from 'react'
import { PROBLEMS } from '@/lib/india'

export default function ProblemExplorer() {
  const [i, setI] = useState(0)
  const p = PROBLEMS[i]
  const box = { padding: 14, borderRadius: 12, background: 'rgba(18, 23, 30, 0.024)', border: '1px solid rgba(18, 23, 30, 0.108)' } as const
  const lab = { color: 'var(--amber)', fontSize: 12, fontWeight: 800, letterSpacing: 1 } as const
  return (
    <div>
      <div role="tablist" aria-label="Pick a problem" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {PROBLEMS.map((x, n) => <button key={x.id} role="tab" aria-selected={n === i} onClick={() => setI(n)}
          style={{ padding: '8px 14px', borderRadius: 999, cursor: 'pointer', fontSize: 14, fontWeight: 600, border: '1px solid rgba(18, 23, 30, 0.18)', background: n === i ? '#161C24' : 'transparent', color: n === i ? '#fff' : 'var(--text-2)' }}>{x.label}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 12 }}>
        <div style={box}><div style={lab}>THE ROBOT</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.55 }}>{p.robot}</p></div>
        <div style={box}><div style={lab}>SENSORS IT NEEDS</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.55 }}>{p.sensors}</p></div>
        <div style={box}><div style={lab}>WHAT IS HARD</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.55 }}>{p.hard}</p></div>
        <div style={box}><div style={lab}>WHY IT MATTERS IN INDIA</div><p style={{ color: '#12171E', margin: '6px 0 0', lineHeight: 1.55 }}>{p.india}</p></div>
      </div>
      <p style={{ color: 'var(--text-2)', fontSize: 13, margin: '12px 0 0' }}>These are design ideas to think with, not products. Pick one and sketch your own version.</p>
    </div>
  )
}
