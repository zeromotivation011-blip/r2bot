// More flat drawings for the animated explainers, 640 x 360. Same rules as
// scenes.tsx: finished after five seconds, and the last picture makes sense alone.
import type { ReactNode } from 'react'
import { Arrow, At, C, G, K, L, N, O, P, R, Top, Y } from './parts'

type Four = [() => ReactNode, () => ReactNode, () => ReactNode, () => ReactNode]
const PANEL = '#16233C', EASE = '0.3 0 0.3 1'
const r1 = (n: number) => Math.round(n * 10) / 10
/** Draws a line from its start to its end. */
const Draw = ({ d, color = C, t = 0.3, dur = 3.5, w = 7 }: { d: string; color?: string; t?: number; dur?: number; w?: number }) => <path d={d} pathLength="100" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100 200" strokeDashoffset="100" opacity="0"><set attributeName="opacity" to="1" begin={`${t}s`} fill="freeze" /><animate attributeName="stroke-dashoffset" from="100" to="0" begin={`${t}s`} dur={`${dur}s`} fill="freeze" /></path>
const Tick = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="28" fill={G} /><path d="M-13 1l9 10 18-20" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>

// A room seen from above, and what a laser in it measures.
const WALLS: [number, number, number, number][] = [[70, 40, 570, 40], [570, 40, 570, 320], [570, 320, 70, 320], [70, 320, 70, 40], [330, 130, 420, 130], [420, 130, 420, 220], [420, 220, 330, 220], [330, 220, 330, 130]]
function scan(x: number, y: number, n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a)
    let best = 1e9
    for (const [x1, y1, x2, y2] of WALLS) {
      const ex = x2 - x1, ey = y2 - y1, det = dx * ey - dy * ex
      if (Math.abs(det) < 1e-9) continue
      const t = ((x1 - x) * ey - (y1 - y) * ex) / det, u = ((x1 - x) * dy - (y1 - y) * dx) / det
      if (t > 0 && u >= 0 && u <= 1 && t < best) best = t
    }
    return [r1(x + dx * best), r1(y + dy * best)]
  })
}
const Dots = ({ p, color = C, from = 0.3, over = 2.5, r = 5 }: { p: [number, number][]; color?: string; from?: number; over?: number; r?: number }) => <g fill={color}>{p.map(([x, y], i) => over ? <circle key={i} cx={x} cy={y} r={r} opacity="0"><set attributeName="opacity" to="1" begin={`${r1(from + (i / p.length) * over)}s`} fill="freeze" /></circle> : <circle key={i} cx={x} cy={y} r={r} />)}</g>
const Room = ({ o = 1 }: { o?: number }) => <g opacity={o}><rect x="70" y="40" width="500" height="280" rx="4" fill={PANEL} stroke={L} strokeWidth="8" /><rect x="330" y="130" width="90" height="90" fill={L} /></g>
const A: [number, number] = [180, 180], B: [number, number] = [500, 270]
const SA = scan(...A, 64), SB = scan(...B, 64), FEW = scan(...A, 16)
const Bot = ({ p }: { p: [number, number] }) => <g transform={`translate(${p.join(' ')})`}><Top s={0.9} /></g>

// Curves for the control story.
const curve = (f: (t: number) => number) => Array.from({ length: 90 }, (_, i) => `${i ? 'L' : 'M'}${r1(90 + i * 5.2)} ${r1(290 - 115 * f(i / 9))}`).join('')
const SWING = curve((t) => 0.94 - 0.94 * Math.exp(-0.06 * t) * Math.cos(1.9 * t)), CALM = curve((t) => 0.86 * (1 - Math.exp(-1.15 * t) * (1 + 1.1 * t))), FULL = curve((t) => 1 - Math.exp(-1.15 * t) * (1 + 1.1 * t) * 0.86 - 0.14 * Math.exp(-0.55 * t))
const Axes = () => <g><rect x="60" y="40" width="520" height="280" rx="18" fill={PANEL} /><path d="M90 290h460" stroke={L} strokeWidth="5" strokeLinecap="round" /><path d="M90 175h460" stroke={Y} strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" /></g>

