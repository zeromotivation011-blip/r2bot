// Workers has no filesystem: serve content reads from the bundled manifest.
// With an empty manifest (next dev, Vercel) this is the real filesystem.
import realFs from 'node:fs'
import FILES from './content-manifest.generated'

const BUNDLED = Object.keys(FILES).length > 0

function rel(p: string): string {
  let s = String(p).split('\\').join('/')
  const m = s.match(/(?:^|\/)((?:content|lib\/daily-life-articles)(?:\/.*)?)$/)
  if (m) s = m[1]
  return s.replace(/\/+$/, '')
}

let dirCache: Map<string, Set<string>> | null = null
function dirs() {
  if (dirCache) return dirCache
  dirCache = new Map()
  for (const file of Object.keys(FILES)) {
    const parts = file.split('/')
    for (let i = 1; i < parts.length; i++) {
      const d = parts.slice(0, i).join('/')
      if (!dirCache.has(d)) dirCache.set(d, new Set())
      dirCache.get(d)!.add(parts[i])
    }
  }
  return dirCache
}

const enoent = (p: string) =>
  Object.assign(new Error(`ENOENT: no such file or directory, '${p}'`), { code: 'ENOENT' })

type Entry = { name: string; isDirectory(): boolean; isFile(): boolean }

function readdirSync(p: string): string[]
function readdirSync(p: string, opts: { withFileTypes: true }): Entry[]
function readdirSync(p: string, opts?: { withFileTypes: true }): string[] | Entry[] {
  if (!BUNDLED) return opts ? realFs.readdirSync(p, opts) : realFs.readdirSync(p)
  const d = dirs().get(rel(p))
  if (!d) throw enoent(p)
  const names = Array.from(d).sort()
  if (!opts) return names
  return names.map((name) => {
    const file = `${rel(p)}/${name}` in FILES
    return { name, isDirectory: () => !file, isFile: () => file }
  })
}

const contentFs = {
  existsSync(p: string): boolean {
    if (!BUNDLED) return realFs.existsSync(p)
    return rel(p) in FILES || dirs().has(rel(p))
  },
  readdirSync: readdirSync,
  readFileSync(p: string, _enc?: string): string {
    if (!BUNDLED) return realFs.readFileSync(p, 'utf8')
    const r = rel(p)
    if (!(r in FILES)) throw enoent(p)
    return FILES[r]
  },
  statSync(p: string): { isDirectory(): boolean; isFile(): boolean } {
    if (!BUNDLED) return realFs.statSync(p)
    const r = rel(p)
    const file = r in FILES
    if (!file && !dirs().has(r)) throw enoent(p)
    return { isDirectory: () => !file, isFile: () => file }
  },
}

export default contentFs
