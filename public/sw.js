// R2BOT service worker: pages you have opened stay readable without internet.
// Online, the network always wins, so nobody is ever shown an old page.
const PAGES = 'r2bot-pages-v1'
const FILES = 'r2bot-files-v1'
const MAX_PAGES = 60
const MAX_FILES = 250
// Personal pages and live data are never stored on the phone.
const PRIVATE = /^\/(api|admin|dashboard|auth|profile|login|signup|invite)(\/|$)/

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(['/offline', '/'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('r2bot-') && k !== PAGES && k !== FILES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function store(name, request, response, max) {
  const cache = await caches.open(name)
  await cache.put(request, response)
  const keys = await cache.keys()
  // Oldest first, but the offline page and the home page always stay.
  const old = keys.filter((k) => !['/', '/offline'].includes(new URL(k.url).pathname))
  for (const k of old.slice(0, Math.max(0, old.length - max))) await cache.delete(k)
}

async function page(event) {
  const { request } = event
  try {
    const res = await fetch(request)
    if (res.ok && !res.redirected && (res.headers.get('content-type') || '').includes('text/html')) {
      event.waitUntil(store(PAGES, request, res.clone(), MAX_PAGES).catch(() => {}))
    }
    return res
  } catch {
    return (await caches.match(request, { ignoreSearch: true })) || (await caches.match('/offline')) || Response.error()
  }
}

async function file(event) {
  const hit = await caches.match(event.request)
  if (hit) return hit
  const res = await fetch(event.request)
  if (res.ok) event.waitUntil(store(FILES, event.request, res.clone(), MAX_FILES).catch(() => {}))
  return res
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return
  if (e.request.mode === 'navigate') e.respondWith(page(e))
  // These names change whenever their content does, so a stored copy is always right.
  else if (url.pathname.startsWith('/_next/static/')) e.respondWith(file(e))
})
