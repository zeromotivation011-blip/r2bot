import { GLYPHS } from '@/components/icons/glyphs'
import { iconFor } from '@/components/icons/Icon'
import type { CSSProperties } from 'react'

/**
 * Cover art for a Quick Lessons mini-course.
 *
 * Drawn as inline SVG rather than shipped as images: five covers cost zero
 * network requests, scale to any size without a blurry upscale, and can never
 * fall out of sync with the course list. A YouTube thumbnail cropped into a
 * card was doing this job before, which made five different courses look like
 * five random videos.
 *
 */

// Five quiet studio walls, one for each mini-course.
const WALL: Record<string, [string, string]> = {
  senses: ['#EAF0F3', '#C3D4DD'], motion: ['#F6E6DC', '#E6C0AA'], control: ['#ECEAE5', '#CFCBC2'], hands: ['#E5ECE8', '#BFCEC6'], work: ['#E6E8ED', '#BEC6D1'],
}

export function CourseCover({
  slug,
  icon,
  index,
  title,
  className,
  style,
}: {
  slug: string
  icon: string
  index: number
  title: string
  className?: string
  style?: CSSProperties
}) {
  const [from, to] = WALL[slug] ?? WALL.senses
  const glyph = iconFor(icon)
  const gid = `cc-${slug}`
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={`${title}, course ${index}`} className={className} style={style} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${gid}-wall`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
        <linearGradient id={`${gid}-tile`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#2C3743" /><stop offset="1" stopColor="#0E141B" /></linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${gid}-wall)`} />
      <ellipse cx="160" cy="153" rx="52" ry="6" fill="#12171E" opacity="0.16" />
      <rect x="106" y="34" width="108" height="108" rx="28" fill={`url(#${gid}-tile)`} />
      <svg x="126" y="54" width="68" height="68" viewBox="0 0 48 48" style={{ '--g-body': '#DCE6F2', '--g-line': '#7F93AF', '--g-cyan': '#5CC8DC', '--g-sun': '#EDC24A', '--g-orange': '#F4622A' } as CSSProperties}>{GLYPHS[glyph ?? 'robot']}</svg>
    </svg>
  )
}
