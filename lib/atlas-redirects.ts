// lib/atlas-redirects.ts — Atlas concept slugs that 308 to another entry.
//
// Each of these was a duplicate of another entry (same query, same idea) and
// now redirects to the one that keeps the URL. The redirects themselves live
// in next.config.mjs (which cannot import TypeScript); this set is the copy
// the app reads, so a redirected slug never appears in the sitemap, the Atlas
// index, site search or llms.txt — even while an old row for it is still in
// the atlas_entries table. Keep the two lists in step.
export const REDIRECTED_ATLAS_CONCEPTS: ReadonlySet<string> = new Set([
  'drone-uav',
  'field-programmable-gate-array',
  'ce-marking-robots',
  'state-machine',
  'linear-quadratic-regulator',
  // 25 Nov 2026 duplicate merge (reasons in next.config.mjs).
  'behaviour-cloning',
  'neural-networks-robotics',
  'reinforcement-learning-robotics',
  'embedded-systems',
  'risk-assessment',
  'nav2-stack',
  'warehouse-robot',
  'light-curtain',
  'tof-sensor',
  'last-mile-delivery',
  // 27 Nov 2026: merged into depth-sensor (one owner for depth sensor / depth camera).
  'depth-camera',
  // 27 Nov 2026 (task 93): merged into feedback-loop.
  'feedback',
  'closed-loop-control',
  // 3 Dec 2026 (task 51): merged into ros2-topics.
  'ros-topic',
  // 4 Dec 2026 (task 51): merged into pwm-signal.
  'pwm',
  // 2 Jan 2027: on hold. These pages made claims about institutes, markets and
  // money that nobody could trace to a source. Temporary redirects in
  // next.config.mjs; bring one back only after rewriting it from sources.
  'agri-robot-india',
  'automation-economics',
  'drdo-robots',
  'iit-bombay-robotics',
  'iit-madras-robotics',
  'iit-robotics-research',
  'make-in-india-robotics',
  'niti-aayog-robotics',
  'robot-as-a-service',
  'robot-roi',
  'system-integrator',
  'systemantics',
])

export function isRedirectedAtlas(type: string, slug: string): boolean {
  return type === 'concept' && REDIRECTED_ATLAS_CONCEPTS.has(slug)
}
