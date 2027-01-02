import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Admin · Analytics', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

// Analytics is restricted to the site owner only, regardless of other admin roles.
const OWNER_EMAILS = ['ravi6703@gmail.com']

const DAY = 86400000
const iso = (d: Date) => d.toISOString().slice(0, 10)

export default async function AnalyticsPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/admin/analytics')
  if (!OWNER_EMAILS.includes((user.email ?? '').toLowerCase())) redirect('/dashboard')
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if ((me?.role as string | undefined) !== 'admin') redirect('/dashboard')

  const admin = createSupabaseAdminClient()
  const now = Date.now()
  const since30 = iso(new Date(now - 29 * DAY))
  const since7 = iso(new Date(now - 6 * DAY))

  // Accounts (auth.users)
  const users: { created_at: string; last_sign_in_at?: string | null; email?: string | null; provider?: string | null }[] = []
  for (let page = 1; page <= 10; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    const batch = data?.users ?? []
    users.push(...batch.map((u) => ({ created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, email: u.email, provider: (u.app_metadata?.provider as string | undefined) ?? null })))
    if (batch.length < 1000) break
  }
  const active = (days: number) => users.filter((u) => u.last_sign_in_at && now - new Date(u.last_sign_in_at).getTime() <= days * DAY).length
  const signupsByDay: Record<string, number> = {}
  for (const u of users) { const d = u.created_at.slice(0, 10); if (d >= since30) signupsByDay[d] = (signupsByDay[d] ?? 0) + 1 }
  const days30 = Array.from({ length: 30 }, (_, i) => iso(new Date(now - (29 - i) * DAY)))
  const maxSignup = Math.max(1, ...days30.map((d) => signupsByDay[d] ?? 0))

  // Page views (needs migration 0044; shows a hint until then)
  const pv = await admin.from('page_view_daily').select('day, path, views').gte('day', since30).limit(20000)
  const pvRows = (pv.data ?? []) as { day: string; path: string; views: number }[]
  const pvReady = !pv.error
  const byPath = (from: string) => {
    const m: Record<string, number> = {}
    for (const r of pvRows) if (r.day >= from) m[r.path] = (m[r.path] ?? 0) + r.views
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 15)
  }
  const viewsByDay: Record<string, number> = {}
  for (const r of pvRows) viewsByDay[r.day] = (viewsByDay[r.day] ?? 0) + r.views
  const maxViews = Math.max(1, ...days30.map((d) => viewsByDay[d] ?? 0))
  const total30 = pvRows.reduce((a, r) => a + r.views, 0)
  const total7 = pvRows.filter((r) => r.day >= since7).reduce((a, r) => a + r.views, 0)

  // Other counts
  const count = async (table: string) => (await admin.from(table).select('*', { count: 'exact', head: true })).count ?? 0
  const [subs, leads, convs, completions, certs] = await Promise.all([
    count('newsletter_subscribers'), count('leads'), count('copilot_conversations'), count('lesson_completions'), count('certificates'),
  ])


  // ── Extra parameters ────────────────────────────────────────────────
  const today = iso(new Date(now))
  const viewsToday = viewsByDay[today] ?? 0
  const sections: Record<string, number> = {}
  for (const r of pvRows) if (r.day >= since30) { const s = '/' + (r.path.split('/')[1] ?? ''); sections[s] = (sections[s] ?? 0) + r.views }
  const sectionRows = Object.entries(sections).sort((a, b) => b[1] - a[1]).slice(0, 12)

  const mq = await admin.from('site_metric_daily').select('day, kind, key, views').gte('day', since30).not('key', 'like', '%clear:%').limit(20000)
  const metricsReady = !mq.error
  // "Was this clear?": rows are clear:/path and unclear:/path (app/api/track).
  const votes = await admin.from('site_metric_daily').select('key, views').gte('day', since30).like('key', '%clear:%').limit(20000)
  const lessonVotes: Record<string, { yes: number; no: number }> = {}
  for (const r of (votes.data ?? []) as { key: string; views: number }[]) {
    const no = r.key.startsWith('unclear:'), lesson = r.key.slice(no ? 8 : 6)
    const v = (lessonVotes[lesson] ??= { yes: 0, no: 0 }); if (no) v.no += r.views; else v.yes += r.views
  }
  const unclearRows = Object.entries(lessonVotes).filter(([, v]) => v.no > 0).sort((a, b) => b[1].no - a[1].no).slice(0, 15)
  const metric = (kind: string): [string, number][] => {
    const m: Record<string, number> = {}
    for (const r of (mq.data ?? []) as { kind: string; key: string; views: number }[]) if (r.kind === kind) m[r.key] = (m[r.key] ?? 0) + r.views
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  // ── The four numbers to run the week on ─────────────────────────────
  // Returning-visitor rate, and the Quick Lesson → course funnel. Both come
  // from aggregate counters only (migration 0048); nothing is stored per
  // person. See components/SiteViewCounter.tsx for why the browser decides.
  const visitRows = metric('visit')
  const visitNew = visitRows.find(([k]) => k === 'new')?.[1] ?? 0
  const visitReturning = visitRows.find(([k]) => k === 'returning')?.[1] ?? 0
  const visitTotal = visitNew + visitReturning
  const returningPct = visitTotal > 0 ? Math.round((visitReturning / visitTotal) * 100) : null

  const eventRows = metric('event')
  const eventCount = (key: string) =>
    eventRows.filter(([k]) => k === key).reduce((n, [, v]) => n + v, 0)
  const leadEvents = eventRows.filter(([k]) => k.startsWith('lead:'))
  const quizCorrect = eventCount('lesson_quiz_correct')
  const courseOpens = eventCount('course_lesson_open')
  const leadsCaptured = leadEvents.reduce((n, [, v]) => n + v, 0)
  const lessonToCourse = quizCorrect > 0 ? Math.round((courseOpens / quizCorrect) * 100) : null
  const quizToEmail = quizCorrect > 0 ? Math.round((leadsCaptured / quizCorrect) * 100) : null

  const retained = users.filter((u) => u.last_sign_in_at && new Date(u.last_sign_in_at).getTime() - new Date(u.created_at).getTime() > DAY).length
  const maskEmail = (e?: string | null) => { if (!e) return '(no email)'; const [a, b] = e.split('@'); return `${a.slice(0, 1)}***@${b ?? ''}` }
  const recent = [...users].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 8)
  const providers: Record<string, number> = {}
  for (const u of users) { const p = u.provider ?? 'email'; providers[p] = (providers[p] ?? 0) + 1 }

  const series = async (table: string, col: string) => {
    const r = await admin.from(table).select(col).gte(col, new Date(now - 29 * DAY).toISOString()).limit(20000)
    const m: Record<string, number> = {}
    for (const row of (r.data ?? []) as unknown as Record<string, string>[]) { const d = String(row[col]).slice(0, 10); m[d] = (m[d] ?? 0) + 1 }
    return days30.map((d) => m[d] ?? 0)
  }
  const [chatDays, newsDays, leadDays, doneDays] = await Promise.all([
    series('copilot_conversations', 'created_at'), series('newsletter_subscribers', 'subscribed_at'),
    series('leads', 'created_at'), series('lesson_completions', 'completed_at'),
  ])
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

  const lc = await admin.from('lesson_completions').select('course_slug, user_id').limit(20000)
  const byCourse: Record<string, { done: number; learners: Set<string> }> = {}
  for (const r of (lc.data ?? []) as { course_slug: string; user_id: string }[]) {
    const c = (byCourse[r.course_slug] ??= { done: 0, learners: new Set() }); c.done++; c.learners.add(r.user_id)
  }
  const courseRows = Object.entries(byCourse).sort((a, b) => b[1].done - a[1].done).slice(0, 10)

  const vw = await admin.from('video_watch').select('course_slug, user_id').limit(20000)
  const startedBy: Record<string, Set<string>> = {}
  for (const r of (vw.data ?? []) as { course_slug: string; user_id: string }[]) (startedBy[r.course_slug] ??= new Set()).add(r.user_id)

  const gaps = await admin.from('atlas_gaps').select('question_text, frequency, status').eq('status', 'open').order('frequency', { ascending: false }).limit(10)
  const nsrc = await admin.from('newsletter_subscribers').select('source').limit(5000)
  const srcCount: Record<string, number> = {}
  for (const r of (nsrc.data ?? []) as { source: string | null }[]) { const s = r.source ?? 'unknown'; srcCount[s] = (srcCount[s] ?? 0) + 1 }

  const card = (label: string, value: number | string, sub?: string) => (
    <div style={{ padding: 18, borderRadius: 14, background: 'var(--surface-1)', border: '1px solid rgba(18, 23, 30, 0.09)' }}>
      <div style={{ color: 'var(--text-2)', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ color: '#12171E', fontSize: 30, fontWeight: 900, marginTop: 4 }}>{value}</div>
      {sub && <div style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 2 }}>{sub}</div>}
    </div>
  )
  const bars = (vals: number[], max: number) => (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 80 }}>
      {vals.map((v, i) => <div key={i} title={String(v)} style={{ flex: 1, height: `${Math.max(3, (v / max) * 100)}%`, background: v ? '#FC6818' : 'rgba(255,255,255,0.08)', borderRadius: 2 }} />)}
    </div>
  )
  const topTable = (title: string, rows: [string, number][]) => (
    <div style={{ padding: 18, borderRadius: 14, background: 'var(--surface-1)', border: '1px solid rgba(18, 23, 30, 0.09)' }}>
      <h3 style={{ color: '#12171E', fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>{title}</h3>
      {rows.length === 0 ? <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No data yet.</p> : rows.map(([p, v]) => (
        <div key={p} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '4px 0', color: 'var(--text-2)' }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p}</span><b style={{ color: '#12171E' }}>{v}</b>
        </div>
      ))}
    </div>
  )

  return (
    <main style={{ maxWidth: 1000, margin: '0 auto', padding: '100px 20px 80px' }}>
      <Link href="/admin" style={{ color: 'var(--text-2)', fontSize: 13 }}>← Admin</Link>
      <h1 style={{ fontSize: 30, fontWeight: 900, color: '#12171E', margin: '8px 0 4px' }}>Analytics</h1>
      <p style={{ color: 'var(--text-2)', margin: '0 0 24px' }}>Anonymous and aggregate. No cookies, no IPs.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        {card('Accounts', users.length, 'total sign-ups')}
        {card('Active 7 days', active(7), 'signed in')}
        {card('Active 30 days', active(30), 'signed in')}
        {card('Newsletter', subs)}
        {card('Leads', leads)}
        {card('Co-pilot chats', convs)}
        {card('Lessons done', completions)}
        {card('Certificates', certs)}
      </div>

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '28px 0 8px' }}>New accounts, last 30 days</h2>
      {bars(days30.map((d) => signupsByDay[d] ?? 0), maxSignup)}

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '28px 0 8px' }}>Page views</h2>
      {!pvReady ? (
        <p style={{ color: '#85630B', fontSize: 14 }}>Page-view tracking is not switched on yet: run migration 0044_page_views.sql in the Supabase SQL editor. Counting starts right after.</p>
      ) : (
        <>
          <p style={{ color: 'var(--text-2)', fontSize: 14, margin: '0 0 8px' }}>{total7} in the last 7 days · {total30} in the last 30 days</p>
          {bars(days30.map((d) => viewsByDay[d] ?? 0), maxViews)}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12, marginTop: 20 }}>
            {topTable('Most viewed, 7 days', byPath(since7))}
            {topTable('Most viewed, 30 days', byPath(since30))}
          </div>
        </>
      )}

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>The four numbers (last 30 days)</h2>
      <p style={{ color: 'var(--text-2)', fontSize: 13, margin: '0 0 10px' }}>
        Aggregate counters only — no cookies, no IPs, nothing stored per person.
        {visitTotal === 0 && ' Run migration 0048_visit_and_funnel_metrics.sql, then these fill in within a day.'}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
        {[
          { label: 'Returning visitors', value: returningPct === null ? '—' : `${returningPct}%`, sub: visitTotal ? `${visitReturning} of ${visitTotal} visits` : 'no data yet' },
          { label: 'Lessons passed', value: quizCorrect || '—', sub: 'watched a lesson and got the question right' },
          { label: 'Lesson → course', value: lessonToCourse === null ? '—' : `${lessonToCourse}%`, sub: `${courseOpens} course lessons opened` },
          { label: 'Lesson → email', value: quizToEmail === null ? '—' : `${quizToEmail}%`, sub: `${leadsCaptured} emails captured` },
        ].map((k) => (
          <div key={k.label} style={{ padding: 18, borderRadius: 14, background: 'rgba(252, 104, 24, 0.08)', border: '1px solid rgba(252, 104, 24, 0.35)' }}>
            <p style={{ color: 'var(--text-2)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>{k.label}</p>
            <p style={{ color: '#12171E', fontSize: 30, fontWeight: 900, margin: '6px 0 2px' }}>{k.value}</p>
            <p style={{ color: 'var(--text-3)', fontSize: 12, margin: 0 }}>{k.sub}</p>
          </div>
        ))}
      </div>
      {leadEvents.length > 0 && (
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {topTable('Which form captured the email', leadEvents.map(([k, v]) => [k.replace('lead:', ''), v] as [string, number]))}
        </div>
      )}

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Traffic</h2>
      <p style={{ color: 'var(--text-2)', fontSize: 14, margin: '0 0 10px' }}>{viewsToday} views today</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        {topTable('Sections, 30 days', sectionRows)}
        {metricsReady ? topTable('Where visitors come from', metric('ref')) : <div style={{ color: '#85630B', fontSize: 13 }}>Run migration 0048_visit_and_funnel_metrics.sql to see sources, countries, devices and the funnel.</div>}
        {metricsReady && topTable('Countries', metric('country'))}
        {metricsReady && topTable('Devices', metric('device'))}
      </div>

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Learners and retention</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        {card('Came back later', users.length ? `${Math.round((retained / users.length) * 100)}%` : '—', `${retained} of ${users.length} signed in 1+ day after signing up`)}
        {card('Lessons done, 30 days', sum(doneDays))}
        {card('Co-pilot chats, 30 days', sum(chatDays))}
        {card('Newsletter, 30 days', sum(newsDays))}
        {card('Leads, 30 days', sum(leadDays))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginTop: 16 }}>
        <div><div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 4 }}>Lessons completed per day</div>{bars(doneDays, Math.max(1, ...doneDays))}</div>
        <div><div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 4 }}>Co-pilot chats per day</div>{bars(chatDays, Math.max(1, ...chatDays))}</div>
        <div><div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 4 }}>Newsletter sign-ups per day</div>{bars(newsDays, Math.max(1, ...newsDays))}</div>
        <div><div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 4 }}>Leads per day</div>{bars(leadDays, Math.max(1, ...leadDays))}</div>
      </div>

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Courses</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
        {topTable('Lessons completed by course', courseRows.map(([c, v]) => [`${c} (${v.learners.size} learners)`, v.done] as [string, number]))}
        {topTable('Video courses: learners who started', Object.entries(startedBy).map(([c, s]) => [c, s.size] as [string, number]).sort((a, b) => b[1] - a[1]))}
        {topTable('Newsletter sign-ups by source', Object.entries(srcCount).sort((a, b) => b[1] - a[1]).slice(0, 8))}
      </div>

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Lessons people did not find clear, last 30 days</h2>
      {unclearRows.length === 0
        ? <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No &quot;Not yet&quot; answers so far.</p>
        : topTable('"Not yet" answers', unclearRows.map(([l, v]) => [`${l} (${v.yes} said yes)`, v.no] as [string, number]))}

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Content ideas: questions the Atlas could not answer</h2>
      {(gaps.data ?? []).length === 0
        ? <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No open gaps recorded yet.</p>
        : topTable('Most asked, still open', ((gaps.data ?? []) as { question_text: string; frequency: number }[]).map((g) => [g.question_text.slice(0, 90), g.frequency] as [string, number]))}

      <h2 style={{ color: '#12171E', fontSize: 18, margin: '32px 0 8px' }}>Accounts</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
        {topTable('Sign-in method', Object.entries(providers).sort((a, b) => b[1] - a[1]))}
        <div style={{ padding: 18, borderRadius: 14, background: 'var(--surface-1)', border: '1px solid rgba(18, 23, 30, 0.09)' }}>
          <h3 style={{ color: '#12171E', fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>Latest sign-ups</h3>
          {recent.map((u, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '4px 0', color: 'var(--text-2)' }}>
              <span>{maskEmail(u.email)}</span>
              <span style={{ color: 'var(--text-3)' }}>{u.created_at.slice(0, 10)}{u.last_sign_in_at ? ` · last ${u.last_sign_in_at.slice(0, 10)}` : ''}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