// Servo: a body with an arm. 0 degrees points right, up is negative.
const Arm = ({ children }: { children?: ReactNode }) => <g>{children}<path d="M0 0H130" stroke={P} strokeWidth="26" strokeLinecap="round" /><circle cx="130" cy="0" r="7" fill={K} /><circle r="25" fill={O} /><circle r="8" fill={K} /></g>
const Servo = ({ children, goal = true }: { children: ReactNode; goal?: boolean }) => <g transform="translate(300 250)"><rect x="-62" y="-36" width="124" height="96" rx="14" fill="#2A5FBF" />{goal && <g transform="rotate(-90)"><path d="M0 0H170" stroke={Y} strokeWidth="5" strokeDasharray="4 15" strokeLinecap="round" /><circle cx="186" r="10" fill={Y} /></g>}{children}</g>

// Gears with real teeth.
function gear(n: number, r: number) {
  const s: string[] = []
  for (let i = 0; i < n; i++) for (const [f, k] of [[-0.3, -7], [-0.17, 8], [0.17, 8], [0.3, -7]]) { const a = ((i + f) / n) * Math.PI * 2; s.push(`${s.length ? 'L' : 'M'}${r1((r + k) * Math.cos(a))} ${r1((r + k) * Math.sin(a))}`) }
  return s.join('') + 'Z'
}
const SMALL = gear(12, 44), BIG = gear(36, 132)
const Gear = ({ big, x, y, turn, secs = 4.6, color }: { big?: boolean; x: number; y: number; turn: number; secs?: number; color: string }) => <g transform={`translate(${x} ${y}) rotate(${big ? 5 : 0})`}><g><animateTransform attributeName="transform" type="rotate" from="0" to={turn} dur={`${secs}s`} fill="freeze" /><path d={big ? BIG : SMALL} fill={color} /><circle r={big ? 84 : 20} fill={K} opacity={big ? 0.35 : 1} />{big && <circle r="20" fill={K} />}<circle cy={big ? -62 : -31} r="6" fill={Y} /></g></g>
const Weight = ({ x, children }: { x: number; children?: ReactNode }) => <g>{children}<rect x={x - 34} y="0" width="68" height="56" rx="8" fill={L} /><path d={`M${x - 12} 0a12 12 0 0 1 24 0`} fill="none" stroke={L} strokeWidth="6" /></g>

// Lidar from the side.
const Lidar = () => <g><rect x="62" y="210" width="88" height="60" rx="10" fill={L} /><rect x="74" y="160" width="64" height="54" rx="12" fill={P} /><rect x="74" y="180" width="64" height="14" fill={K} /><circle cx="130" cy="187" r="5" fill={O} /></g>
const Ground = () => <path d="M40 274h560" stroke={N} strokeWidth="6" strokeLinecap="round" />

// A cup as brightness numbers, 16 by 10.
const CUP = ['................', '....########....', '....########....', '....#########...', '....########.#..', '....########.#..', '....#########...', '.....######.....', '.....######.....', '................']
const W = 32, GX = 64, GY = 20
const lit = (c: number, r: number) => CUP[r]?.[c] === '#'
const Pix = ({ o = 1 }: { o?: number }) => <g opacity={o}>{CUP.flatMap((row, r) => [...row].map((v, c) => <rect key={`${c}-${r}`} x={GX + c * W + 1} y={GY + r * W + 1} width={W - 2} height={W - 2} rx="3" fill={v === '#' ? '#E9B48C' : '#1B2A46'} />))}</g>
const EDGES = CUP.flatMap((row, r) => [...row].flatMap((_, c) => {
  const x = GX + c * W, y = GY + r * W, out: string[] = []
  if (lit(c, r) !== lit(c - 1, r)) out.push(`M${x} ${y}v${W}`)
  if (lit(c, r) !== lit(c, r - 1)) out.push(`M${x} ${y}h${W}`)
  return out
}))

