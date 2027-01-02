// Flat drawings for the animated explainers, 640 x 360. All movement is SVG
// animation on the drawing's own clock, so the player can pause it and jump in it.
// Every scene is finished after five seconds, and its last picture makes sense alone.
import type { ReactNode } from 'react'
import type { StoryId } from '@/lib/motion-stories'

const C = '#29C7E0', O = '#FC6818', P = '#DCE6F2', L = '#7F93AF', K = '#0A1120', Y = '#F0C028', G = '#22C55E', R = '#EF4444', N = '#22314D'

/** Appears at a moment. */
const At = ({ t, children }: { t: number; children: ReactNode }) => <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin={`${t}s`} dur="0.35s" fill="freeze" />{children}</g>
const Floor = ({ y = 290 }: { y?: number }) => <path d={`M40 ${y}h560`} stroke={N} strokeWidth="6" strokeLinecap="round" />
const Arrow = ({ d, head, color }: { d: string; head: string; color: string }) => <g fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /><path d={head} /></g>
/** Robot vacuum from the side, standing on y = 0. */
const Vac = () => <g><path d="M-52-10a52 34 0 0 1 104 0Z" fill={P} /><path d="M-52-12h104v6a6 6 0 0 1-6 6h-92a6 6 0 0 1-6-6Z" fill={C} /><circle cx="0" cy="-36" r="9" fill={O} /></g>
/** Robot from above, facing right. */
const Top = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><rect x="-14" y="-25" width="22" height="9" rx="4" fill={L} /><rect x="-14" y="16" width="22" height="9" rx="4" fill={L} /><circle r="20" fill={C} /><circle cx="8" cy="-7" r="4.500" fill={K} /><circle cx="8" cy="7" r="4.500" fill={K} /></g>
const Flag = ({ x, y }: { x: number; y: number }) => <g><path d={`M${x} ${y + 20}v-42`} stroke={P} strokeWidth="5" strokeLinecap="round" /><path d={`M${x + 2} ${y - 22}l26 10-26 11Z`} fill={O} /></g>
const Waves = ({ x, y, dir = 1, color = C, delay = 0 }: { x: number; y: number; dir?: 1 | -1; color?: string; delay?: number }) => <g fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} opacity="0" d={`M${x} ${y - 14 - i * 9}a${20 + i * 12} ${20 + i * 12} 0 0 ${dir === 1 ? 1 : 0} 0 ${28 + i * 18}`} transform={`translate(${dir * i * 15} 0)`}><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" begin={`${delay + i * 0.2}s`} repeatCount="3" /></path>)}</g>
const Drone = ({ fast = false }: { fast?: boolean }) => <g><path d="M-70-14H70" stroke={L} strokeWidth="9" strokeLinecap="round" /><path d="M-64-14v-16m128 16v-16M-26 22l-10 22m62-22 10 22" stroke={L} strokeWidth="7" strokeLinecap="round" /><rect x="-32" y="-28" width="64" height="48" rx="16" fill={O} /><circle r="9" cy="-4" fill={K} /><circle r="4" cy="-4" fill={C} />{[-64, 64].map((x) => <ellipse key={x} cx={x} cy="-32" rx="38" ry="6" fill={C}><animate attributeName="rx" values="38;9;38" dur={fast ? '0.16s' : '0.32s'} repeatCount="indefinite" /></ellipse>)}</g>
const Sensor = () => <g><rect x="60" y="150" width="86" height="92" rx="14" fill={P} /><circle cx="103" cy="177" r="18" fill={L} /><circle cx="103" cy="177" r="9" fill={K} /><circle cx="103" cy="215" r="18" fill={L} /><circle cx="103" cy="215" r="9" fill={K} /><Floor y={262} /></g>
const Wall = () => <g><rect x="540" y="90" width="36" height="170" rx="6" fill={O} /><path d="M540 132h36m-36 42h36m-36 42h36M558 90v42m0 42v42" stroke="#B94A0E" strokeWidth="4" /></g>

