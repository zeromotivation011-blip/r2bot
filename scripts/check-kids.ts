// Every kids activity must be winnable, and a child who finishes every level
// must have enough stars for the next world. Run: npx tsx scripts/check-kids.ts
import { KIDS_ZONES, ZONE_UNLOCK_STARS, type DragSortContent, type FillBlankContent, type MiniSimulateContent, type SequenceBuilderContent } from '../lib/kids-world-data'
let bad = 0, n = 0, stars = 0
const fail = (...a: unknown[]) => { bad++; console.log('FAIL', ...a) }
const ids = new Set<string>()
for (const z of KIDS_ZONES) {
  if (stars < (ZONE_UNLOCK_STARS[z.id] ?? 0)) fail(z.id, 'needs', ZONE_UNLOCK_STARS[z.id], 'stars but only', stars, 'can be earned from levels before it')
  for (const l of z.levels) {
    n++; stars += l.starReward
    if (ids.has(l.id)) fail('duplicate', l.id); ids.add(l.id)
    for (const a of l.activities) {
      if (a.type === 'fill-blank') { const c = a.content as FillBlankContent; if (!c.options[c.correct]) fail(l.id, 'no right answer') }
      if (a.type === 'drag-sort') { const c = a.content as DragSortContent; for (const i of c.items) if (!c.categories.includes(c.answers[i])) fail(l.id, 'item without a home', i) }
      if (a.type === 'sequence-builder') { const c = a.content as SequenceBuilderContent; if (new Set(c.correctOrder).size !== c.correctOrder.length) fail(l.id, 'repeated step') }
      if (a.type === 'mini-simulate') {
        const c = a.content as MiniSimulateContent, wall = new Set((c.obstacles ?? []).map(String)), seen = new Set([String(c.start)]), q = [c.start]
        for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k: [number, number] = [x + dx, y + dy]; if (Math.min(...k) >= 0 && Math.max(...k) < c.gridSize && !wall.has(String(k)) && !seen.has(String(k))) { seen.add(String(k)); q.push(k) } }
        if (!seen.has(String(c.goal))) fail(l.id, 'star cannot be reached')
      }
    }
  }
}
console.log(bad ? 'problems' : 'ok', n, 'levels', stars, 'stars')
process.exit(bad ? 1 : 0)