// Two-link arm: the angles really put the hand on the ball.
const L1 = 150, L2 = 130, BALL: [number, number] = [190, -130]
function ik([x, y]: [number, number], up: 1 | -1): [number, number] {
  const c = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2), b = up * Math.acos(Math.max(-1, Math.min(1, c)))
  return [r1(((Math.atan2(y, x) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b))) * 180) / Math.PI), r1((b * 180) / Math.PI)]
}
const REST: [number, number] = [-130, 70], UP = ik(BALL, 1), DOWN = ik(BALL, -1)
const Link2 = ({ a, to, o = 1, t = 0.5, dur = 3 }: { a: [number, number]; to?: [number, number]; o?: number; t?: number; dur?: number }) => {
  const turn = (k: 0 | 1) => to && <animateTransform attributeName="transform" type="rotate" from={a[k]} to={to[k]} begin={`${t}s`} dur={`${dur}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines={EASE} />
  return <g opacity={o} transform="translate(230 290)"><g transform={`rotate(${a[0]})`}>{turn(0)}<path d={`M0 0H${L1}`} stroke={P} strokeWidth="26" strokeLinecap="round" /><g transform={`translate(${L1} 0)`}><g transform={`rotate(${a[1]})`}>{turn(1)}<path d={`M0 0H${L2 - 22}`} stroke={C} strokeWidth="20" strokeLinecap="round" /><path d={`M${L2 - 18}-18q24 0 24 10M${L2 - 18} 18q24 0 24-10`} fill="none" stroke={L} strokeWidth="8" strokeLinecap="round" /></g><circle r="17" fill={O} /></g></g><circle r="21" fill={O} /></g>
}
const Table = () => <g><path d="M60 322h520" stroke={N} strokeWidth="6" strokeLinecap="round" /><rect x="190" y="290" width="80" height="32" rx="8" fill={L} /></g>
const Ball = () => <circle cx={230 + BALL[0]} cy={290 + BALL[1]} r="17" fill={Y} />

// Ripe and unripe fruit, and the line between them.
const RIPE: [number, number][] = [[400, 90], [450, 130], [500, 80], [430, 180], [520, 160], [360, 120], [480, 220], [540, 240]], RAW: [number, number][] = [[130, 250], [180, 200], [150, 150], [230, 270], [260, 210], [110, 190], [300, 290], [210, 120]]
const Fruit = ({ timed }: { timed?: boolean }) => <g>{[...RIPE, ...RAW].map(([x, y], i) => { const c = <circle cx={x} cy={y} r="14" fill={i < RIPE.length ? O : C} />; return timed ? <At key={i} t={0.3 + ((i * 5) % 16) * 0.22}>{c}</At> : <g key={i}>{c}</g> })}</g>
const Field = () => <rect x="60" y="36" width="520" height="288" rx="18" fill={PANEL} />
const LINE = (a: number, x: number) => `translate(${x} 180) rotate(${a})`

type Id = 'how-a-robot-draws-a-map' | 'how-a-robot-stays-on-target' | 'how-a-servo-finds-its-angle' | 'how-gears-trade-speed' | 'how-lidar-sees' | 'how-a-robot-sees-a-picture' | 'how-a-robot-arm-reaches' | 'how-a-robot-learns'
export const SCENES_2: Record<Id, Four> = {
  'how-a-robot-draws-a-map': [
    () => <g><Room /><g stroke={C} strokeWidth="4" strokeLinecap="round">{FEW.map(([x, y], i) => <At key={i} t={0.4 + i * 0.2}><path d={`M${A[0]} ${A[1]}L${x} ${y}`} opacity="0.7" /></At>)}</g><Dots p={FEW} over={3.2} from={0.4} r={7} /><Bot p={A} /></g>,
    () => <g><rect x="40" y="20" width="560" height="320" rx="18" fill={PANEL} /><Dots p={SA} over={3.6} /><Bot p={A} /></g>,
    () => <g><rect x="40" y="20" width="560" height="320" rx="18" fill={PANEL} /><Dots p={SA} over={0} /><Dots p={SB} color={Y} from={2.3} over={2.3} /><g><animateTransform attributeName="transform" type="translate" values={`${A.join(' ')};${A[0]} 270;${B.join(' ')}`} keyTimes="0;0.25;1" dur="2.2s" fill="freeze" /><Top s={0.9} /></g></g>,
    () => <g><rect x="40" y="20" width="560" height="320" rx="18" fill={PANEL} /><Dots p={SA} over={0} /><Dots p={SB} over={0} /><Draw d="M70 40H570V320H70ZM330 130h90v90h-90Z" color={P} dur={2.2} /><Bot p={B} /><At t={2.8}><circle cx={B[0]} cy={B[1]} r="34" fill="none" stroke={G} strokeWidth="7" /></At></g>,
  ],
  'how-a-robot-stays-on-target': [
    () => <g><Axes /><circle cx="110" cy="290" r="15" fill={C} /><At t={1}><Arrow d="M110 262V196" head="M92 214l18-20 18 20" color={R} /></At></g>,
    () => <g><Axes /><Draw d={SWING} color={O} dur={4.4} /></g>,
    () => <g><Axes /><path d={SWING} fill="none" stroke={O} strokeWidth="5" opacity="0.25" /><Draw d={CALM} dur={3.4} /><At t={3.9}><path d="M540 180v12" stroke={R} strokeWidth="9" strokeLinecap="round" /></At></g>,
    () => <g><Axes /><path d={CALM} fill="none" stroke={C} strokeWidth="5" opacity="0.3" /><Draw d={FULL} color={G} dur={3.6} /><At t={4.1}><Tick x={520} y={84} /></At></g>,
  ],
  'how-a-servo-finds-its-angle': [
    () => <g><Servo goal={false}><At t={0.8}><g transform="rotate(-90)"><path d="M0 0H170" stroke={Y} strokeWidth="5" strokeDasharray="4 15" strokeLinecap="round" /><circle cx="186" r="10" fill={Y} /></g></At><Arm /></Servo></g>,
    () => <g><Servo><At t={0.5}><path d="M96 0A96 96 0 0 0 0-96" fill="none" stroke={R} strokeWidth="9" strokeLinecap="round" /></At><Arm /></Servo><At t={1.6}><g transform="translate(520 100)"><circle r="44" fill={PANEL} stroke={L} strokeWidth="5" /><path d="M0 0H30" stroke={P} strokeWidth="7" strokeLinecap="round" /><path d="M0 0V-30" stroke={Y} strokeWidth="7" strokeLinecap="round" /></g></At></g>,
    () => <g><Servo><g><animateTransform attributeName="transform" type="rotate" values="0;-98;-87;-90" keyTimes="0;0.6;0.8;1" begin="0.5s" dur="3s" fill="freeze" /><Arm /></g></Servo><At t={3.7}><Tick x={520} y={100} s={1.2} /></At></g>,
    () => <g><Servo><g transform="rotate(-90)"><animateTransform attributeName="transform" type="rotate" values="-90;-90;-50;-94;-90;-90;-52;-93;-90" keyTimes="0;0.1;0.22;0.38;0.46;0.56;0.68;0.84;1" dur="4.8s" fill="freeze" /><Arm /></g></Servo>{[0.3, 2.5].map((b) => <g key={b} opacity="0"><animate attributeName="opacity" values="0;1;0" begin={`${b}s`} dur="0.9s" /><Arrow d="M220 120h56" head="M258 102l20 18-20 18" color={R} /></g>)}</g>,
  ],
  'how-gears-trade-speed': [
    () => <g><Gear big x={390} y={180} turn={-120} color={C} /><Gear x={214} y={180} turn={360} color={O} /></g>,
    () => <g><path d="M390 180V200" stroke={P} strokeWidth="6" /><Gear big x={390} y={150} turn={-120} color={C} /><Gear x={214} y={150} turn={360} color={O} /><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -70" dur="4.6s" fill="freeze" /><path d="M390 170v128" stroke={P} strokeWidth="6" /><g transform="translate(0 292)"><Weight x={390} /></g></g><At t={3.9}><Tick x={566} y={76} /></At></g>,
    () => <g><Gear big x={220} y={160} turn={-10} secs={2} color={O} /><Gear x={396} y={160} turn={30} secs={2} color={C} /><path d="M396 176v118" stroke={P} strokeWidth="6" /><g transform="translate(0 292)"><Weight x={396} /></g><At t={2}><path d="M500 110l44 44m0-44-44 44" stroke={R} strokeWidth="13" strokeLinecap="round" /></At></g>,
    () => <g><path d="M60 320L330 170h250" fill="none" stroke={L} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" /><g><animateTransform attributeName="transform" type="translate" values="120 287;316 178" dur="4.6s" fill="freeze" /><g transform="rotate(-29) scale(1.5)"><rect x="-40" y="-58" width="80" height="30" rx="10" fill={C} />{[-24, 24].map((x) => <circle key={x} cx={x} cy="-20" r="17" fill={O} stroke={K} strokeWidth="5" />)}</g></g></g>,
  ],
  'how-lidar-sees': [
    () => <g><Ground /><Lidar /><rect x="520" y="90" width="36" height="182" rx="6" fill={O} /><path d="M156 187H512" stroke={R} strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" opacity="0.5" /><circle cy="187" cx="156" r="10" fill={R}><animate attributeName="cx" values="156;512;156" dur="2.2s" repeatCount="2" fill="freeze" /></circle></g>,
    () => <g><Ground /><Lidar /><rect x="520" y="90" width="36" height="182" rx="6" fill={O} /><path d="M156 187H512" stroke={R} strokeWidth="5" strokeLinecap="round" /><g transform="translate(334 96)"><circle r="52" fill={P} /><circle r="41" fill={K} /><path d="M0 0V-29" stroke={O} strokeWidth="7" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.4s" fill="freeze" /></path><circle r="6" fill={O} /></g><At t={2.8}><path d="M156 214v18m356-18v18M156 223h356" stroke={P} strokeWidth="5" strokeLinecap="round" /></At></g>,
    () => <g><Room /><g transform={`translate(${A.join(' ')})`}><path d="M0 0H95" stroke={R} strokeWidth="6" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.3s" repeatCount="2" fill="freeze" /></path></g><Dots p={SA} from={0} over={2.3} /><Bot p={A} /></g>,
    () => <g><rect x="0" y="0" width="640" height="360" fill={K} /><Dots p={SA} over={0} /><Dots p={SB} over={1.4} /><Bot p={A} /><At t={2.4}><rect x="244" y="92" width="14" height="176" rx="4" fill={C} opacity="0.35" stroke={P} strokeWidth="3" /><path d="M204 180H326" stroke={R} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 13" /></At></g>,
  ],
  'how-a-robot-sees-a-picture': [
    () => <g><g><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.4;1" dur="2.4s" fill="freeze" /><path d="M192 52h256v128a80 80 0 0 1-32 64v64H224v-64a80 80 0 0 1-32-64Z" fill="#E9B48C" /><path d="M448 128c50 0 50 76 0 76" fill="none" stroke="#E9B48C" strokeWidth="26" /></g><g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.4s" dur="1.4s" fill="freeze" /><Pix /></g></g>,
    () => <g><Pix /><g fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">{CUP.flatMap((row, r) => [...row].map((v, c) => <text key={`${c}-${r}`} x={GX + c * W + 16} y={GY + r * W + 21} fill={v === '#' ? K : P} opacity="0">{v === '#' ? 196 + ((c * 7 + r * 11) % 24) : 28 + ((c * 5 + r * 3) % 14)}<set attributeName="opacity" to="1" begin={`${r1(0.3 + (c + r) * 0.14)}s`} fill="freeze" /></text>))}</g></g>,
    () => <g><Pix o={0.45} /><g stroke={Y} strokeWidth="6" strokeLinecap="round">{EDGES.map((d, i) => <At key={d} t={r1(0.3 + (i / EDGES.length) * 3.6)}><path d={d} /></At>)}</g></g>,
    () => <g><Pix o={0.75} /><path d={EDGES.join('')} stroke={Y} strokeWidth="5" strokeLinecap="round" opacity="0.7" /><Draw d="M176 40H528V322H176Z" color={G} t={0.8} dur={1.4} w={8} /><At t={2.5}><Tick x={528} y={40} /></At></g>,
  ],
  'how-a-robot-arm-reaches': [
    () => <g><Table /><Ball /><Link2 a={REST} /><At t={1}><path d="M268 290a38 38 0 0 0-62-29M150 176a34 34 0 0 1 50-34" fill="none" stroke={R} strokeWidth="7" strokeLinecap="round" /></At></g>,
    () => <g><Table /><Link2 a={REST} /><path d={`M230 290L${230 + BALL[0]} ${290 + BALL[1]}`} stroke={Y} strokeWidth="5" strokeDasharray="4 15" strokeLinecap="round" /><Ball /><At t={1.4}><g fill={O} fontSize="54" fontWeight="800" fontFamily="system-ui, sans-serif" textAnchor="middle"><text x="285" y="270">?</text><text x="200" y="110">?</text></g></At></g>,
    () => <g><Table /><At t={0.4}><Link2 a={DOWN} /></At><g opacity="0"><animate attributeName="opacity" values="0;0.35" begin="2.2s" dur="0.4s" fill="freeze" /><Link2 a={UP} /></g><Ball /></g>,
    () => <g><Table /><Ball /><Link2 a={REST} to={DOWN} t={0.4} dur={3} /><At t={3.9}><Tick x={540} y={80} /></At></g>,
  ],
  'how-a-robot-learns': [
    () => <g><Field /><Fruit timed /></g>,
    () => <g><Field /><Fruit /><g transform={LINE(70, 400)}><Draw d="M0-130V130" color={Y} dur={1.4} w={8} /></g><At t={2.4}>{[RIPE[0], RIPE[1], RIPE[2], RIPE[5], RAW[3], RAW[6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="23" fill="none" stroke={R} strokeWidth="5" />)}</At></g>,
    () => <g><Field /><Fruit /><g><animateTransform attributeName="transform" type="translate" values="400 180;380 180;350 180;330 180;325 180" dur="4.4s" fill="freeze" /><g><animateTransform attributeName="transform" type="rotate" values="70;40;5;-20;-25" dur="4.4s" fill="freeze" /><path d="M0-130V130" stroke={Y} strokeWidth="8" strokeLinecap="round" /></g></g></g>,
    () => <g><Field /><g opacity="0.45"><Fruit /></g><g transform={LINE(-25, 325)}><path d="M0-130V130" stroke={Y} strokeWidth="8" strokeLinecap="round" /></g><g><animateTransform attributeName="transform" type="translate" values="600 20;440 130" dur="1.6s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines={EASE} /><circle r="21" fill={P} /><circle r="21" fill={O} opacity="0"><animate attributeName="opacity" from="0" to="1" begin="2.2s" dur="0.4s" fill="freeze" /></circle></g><At t={2.9}><Tick x={496} y={96} s={0.9} /></At></g>,
  ],
}
