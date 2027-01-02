import type { CSSProperties } from 'react'
import Image from 'next/image'

// Cover of a video course: one still of the 3D robot on a studio wall. The ten
// courses use five poses and five quiet walls, so the set reads as one series.
type Pose = 'play' | 'learn' | 'kids' | 'explore' | 'news'
const COVER: Record<string, [Pose, string]> = {
  'robotics-foundations': ['kids', 'linear-gradient(120deg, #E9EEF1, #C5D5DD)'],
  'build-your-first-robot-pip': ['learn', 'radial-gradient(70% 90% at 72% 60%, #2C3743, #0E141B)'],
  'robot-arms-build-ari': ['play', 'linear-gradient(120deg, #F6E6DC, #E5BDA6)'],
  'robot-vision': ['explore', 'linear-gradient(120deg, #EDF1F3, #D3DBE1)'],
  'robot-intelligence': ['learn', 'radial-gradient(70% 90% at 72% 60%, #3A2A22, #14100E)'],
  'how-robots-really-work': ['news', 'linear-gradient(120deg, #ECEAE6, #CFCBC3)'],
  'humanoid-robots-race-to-build-a-worker': ['kids', 'linear-gradient(120deg, #F0571A, #CB3B03)'],
  'movie-robots-vs-real-robots': ['news', 'linear-gradient(120deg, #E3E7EC, #B9C4CF)'],
  'robots-at-home-and-in-the-city': ['play', 'linear-gradient(120deg, #E4EBE7, #BDCCC4)'],
  'robots-that-explore': ['explore', 'linear-gradient(120deg, #F3E9E0, #DDC9B8)'],
}

export function CourseArt({ slug, order, title, className, style }: { slug: string; order: number; title: string; className?: string; style?: CSSProperties }) {
  const [pose, wall] = COVER[slug] ?? ['kids', 'linear-gradient(120deg, #E9EEF1, #C5D5DD)']
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`} style={{ background: wall, ...style }} role="img" aria-label={`Course ${order}: ${title}`}>
      <Image src={`/images/home/${pose}.webp`} alt="" width={900} height={900} sizes="(min-width: 900px) 420px, 60vw" className="absolute bottom-[-4%] left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom sm:bottom-0 sm:left-auto sm:right-[6%] sm:h-[118%] sm:translate-x-0" />
    </div>
  )
}
