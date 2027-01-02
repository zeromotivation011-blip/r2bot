// Sends our weekly brief to confirmed subscribers (lib/weekly-email.ts). Called
// by the Worker's own timer (worker.mjs, wrangler.jsonc "triggers"). It used to
// send automatic headlines to every address, confirmed or not, with no record.
import type { NextRequest } from 'next/server'
import { isCronAuthorized } from '@/lib/cron-auth'
import { sendWeeklyBrief } from '@/lib/weekly-email'

export const runtime = 'nodejs'
export const maxDuration = 300
export const dynamic = 'force-dynamic'

async function handle(req: NextRequest): Promise<Response> {
  if (!isCronAuthorized(req.headers.get('authorization'))) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const r = await sendWeeklyBrief()
  return Response.json(r, { status: r.errors.length ? 207 : 200 })
}
export const GET = handle
export const POST = handle
