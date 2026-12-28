import fs from 'node:fs'
import path from 'node:path'

const files = {}
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.posix.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(mdx?|json)$/.test(e.name)) files[p] = fs.readFileSync(p, 'utf8')
  }
}
walk('content')
walk('lib/daily-life-articles')
fs.writeFileSync(
  'lib/content-manifest.generated.ts',
  `const FILES: Record<string, string> = ${JSON.stringify(files)}\nexport default FILES\n`,
)
console.log(`content manifest: ${Object.keys(files).length} files`)
