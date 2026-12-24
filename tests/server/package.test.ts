import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROOT } from './helpers.ts'

// The npm package: compiled server plus data, nothing from the sources, the curated content or the docs cache.
// `npm pack --dry-run` runs prepack (the build), so this also checks that src/ compiles to dist/.
describe('npm package', () => {
  it('contains the compiled server and data, without sources, content/ or .cache/', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
    expect(pkg.bin['m3ui-mcp']).toBe('dist/server.js')
    const out = execSync('npm pack --dry-run --json', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    // npm 12 prints an object keyed by package name, older ones an array (both after whatever prepack printed)
    const packed = JSON.parse(out.slice(out.search(/^[[{]/m))) as Record<string, { files: { path: string }[] }>
    const files = Object.values(packed)[0]!.files.map((f) => f.path)
    for (const f of ['dist/server.js', 'dist/create-server.js', 'dist/tools/public.js', 'data/components.json', 'data/search-index.json', 'package.json', 'LICENSE']) expect(files).toContain(f)
    expect(files.filter((f) => /^(src|content|tests|scripts|\.cache)\//.test(f) || f.endsWith('.ts'))).toEqual([])
    expect(fs.readFileSync(path.join(ROOT, 'dist/server.js'), 'utf8')).toMatch(/^#!\/usr\/bin\/env node/)
  }, 120_000)
})
