// The Worker Cloudflare runs: the website exactly as OpenNext builds it, plus a
// timer for the weekly email. Times are in wrangler.jsonc ("triggers").
import site from './.open-next/worker.js'

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js'

export default {
  fetch: site.fetch,
  async scheduled(_event, env, ctx) {
    if (!env.CRON_SECRET) { console.error('weekly email: CRON_SECRET is not set'); return }
    const res = await site.fetch(new Request('https://www.r2bot.in/api/cron/weekly-digest', { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }), env, ctx)
    console.log('weekly email', res.status, await res.text())
  },
}
