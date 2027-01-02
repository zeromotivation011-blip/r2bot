// Colours and small drawings shared by the animated explainers.
import type { ReactNode } from 'react'

export const C = '#29C7E0', O = '#FC6818', P = '#DCE6F2', L = '#7F93AF', K = '#0A1120', Y = '#F0C028', G = '#22C55E', R = '#EF4444', N = '#22314D'
export const At = ({ t, children }: { t: number; children: ReactNode }) => <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin={`${t}s`} dur="0.35s" fill="freeze" />{children}</g>
export const Floor = ({ y = 290 }: { y?: number }) => <path d={`M40 ${y}h560`} stroke={N} strokeWidth="6" strokeLinecap="round" />
export const Arrow = ({ d, head, color }: { d: string; head: string; color: string }) => <g fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /><path d={head} /></g>
export const Top = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><rect x="-14" y="-25" width="22" height="9" rx="4" fill={L} /><rect x="-14" y="16" width="22" height="9" rx="4" fill={L} /><circle r="20" fill={C} /><circle cx="8" cy="-7" r="4.500" fill={K} /><circle cx="8" cy="7" r="4.500" fill={K} /></g>
