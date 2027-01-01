// app/api/news/route.ts — Pulse v2 (thin handler; logic lives in lib/news.ts)
import type { NextRequest } from 'next/server'
import { getNewsData } from '@/lib/news'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_AGE = 1800

/** Cloudflare's shared cache. Absent when running under Node. */
function edgeCache(): Cache | undefined {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default
}

// Reading every feed takes about ten seconds, so one visitor does it and the
// next half hour of visitors get the stored copy.
export async function GET(req: NextRequest) {
  const key = new URL('/api/news', req.nextUrl.origin).toString()
  const cache = edgeCache()
  const hit = await cache?.match(key).catch(() => undefined)
  if (hit) return new Response(hit.body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${MAX_AGE}`, 'X-News-Cache': 'hit' } })

  const payload = await getNewsData()
  const res = Response.json(payload, { headers: { 'Cache-Control': `public, max-age=${MAX_AGE}, s-maxage=${MAX_AGE}` } })
  // Never store an empty feed: every source failing at once is a bad moment, not news.
  if (payload.articles.length > 0) await cache?.put(key, res.clone()).catch(() => undefined)
  return res
}
