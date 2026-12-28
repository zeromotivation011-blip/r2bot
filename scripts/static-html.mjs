// Copies prerendered pages into the Workers static assets. Cloudflare serves
// these without starting the Worker: no CPU limit (error 1102) and no
// daily request quota. Runs from wrangler.jsonc "build" before every deploy.
import fs from 'node:fs'
import path from 'node:path'

const APP = '.next/server/app'
const OUT = '.open-next/assets'
// Personal or embeddable pages keep going through the Worker.
const SKIP = /^\/(admin|dashboard|auth|profile|invite|api|visualizer\/embed|_not-found)(\/|$)/

const manifest = JSON.parse(fs.readFileSync('.next/routes-manifest.json', 'utf8'))
const redirects = manifest.redirects.filter((r) => !r.internal).map((r) => new RegExp(r.regex))

let copied = 0
for (const file of fs.readdirSync(APP, { recursive: true })) {
  if (!file.endsWith('.html')) continue
  const name = file.split(path.sep).join('/').slice(0, -'.html'.length)
  const route = name === 'index' ? '/' : `/${name}`
  if (SKIP.test(route) || redirects.some((r) => r.test(route))) continue
  const metaFile = path.join(APP, `${name}.meta`)
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {}
  if (meta.status && meta.status !== 200) continue
  const target = path.join(OUT, `${name}.html`)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.copyFileSync(path.join(APP, file), target)
  copied++
}

// The Worker no longer adds headers to these pages, so Cloudflare must.
const site = manifest.headers.find((h) => h.source === '/((?!visualizer/embed).*)')
if (!site) throw new Error('site-wide header rule missing from next.config.mjs')
const noindex = ['https://r2bot.in/*', 'https://:worker.:account.workers.dev/*']
const rules = [
  ['/*', ...site.headers.map((h) => `  ${h.key}: ${h.value}`)],
  ...noindex.map((url) => [url, '  X-Robots-Tag: noindex, nofollow']),
]
fs.writeFileSync(path.join(OUT, '_headers'), rules.map((r) => r.join('\n')).join('\n\n') + '\n')

if (copied < 1000) throw new Error(`only ${copied} pages copied; refusing to deploy`)
console.log(`static-html: ${copied} pages served as static assets`)
