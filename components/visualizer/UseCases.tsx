import type { SimulatorUse } from '@/lib/simulator-uses'

const LABELS = {
  en: { heading: 'With it and without it', withIt: 'With it, a robot can', withoutIt: 'Without it' },
  hi: { heading: 'इसके साथ और इसके बिना', withIt: 'इससे क्या होता है', withoutIt: 'इसके बिना क्या बिगड़ता है' },
}

export function UseCases({ use, lang }: { use: SimulatorUse; lang: 'en' | 'hi' }) {
  const l = LABELS[lang]
  return (
    <section style={{ marginTop: 46 }}>
      <h2 className="display" style={{ fontSize: 24, color: '#E8ECF1', margin: '0 0 14px' }}>{l.heading}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
        {([['withIt', '#22C55E'], ['withoutIt', '#F97316']] as const).map(([key, color]) => (
          <div key={key} style={{ padding: 18, borderRadius: 14, border: `1px solid ${color}55`, background: `${color}10` }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 16, color }}>{l[key]}</h3>
            <p style={{ margin: 0, color: '#C8D0DC', fontSize: 15, lineHeight: 1.8 }}>{use[key]}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
