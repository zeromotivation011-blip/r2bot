import type { Ref } from 'react'
import type { Colour, Robot } from '@/lib/robot-builder'

const BODY: Record<Colour, [main: string, shade: string]> = { white: ['#DCE6F2', '#AFBDD0'], blue: ['#29C7E0', '#1590A8'], orange: ['#FC6818', '#C24708'], yellow: ['#F0C028', '#BD9110'] }
const K = '#0A1120', L = '#7F93AF', P = '#DCE6F2', C = '#29C7E0', O = '#FC6818'

/** The visitor's robot. All colours are written out, so the drawing can be saved as a picture. */
export function RobotDrawing({ robot, label, ref }: { robot: Robot; label: string; ref?: Ref<SVGSVGElement> }) {
  const [main, shade] = BODY[robot.colour]
  const { move, sense, tool, battery } = robot
  const bars = battery === 'small' ? 1 : battery === 'medium' ? 2 : 3
  const accent = robot.colour === 'orange' ? C : O
  return (
    <svg ref={ref} viewBox="0 0 340 340" role="img" aria-label={label} className="mx-auto block w-full max-w-sm" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="170" cy="322" rx={move === 'props' ? 62 : 108} ry="9" fill="#1B2A44" />
      <g className={`r2-b r2-b--${move}`}>
        {move === 'wheels' && <g><rect x="92" y="262" width="156" height="14" rx="6" fill={L} />{[116, 224].map((x) => <g key={x}><circle cx={x} cy="292" r="27" fill={accent} /><circle cx={x} cy="292" r="11" fill={K} /><path className="r2-b__spin" d={`M${x} 269v9m0 28v9m-23-23h9m28 0h9`} stroke={K} strokeWidth="5" strokeLinecap="round" /></g>)}</g>}
        {move === 'tracks' && <g><rect x="78" y="262" width="184" height="56" rx="28" fill={K} stroke={L} strokeWidth="9" strokeDasharray="14 6" />{[108, 149, 191, 232].map((x) => <circle key={x} cx={x} cy="290" r="13" fill={accent} />)}</g>}
        {move === 'legs' && <g fill="none" strokeLinecap="round" strokeLinejoin="round">{[[120, -1], [220, 1]].map(([x, s]) => <g key={x}><path d={`M${x} 258L${x + s * 22} 286L${x + s * 8} 314`} stroke={L} strokeWidth="15" /><circle cx={x + s * 22} cy="286" r="9" fill={accent} /><path d={`M${x + s * 8 - 15} 317h30`} stroke={accent} strokeWidth="11" /></g>)}</g>}
        {move === 'props' && <g><path d="M104 190 44 158m192 32 60-32" stroke={L} strokeWidth="12" strokeLinecap="round" /><path d="M44 158v-20m252 20v-20" stroke={L} strokeWidth="9" strokeLinecap="round" />{[44, 296].map((x) => <g key={x}><ellipse className="r2-b__prop" cx={x} cy="134" rx="40" ry="7" fill={C} opacity="0.85" /><circle cx={x} cy="134" r="8" fill={accent} /></g>)}<path d="M128 262v22m84-22v22M112 288h32m52 0h32" stroke={L} strokeWidth="9" strokeLinecap="round" /></g>}

        {/* body, with the battery on show */}
        <rect x="156" y="140" width="28" height="18" fill={L} />
        <rect x="92" y="154" width="156" height="112" rx="26" fill={main} />
        <path d="M92 236h156v4a26 26 0 0 1-26 26H118a26 26 0 0 1-26-26Z" fill={shade} />
        <rect x="128" y="176" width="84" height="44" rx="9" fill={K} /><rect x="212" y="189" width="8" height="18" rx="3" fill={K} />
        {Array.from({ length: bars }, (_, i) => <rect key={i} x={135 + i * 24} y="183" width="20" height="30" rx="4" fill="#22C55E" />)}

        {/* what it holds */}
        {move !== 'props' && tool !== 'gripper' && <path d="M92 186H70l-8 30" fill="none" stroke={L} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />}
        {tool === 'gripper' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={move === 'props' ? 'M170 262v26' : 'M248 190h28l10-34'} stroke={accent} strokeWidth="14" /><path d={move === 'props' ? 'M170 288l-16 12 4 14m12-26 16 12-4 14' : 'M286 156l-17-13 5-18m12 31 18-9-1-19'} stroke={P} strokeWidth="9" /></g>}
        {tool === 'brush' && <g><path d={move === 'props' ? 'M170 262v20' : 'M248 196h34v84'} fill="none" stroke={accent} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /><g transform={move === 'props' ? 'translate(-112 2)' : ''}><rect x="256" y="278" width="52" height="14" rx="5" fill={P} /><path className="r2-b__brush" d="M262 294v20m10-20v20m10-20v20m10-20v20m10-20v20" stroke="#F0C028" strokeWidth="5" strokeLinecap="round" /></g></g>}

        {/* head and sense */}
        <rect x="104" y="58" width="132" height="86" rx="28" fill={main} />
        <rect x="120" y="76" width="100" height="50" rx="20" fill={K} />
        {sense === 'camera' && <g><circle cx="170" cy="101" r="22" fill={P} /><circle cx="170" cy="101" r="15" fill={C} /><circle cx="170" cy="101" r="7" fill={K} /><circle cx="175" cy="95" r="4" fill="#fff" /><path d="M170 58V40" stroke={L} strokeWidth="6" /><circle cx="170" cy="34" r="8" fill={accent} /></g>}
        {sense === 'echo' && <g>{[146, 194].map((x) => <g key={x}><circle cx={x} cy="101" r="18" fill={L} /><circle cx={x} cy="101" r="11" fill={K} /><circle cx={x} cy="101" r="4" fill={C} /></g>)}<path className="r2-b__wave" d="M140 46a42 42 0 0 1 60 0M124 30a64 64 0 0 1 92 0" fill="none" stroke={C} strokeWidth="6" strokeLinecap="round" /></g>}
        {sense === 'bump' && <g><circle cx="146" cy="98" r="8" fill={C} /><circle cx="194" cy="98" r="8" fill={C} /><path d="M158 113q12 8 24 0" fill="none" stroke={C} strokeWidth="5" strokeLinecap="round" /><rect x="80" y="246" width="180" height="15" rx="7.500" fill={accent} stroke={K} strokeWidth="3" /></g>}
      </g>
    </svg>
  )
}
