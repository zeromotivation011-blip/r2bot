// Small moving drawings for the front page and Explore. Plain SVG with CSS
// animation (globals.css, .r2-art): no library, nothing to download, and they
// hold still for anyone who has asked their device for less motion.

export type ArtName = 'learn' | 'simulators' | 'topics' | 'robots' | 'news' | 'kids' | 'life' | 'india' | 'projects' | 'ai'

const ink = '#0A1120'
const line = '#9FB2CC'
const cyan = '#29C7E0'
const orange = '#FC6818'
const pale = '#DCE6F2'

const ART: Record<ArtName, React.ReactNode> = {
  // steps up to a flag
  learn: (
    <>
      <path d="M20 96h36V76h36V56h36V36h30" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="r2-art__wave" d="M158 36V10l20 7-20 8" fill={orange} stroke={orange} strokeWidth="3" strokeLinejoin="round" />
      <g className="r2-art__climb"><rect x="24" y="70" width="24" height="20" rx="6" fill={cyan} /><circle cx="32" cy="79" r="2.6" fill={ink} /><circle cx="41" cy="79" r="2.6" fill={ink} /></g>
    </>
  ),
  // a robot following a loop
  simulators: (
    <>
      <path d="M40 60c0-46 50-34 60 0s60 46 60 0-50-46-60 0-60 46-60 0" fill="none" stroke={line} strokeWidth="6" />
      <g className="r2-art__loop"><rect x="-13" y="-9" width="26" height="18" rx="5" fill={orange} /><rect x="13" y="-10" width="3" height="20" fill={pale} /></g>
    </>
  ),
  // one idea linked to others
  topics: (
    <>
      <path d="M100 60 46 28M100 60l56-34M100 60l-50 36M100 60l58 34" stroke={line} strokeWidth="3" />
      {[[46, 28], [156, 26], [50, 96], [158, 94]].map(([x, y], i) => <circle key={i} className="r2-art__pulse" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r="11" fill={cyan} />)}
      <circle cx="100" cy="60" r="18" fill={orange} />
    </>
  ),
  // an arm picking something up
  robots: (
    <>
      <path d="M20 104h160" stroke={line} strokeWidth="4" strokeLinecap="round" />
      <path d="M52 104V84h28v20" fill={pale} />
      <g className="r2-art__arm">
        <path d="M66 84V44l54-16" fill="none" stroke={orange} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="66" cy="44" r="8" fill={pale} /><path d="M120 28v16m-9 0h18m-18 0v10m18-10v10" stroke={pale} strokeWidth="4" strokeLinecap="round" />
      </g>
      <rect x="132" y="84" width="24" height="20" rx="3" fill={cyan} />
    </>
  ),
  news: (
    <>
      <path d="M100 104V58" stroke={line} strokeWidth="6" strokeLinecap="round" /><path d="M78 104h44" stroke={line} strokeWidth="6" strokeLinecap="round" />
      <circle cx="100" cy="50" r="9" fill={orange} />
      {[20, 34].map((r, i) => <path key={r} className="r2-art__pulse" style={{ animationDelay: `${i * 0.5}s` }} d={`M${100 - r} ${50 - r * 0.8}a${r * 1.3} ${r * 1.3} 0 0 0 0 ${r * 1.6}M${100 + r} ${50 - r * 0.8}a${r * 1.3} ${r * 1.3} 0 0 1 0 ${r * 1.6}`} fill="none" stroke={cyan} strokeWidth="5" strokeLinecap="round" />)}
    </>
  ),
  kids: (
    <g className="r2-art__bob">
      <path d="M100 24V12" stroke={line} strokeWidth="4" /><circle cx="100" cy="10" r="5" fill={orange} />
      <rect x="66" y="24" width="68" height="50" rx="16" fill={cyan} /><rect x="76" y="34" width="48" height="28" rx="10" fill={ink} />
      <g className="r2-art__blink"><circle cx="90" cy="47" r="4.5" fill="#fff" /><circle cx="110" cy="47" r="4.5" fill="#fff" /></g>
      <path d="M93 55q7 5 14 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="78" y="78" width="44" height="26" rx="9" fill={orange} /><path d="M78 86 60 78M122 86l18-10" stroke={cyan} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  // a round vacuum crossing a floor
  life: (
    <>
      <path d="M20 98h160" stroke={line} strokeWidth="4" strokeLinecap="round" /><path d="M128 98V52h40v46M128 66h40" fill="none" stroke={line} strokeWidth="4" strokeLinejoin="round" />
      <g className="r2-art__slide"><path d="M26 96a24 14 0 0 1 48 0z" fill={cyan} /><circle cx="50" cy="86" r="3.5" fill={orange} /></g>
    </>
  ),
  // a lander and a small rover
  india: (
    <>
      <path d="M14 98q40-10 86-4t86-2" stroke={line} strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="160" cy="26" r="11" fill={pale} />
      <path d="M44 72h34l8 22M44 72l-8 22M50 72V54h22v18" fill="none" stroke={pale} strokeWidth="4" strokeLinejoin="round" />
      <g className="r2-art__slide"><rect x="92" y="74" width="30" height="11" rx="3" fill={orange} /><path d="M96 74V62h16" stroke={orange} strokeWidth="3" fill="none" /><circle cx="97" cy="90" r="5" fill={cyan} /><circle cx="107" cy="90" r="5" fill={cyan} /><circle cx="117" cy="90" r="5" fill={cyan} /></g>
    </>
  ),
  projects: (
    <>
      <rect x="40" y="40" width="74" height="48" rx="6" fill={cyan} /><rect x="62" y="54" width="28" height="20" rx="3" fill={ink} />
      <path d="M48 40v-8m12 8v-8m12 8v-8m12 8v-8m12 8v-8M48 88v8m12-8v8m12-8v8m12-8v8m12-8v8" stroke={line} strokeWidth="4" />
      <path d="M114 64h22" stroke={orange} strokeWidth="4" />
      <g className="r2-art__spin"><circle cx="156" cy="64" r="17" fill="none" stroke={orange} strokeWidth="9" strokeDasharray="9 4.35" /><circle cx="156" cy="64" r="12" fill={orange} /></g>
      <circle cx="156" cy="64" r="4" fill={ink} />
    </>
  ),
  ai: (
    <>
      {[30, 60, 90].flatMap((a) => [42, 78].map((b) => <path key={`${a}-${b}`} d={`M50 ${a}L100 ${b}L150 60`} stroke={line} strokeWidth="2" fill="none" />))}
      {[30, 60, 90].map((y) => <circle key={y} cx="50" cy={y} r="9" fill={pale} />)}
      {[42, 78].map((y, i) => <circle key={y} className="r2-art__pulse" style={{ animationDelay: `${i * 0.6}s` }} cx="100" cy={y} r="10" fill={cyan} />)}
      <circle cx="150" cy="60" r="12" fill={orange} />
    </>
  ),
}

export function Art({ name }: { name: ArtName }) {
  return <svg className="r2-art" viewBox="0 0 200 120" aria-hidden focusable="false">{ART[name]}</svg>
}
