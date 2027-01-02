// Is the site set up to send the weekly email? Yes or no only, never a value.
import { briefToSend } from '@/lib/weekly-email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function GET(): Response {
  const has = (k: string) => Boolean(process.env[k])
  const next = briefToSend(new Date())
  return Response.json({
    ok: true,
    email: { key: has('RESEND_API_KEY'), sender: has('RESEND_FROM_EMAIL'), timer: has('CRON_SECRET'), database: has('SUPABASE_SERVICE_ROLE_KEY') },
    brief: 'skip' in next ? next.skip : next.brief.slug,
  }, { headers: { 'Cache-Control': 'no-store' } })
}
