import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

// Serve prebuilt pages straight from static assets. Without this every page is
// re-rendered on each visit (Worker CPU limit, error 1102) and pages with
// dynamicParams = false return 404.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
  // The static cache is read-only, so there is nothing to refresh: pages update
  // on deploy. The default queue throws once a page's revalidate time passes.
  queue: { name: 'no-revalidate', send: async () => {} },
})
