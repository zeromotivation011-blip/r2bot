// The Friday email: our own weekly brief (lib/weekly.ts), never the automatic
// feed. Safe to run as often as you like: email_log has a unique (email, kind),
// so nobody gets the same brief twice, and an old brief is never sent.
import { createSupabaseAdminClient } from '@/lib/supabase/server'
import { BASE_URL, button, esc, renderEmail } from '@/lib/email-layout'
import { FOR_YOU_KEYS, doneCount, suggest, toState, type Item } from '@/lib/for-you'
import { forYouCatalogue } from '@/lib/for-you-catalogue'
import { challengeFor, weekOf } from '@/lib/weekly-challenge'
import { WEEKLY, type Weekly } from '@/lib/weekly'

const DAY = 86_400_000
const MAX_AGE_DAYS = 4
const MAX_STORIES = 4
// Resend's free plan allows 100 a day. The rest go out on the next run.
const PER_RUN = 80

/** The brief to send now, or the reason there is none. */
export function briefToSend(now: Date, briefs: Weekly[] = WEEKLY): { brief: Weekly } | { skip: string } {
  const brief = briefs[0]
  if (!brief) return { skip: 'no brief' }
  if (brief.noEmail) return { skip: 'this brief is marked noEmail' }
  if (![5, 6, 0, 1].includes(now.getUTCDay())) return { skip: 'emails go out from Friday to Monday' }
  const age = (now.getTime() - new Date(brief.date).getTime()) / DAY
  if (age < 0 || age > MAX_AGE_DAYS) return { skip: `the newest brief (${brief.slug}) is not from this week` }
  return { brief }
}

export function renderBrief(w: Weekly, unsubscribeUrl: string, now: Date, picks: Item[] = []): { subject: string; html: string } {
  const url = `${BASE_URL}/news/weekly/${w.slug}`
  const c = challengeFor(weekOf(now))
  const stories = w.stories.slice(0, MAX_STORIES).map((s) => `<h2 style="font-size:18px;line-height:1.35;margin:26px 0 6px"><a href="${esc(`${url}#${s.id}`)}" style="color:#0B2540;text-decoration:none">${esc(s.title)}</a></h2><p style="margin:0">${esc(s.short)} <a href="${esc(`${url}#${s.id}`)}" style="color:#B2410B">Why it matters</a></p>`).join('')
  const forYou = picks.length ? `<h2 style="font-size:18px;margin:26px 0 6px;color:#0B2540">Picked for you</h2><ul style="margin:0;padding-left:20px">${picks.map((i) => `<li style="margin:0 0 4px"><a href="${BASE_URL}${esc(i.href)}" style="color:#B2410B">${esc(i.en)}</a></li>`).join('')}</ul>` : ''
  const more = w.stories.length - MAX_STORIES
  return {
    subject: w.title,
    html: renderEmail({
      preheader: w.stories[0].short, heading: 'This week in robotics',
      bodyHtml: `<p style="margin:0">What happened, in plain words. Two minutes to read.</p>${stories}${button(more > 0 ? `Read the full brief (${more} more)` : 'Read the full brief', url)}${forYou}<h2 style="font-size:18px;margin:26px 0 6px;color:#0B2540">Try this week’s challenge</h2><p style="margin:0">${esc(c.en)} <a href="${BASE_URL}/visualizer/${c.sim}" style="color:#B2410B">Play it in your browser</a></p>`,
      unsubscribeUrl,
    }),
  }
}

/**
 * Two suggestions for each reader who has an account, from what they opened and
 * finished (saved by components/auth/AuthProvider.tsx). Everyone else gets the
 * plain brief. If this fails, the plain brief still goes out.
 */
async function personalPicks(sb: ReturnType<typeof createSupabaseAdminClient>, emails: string[]): Promise<Map<string, Item[] | 'off'>> {
  const out = new Map<string, Item[] | 'off'>()
  try {
    const { data: people } = await sb.from('profiles').select('id, email, email_digest_enabled').in('email', emails)
    const users = (people ?? []).map((p) => ({ id: String(p.id), email: String(p.email).toLowerCase(), off: p.email_digest_enabled === false }))
    if (!users.length) return out
    const { data: rows } = await sb.from('user_progress_sync').select('user_id, progress_key, progress_data').in('user_id', users.map((u) => u.id)).in('progress_key', [...FOR_YOU_KEYS])
    const items = forYouCatalogue()
    for (const u of users) {
      if (u.off) { out.set(u.email, 'off'); continue }
      const raw: Record<string, unknown> = {}
      for (const r of rows ?? []) if (String(r.user_id) === u.id) raw[String(r.progress_key)] = r.progress_data
      const s = toState(raw)
      if (s.seen.length || s.likes.length || doneCount(s)) out.set(u.email, suggest(s, items).slice(0, 2))
    }
  } catch { /* the plain brief is fine */ }
  return out
}

export type SendResult = { sent: number; waiting: number; skip?: string; errors: string[] }

export async function sendWeeklyBrief(now: Date = new Date()): Promise<SendResult> {
  const pick = briefToSend(now)
  if ('skip' in pick) return { sent: 0, waiting: 0, skip: pick.skip, errors: [] }
  const { brief } = pick
  const apiKey = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM_EMAIL
  if (!apiKey || !from) return { sent: 0, waiting: 0, errors: ['RESEND_API_KEY or RESEND_FROM_EMAIL is missing'] }

  const sb = createSupabaseAdminClient()
  // Only people who clicked the link in the confirmation email. If that column
  // cannot be read, nothing is sent.
  const { data, error } = await sb.from('newsletter_subscribers').select('email, unsubscribe_token').eq('active', true).not('confirmed_at', 'is', null).not('unsubscribe_token', 'is', null).limit(1000)
  if (error) return { sent: 0, waiting: 0, errors: [error.message] }
  const kind = `brief-${brief.slug}`
  const { data: log, error: logError } = await sb.from('email_log').select('email').eq('kind', kind).limit(1000)
  if (logError) return { sent: 0, waiting: 0, errors: [logError.message] }
  const had = new Set((log ?? []).map((r) => String(r.email)))
  const todo = (data ?? []).map((r) => ({ email: String(r.email).toLowerCase(), token: String(r.unsubscribe_token) })).filter((r) => !had.has(r.email))

  const batch = todo.slice(0, PER_RUN)
  const personal = await personalPicks(sb, batch.map((r) => r.email))
  const { Resend } = await import('resend')
  const resend = new Resend(apiKey)
  const out: SendResult = { sent: 0, waiting: Math.max(0, todo.length - PER_RUN), errors: [] }
  for (const r of batch) {
    const mine = personal.get(r.email)
    if (mine === 'off') continue // turned emails off in the dashboard
    // The insert is the lock: if it fails, this person already has this brief.
    const { error: dup } = await sb.from('email_log').insert({ email: r.email, kind })
    if (dup) continue
    const unsub = `${BASE_URL}/api/unsubscribe?token=${encodeURIComponent(r.token)}`
    const { subject, html } = renderBrief(brief, unsub, now, mine ?? [])
    const { error: failed } = await resend.emails.send({ from, to: r.email, subject, html, headers: { 'List-Unsubscribe': `<${unsub}>` } })
    if (failed) {
      out.errors.push(failed.message)
      await sb.from('email_log').delete().eq('email', r.email).eq('kind', kind)
      if (out.errors.length >= 3) break // the service is down or refusing; the next run tries again
    } else out.sent++
    await new Promise((go) => setTimeout(go, 550)) // Resend allows two a second
  }
  return out
}