// Map scenes: squares of 52, 9 across and 5 down.
const S = 52, X0 = 86, Y0 = 50
const at = (c: number, r: number): [number, number] => [X0 + c * S + S / 2, Y0 + r * S + S / 2]
const BLOCK: [number, number][] = [[3, 1], [3, 2], [3, 3], [6, 0], [6, 1], [6, 2]]
const Cells = ({ children }: { children?: ReactNode }) => <g>{Array.from({ length: 45 }, (_, i) => <rect key={i} x={X0 + (i % 9) * S + 2} y={Y0 + Math.floor(i / 9) * S + 2} width={S - 4} height={S - 4} rx="7" fill="#16233C" />)}{children}</g>
const Blocks = () => <g>{BLOCK.map(([c, r]) => <rect key={`${c}${r}`} x={X0 + c * S + 2} y={Y0 + r * S + 2} width={S - 4} height={S - 4} rx="7" fill={L} />)}</g>
const START: [number, number] = [0, 2], END: [number, number] = [8, 2]
const PATH: [number, number][] = [[0, 2], [1, 2], [2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [5, 4], [5, 3], [6, 3], [7, 3], [8, 3], [8, 2]]
const line = (p: [number, number][]) => p.map(([c, r], i) => `${i ? 'L' : 'M'}${at(c, r).join(' ')}`).join('')
/** Squares in the order the search reaches them: steps taken plus steps still to go. */
const SPREAD = (() => {
  const wall = new Set(BLOCK.map((b) => b.join())), cost = new Map<string, number>([[START.join(), 0]]), todo: [number, number][] = [START], out: [number, number][] = []
  const f = ([c, r]: [number, number]) => (cost.get(`${c},${r}`) ?? 0) + Math.abs(c - END[0]) + Math.abs(r - END[1])
  while (todo.length) {
    todo.sort((a, b) => f(a) - f(b))
    const n = todo.shift() as [number, number]
    if (n.join() === END.join()) break
    out.push(n)
    for (const [dc, dr] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const c = n[0] + dc, r = n[1] + dr, k = `${c},${r}`
      if (c < 0 || r < 0 || c > 8 || r > 4 || wall.has(k) || cost.has(k)) continue
      cost.set(k, (cost.get(n.join()) ?? 0) + 1); todo.push([c, r])
    }
  }
  return out.slice(1)
})()

// Program scenes.
const STEP = { f: 'M-9 7 0-7 9 7', r: 'M-9 8v-6a6 6 0 0 1 6-6H8m-6-7 7 7-7 7' }
const Steps = ({ list, bad, fixed, live }: { list: ('f' | 'r')[]; bad?: number; fixed?: number; live?: boolean }) => <g>{list.map((s, i) => <g key={i} transform={`translate(112 ${78 + i * 54})`}><rect x="-62" y="-22" width="124" height="44" rx="12" fill={i === bad ? '#4A1D24' : i === fixed ? '#12382A' : '#16233C'} stroke={i === bad ? R : i === fixed ? G : N} strokeWidth="3" />{live && <rect x="-62" y="-22" width="124" height="44" rx="12" fill="none" stroke={C} strokeWidth="5" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" begin={`${0.4 + i * 1}s`} dur="1s" /></rect>}<text x="-44" y="8" fill={L} fontSize="22" fontWeight="700" fontFamily="system-ui, sans-serif">{i + 1}</text><path d={STEP[s]} transform="translate(18 0) scale(1.3)" fill="none" stroke={P} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>)}</g>
const Room = () => <g><rect x="220" y="46" width="372" height="270" rx="16" fill="#16233C" /><rect x="220" y="46" width="372" height="270" rx="16" fill="none" stroke={L} strokeWidth="8" /></g>

// Chrome does not move a path animation that begins at exactly 0 s in a drawing
// added by script, so these begin a moment later and stay hidden until then.
const dot = (path: string, dur: string) => <circle r="11" fill={Y} opacity="0"><set attributeName="opacity" to="1" begin="0.05s" fill="freeze" /><animateMotion path={path} begin="0.05s" dur={dur} repeatCount="indefinite" /></circle>

export const SCENES: Record<StoryId, [() => ReactNode, () => ReactNode, () => ReactNode, () => ReactNode]> = {
  'what-makes-a-robot': [
    () => <g><Floor /><rect x="470" y="90" width="26" height="198" rx="6" fill={O} /><rect x="400" y="74" width="170" height="24" rx="8" fill="#B94A0E" /><g><animateTransform attributeName="transform" type="translate" values="130 288;270 288" dur="2.5s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.3 0 0.3 1" /><Vac /></g><Waves x={340} y={262} delay={1.6} /></g>,
    () => <g><rect x="240" y="100" width="160" height="160" rx="26" fill={C} /><path d="M276 84v16m44-16v16m44-16v16M276 260v16m44-16v16m44-16v16M224 136h16m-16 44h16m-16 44h16M400 136h16m-16 44h16m-16 44h16" stroke={L} strokeWidth="11" strokeLinecap="round" /><rect x="280" y="140" width="80" height="80" rx="14" fill={K} /><circle cx="320" cy="180" r="15" fill={Y}><animate attributeName="r" values="10;20;10" dur="1.1s" repeatCount="5" /></circle><At t={1.2}><Arrow d="M80 250V120" head="M58 144l22-26 22 26" color={L} /><path d="M58 64l44 40m0-40-44 40" stroke={R} strokeWidth="11" strokeLinecap="round" /></At><At t={2.6}><Arrow d="M520 250v-50a40 40 0 0 1 40-40h20" head="M560 138l24 22-24 22" color={P} /><path d="M506 84l20 20 38-42" fill="none" stroke={G} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></At></g>,
    () => <g><rect x="40" y="40" width="560" height="280" rx="18" fill="#16233C" /><circle cx="330" cy="180" r="24" fill={O} /><path d="M90 180h110c50 0 60-84 130-84s80 84 130 84h90" fill="none" stroke={N} strokeWidth="8" strokeDasharray="2 18" strokeLinecap="round" /><g opacity="0"><set attributeName="opacity" to="1" begin="0.05s" fill="freeze" /><animateMotion path="M90 180h110c50 0 60-84 130-84s80 84 130 84h90" begin="0.05s" dur="4.6s" rotate="auto" fill="freeze" /><Top s={1.3} /></g></g>,
    () => <g><circle cx="320" cy="180" r="112" fill="none" stroke={N} strokeWidth="10" />{[['eye', 320, 68], ['brain', 417, 236], ['act', 223, 236]].map(([k, x, y]) => <circle key={k} cx={x} cy={y} r="48" fill="#16233C" stroke={C} strokeWidth="5" />)}<path d="M292 68q28-28 56 0-28 28-56 0Z" fill={P} /><circle cx="320" cy="68" r="9" fill={K} /><rect x="398" y="217" width="38" height="38" rx="8" fill={C} /><rect x="409" y="228" width="16" height="16" rx="4" fill={K} /><g transform="translate(223 246) scale(0.55)"><Vac /></g>{dot('M320 68a112 112 0 0 1 0 224a112 112 0 0 1 0-224', '2.4s')}</g>,
  ],
  'how-a-drone-hovers': [
    () => <g><Floor y={324} /><g><animateTransform attributeName="transform" type="translate" values="320 90;320 90;320 250" keyTimes="0;0.25;1" dur="3.4s" fill="freeze" /><Drone /></g><At t={0.6}><Arrow d="M490 110v130" head="M466 214l24 28 24-28" color={R} /></At></g>,
    () => <g><Floor y={324} /><g transform="translate(320 160)"><Drone fast /></g><g stroke={C} strokeWidth="6" strokeLinecap="round">{[236, 256, 276, 364, 384, 404].map((x, i) => <path key={x} d={`M${x} 150v34`} opacity="0"><animate attributeName="opacity" values="0;0.9;0" dur="0.9s" begin={`${(i % 3) * 0.2}s`} repeatCount="indefinite" /><animateTransform attributeName="transform" type="translate" values="0 0;0 90" dur="0.9s" begin={`${(i % 3) * 0.2}s`} repeatCount="indefinite" /></path>)}</g><At t={1}><Arrow d="M500 200v76" head="M482 256l18 22 18-22" color={R} /></At><At t={2}><Arrow d="M500 156V80" head="M482 100l18-22 18 22" color={G} /></At></g>,
    () => <g><Floor y={324} /><path d="M60 170h520" stroke={Y} strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" /><g><animateTransform attributeName="transform" type="translate" values="320 262;320 262;320 92;320 92;320 170" keyTimes="0;0.12;0.5;0.62;1" dur="5s" fill="freeze" calcMode="spline" keySplines="0 0 1 1;0.3 0 0.4 1;0 0 1 1;0.3 0 0.4 1" /><Drone fast /></g></g>,
    () => <g><Floor y={324} /><path d="M60 170h520" stroke={Y} strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" /><g><animateTransform attributeName="transform" type="translate" values="320 176;320 165;320 173;320 167;320 172;320 170" dur="2.4s" repeatCount="2" fill="freeze" /><Drone fast /></g><At t={2.6}><circle cx="526" cy="90" r="36" fill={G} /><path d="M509 90l12 13 22-25" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></At></g>,
  ],
  'how-a-robot-measures-distance': [
    () => <g><Sensor /><Wall /><Waves x={176} y={177} delay={0.5} /></g>,
    () => <g><Sensor /><Wall /><circle cy="177" cx="160" r="12" fill={C}><animate attributeName="cx" values="160;524" dur="1.9s" begin="0.3s" fill="freeze" /><animate attributeName="opacity" from="1" to="0" begin="2.2s" dur="0.1s" fill="freeze" /></circle><circle cy="215" cx="524" r="12" fill={Y} opacity="0"><animate attributeName="opacity" from="0" to="1" begin="2.2s" dur="0.1s" fill="freeze" /><animate attributeName="cx" values="524;160" dur="1.9s" begin="2.3s" fill="freeze" /></circle></g>,
    () => <g><Sensor /><Wall /><g transform="translate(338 92)"><circle r="56" fill={P} /><circle r="44" fill={K} /><path d="M0 0V-32" stroke={O} strokeWidth="7" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" fill="freeze" /></path><circle r="6" fill={O} /></g><circle cy="196" r="12" fill={C}><animate attributeName="cx" values="160;524;160" dur="4s" fill="freeze" /></circle></g>,
    () => <g><Sensor /><Wall /><path d="M160 196h364" stroke={C} strokeWidth="16" strokeLinecap="round" /><path d="M160 226h364" stroke={Y} strokeWidth="16" strokeLinecap="round"><animate attributeName="opacity" from="1" to="0.15" begin="1.6s" dur="0.8s" fill="freeze" /></path><At t={2.6}><path d="M160 130v28m364-28v28M160 144h364" stroke={P} strokeWidth="5" strokeLinecap="round" /><rect x="282" y="100" width="120" height="58" rx="14" fill={G} /><text x="342" y="140" textAnchor="middle" fontSize="32" fontWeight="800" fill={K} fontFamily="system-ui, sans-serif">1 m</text></At></g>,
  ],
  'how-a-robot-finds-its-way': [
    () => <g><Cells /><At t={0.5}><g transform={`translate(${at(...START).join(' ')})`}><Top s={0.95} /></g></At><At t={1.5}><Flag x={at(...END)[0] - 8} y={at(...END)[1]} /></At></g>,
    () => <g><Cells>{BLOCK.map(([c, r], i) => <At key={`${c}${r}`} t={0.4 + i * 0.4}><rect x={X0 + c * S + 2} y={Y0 + r * S + 2} width={S - 4} height={S - 4} rx="7" fill={L} /></At>)}</Cells><g transform={`translate(${at(...START).join(' ')})`}><Top s={0.95} /></g><Flag x={at(...END)[0] - 8} y={at(...END)[1]} /></g>,
    () => <g><Cells><Blocks />{SPREAD.map(([c, r], i) => <At key={`${c}${r}`} t={0.3 + (i / SPREAD.length) * 4.3}><rect x={X0 + c * S + 2} y={Y0 + r * S + 2} width={S - 4} height={S - 4} rx="7" fill={C} opacity="0.4" /></At>)}</Cells><g transform={`translate(${at(...START).join(' ')})`}><Top s={0.95} /></g><Flag x={at(...END)[0] - 8} y={at(...END)[1]} /></g>,
    () => <g><Cells><Blocks /></Cells><path d={line(PATH)} pathLength="100" fill="none" stroke={Y} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" strokeDashoffset="100"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="1.5s" begin="0.2s" fill="freeze" /></path><Flag x={at(...END)[0] - 8} y={at(...END)[1]} /><g transform={`translate(${at(...START).join(' ')})`}><animate attributeName="opacity" from="1" to="0" begin="1.8s" dur="0.01s" fill="freeze" /><Top s={0.95} /></g><g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.8s" dur="0.01s" fill="freeze" /><animateMotion path={line(PATH)} begin="1.8s" dur="3.2s" rotate="auto" fill="freeze" /><Top s={0.95} /></g></g>,
  ],
  'how-to-program-a-robot': [
    () => <g><Room /><g transform="translate(290 260)"><Top s={1.2} /></g><Flag x={530} y={110} />{(['f', 'f', 'r', 'f'] as const).map((_, i) => <At key={i} t={0.4 + i * 0.8}><g><clipPath id={`st${i}`}><rect x="40" y={52 + i * 54} width="150" height="54" /></clipPath><g clipPath={`url(#st${i})`}><Steps list={['f', 'f', 'r', 'f']} /></g></g></At>)}</g>,
    () => <g><Steps list={['f', 'f', 'r', 'f']} live /><Room /><Flag x={530} y={110} /><g><animateTransform attributeName="transform" type="translate" values="290 260;290 185;290 110;290 110;400 110" keyTimes="0;0.25;0.5;0.75;1" begin="0.4s" dur="4s" fill="freeze" /><g transform="rotate(-90)"><animateTransform attributeName="transform" type="rotate" values="-90;-90;0" keyTimes="0;0.5;1" begin="0.4s" dur="3s" fill="freeze" calcMode="spline" keySplines="0 0 1 1;0.3 0 0.3 1" /><Top s={1.2} /></g></g></g>,
    () => <g><Steps list={['f', 'f', 'f', 'f']} bad={2} live /><Room /><Flag x={530} y={110} /><g><animateTransform attributeName="transform" type="translate" values="290 260;290 185;290 110;290 84;290 92" keyTimes="0;0.33;0.66;0.9;1" begin="0.4s" dur="3s" fill="freeze" /><g transform="rotate(-90)"><Top s={1.2} /></g></g><At t={3.1}><path d="M262 30l-10-16m38 12V6m28 24 10-16" stroke={R} strokeWidth="8" strokeLinecap="round" /></At></g>,
    () => <g><Steps list={['f', 'f', 'r', 'f', 'f']} fixed={2} live /><Room /><Flag x={530} y={110} /><g><animateTransform attributeName="transform" type="translate" values="290 260;290 185;290 110;290 110;400 110;500 110" keyTimes="0;0.2;0.4;0.6;0.8;1" begin="0.4s" dur="4.4s" fill="freeze" /><g transform="rotate(-90)"><animateTransform attributeName="transform" type="rotate" values="-90;-90;0" keyTimes="0;0.66;1" begin="0.4s" dur="2.6s" fill="freeze" /><Top s={1.2} /></g></g><At t={4.8}><circle cx="548" cy="268" r="26" fill={G} /><path d="M536 268l9 10 16-19" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></At></g>,
  ],
}
