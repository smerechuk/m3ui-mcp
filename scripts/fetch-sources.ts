#!/usr/bin/env node
// Fetches P2 sources into .cache/ (outside git) and records them in SOURCES.lock.json.
//
// Usage (from the m3ui-mcp root):
//   node scripts/fetch-sources.ts            restores state from SOURCES.lock.json (repositories at the pinned SHA);
//                                             downloaded files (llms*.txt, icons) are compared to sha256 in the lock
//   node scripts/fetch-sources.ts --update   pins new SHAs (tag matching the installed package version,
//                                             HEAD for docs) and records new sha256 of downloaded files
//   --skip-issues                             skip fetching issues via `gh` (e.g. without login)
//
// Network is used exclusively here (quality rule 8). Downloaded files are data: nothing from them is executed.
// The m3ui-vue-docs clone has no license: it stays in .cache/ and is not written to data/ or committed.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const TOOL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = path.join(TOOL_ROOT, '.cache')
const LOCK_PATH = path.join(TOOL_ROOT, 'SOURCES.lock.json')

const args = new Set(process.argv.slice(2))
const UPDATE = args.has('--update')
const SKIP_ISSUES = args.has('--skip-issues')

interface Repo {
  id: string
  url: string
  /** head: newest commit; pkg: the tag of the installed version; sha: a fixed commit the content was written against */
  pin: 'head' | { pkg: string } | { sha: string; version: string }
  license: string
}

interface Download {
  id: string
  url: string
  file: string
  license: string
  transform?: (buf: Buffer) => Buffer
}

const REPOS: Repo[] = [
  { id: 'm3ui-vue-docs', url: 'https://github.com/SrWither/m3ui-vue-docs.git', pin: 'head', license: 'none' },
  { id: 'm3ui-vue', url: 'https://github.com/SrWither/m3ui-vue.git', pin: { pkg: '@m3ui-vue/m3ui-vue' }, license: 'MIT' },
  { id: 'm3ui-vue-nuxt', url: 'https://github.com/SrWither/m3ui-vue-nuxt.git', pin: { pkg: '@m3ui-vue/nuxt' }, license: 'MIT' },
  // content/material-web cites this commit (also in content/material-web/tokens.json); moving it means re-checking those cards
  { id: 'material-web', url: 'https://github.com/material-components/material-web.git', pin: { sha: '875a8b6b8827de2efdd51fc0c387c90b9954404a', version: '2.5.0' }, license: 'Apache-2.0' },
]

const DOWNLOADS: Download[] = [
  { id: 'llms.txt', url: 'https://m3ui.dev/llms.txt', file: 'downloads/llms.txt', license: 'none (m3ui-vue-docs)' },
  { id: 'llms-full.txt', url: 'https://m3ui.dev/llms-full.txt', file: 'downloads/llms-full.txt', license: 'none (m3ui-vue-docs)' },
  {
    id: 'material-symbols-metadata',
    url: 'https://fonts.google.com/metadata/icons?key=material_symbols&incomplete=true',
    file: 'downloads/material-symbols-metadata.json',
    license: 'Apache-2.0 (Google Fonts / Material Symbols)',
    // Response starts with the XSSI guard `)]}'`; store clean JSON.
    transform: (buf: Buffer) => {
      const text = buf.toString('utf8').replace(/^\)\]\}'\s*/, '')
      JSON.parse(text)
      return Buffer.from(text, 'utf8')
    },
  },
]

const ISSUE_REPOS = ['SrWither/m3ui-vue', 'SrWither/m3ui-vue-nuxt']

// P1 files from node_modules whose sha256 is recorded in the lock file (diff-api and build-index detect changes).
const PACKAGE_FILES: Record<string, string[]> = {
  '@m3ui-vue/m3ui-vue': ['package.json', 'dist/api.json', 'dist/API.md', 'dist/index.d.ts', 'LICENSE'],
  '@m3ui-vue/nuxt': ['package.json', 'README.md', 'dist/module.mjs', 'dist/module.d.mts', 'dist/runtime/plugin.js', 'LICENSE'],
}

function sha256(buf: Buffer | string): string {
  return createHash('sha256').update(buf as any).digest('hex')
}

function git(cwd: string, ...gitArgs: string[]): string {
  return execFileSync('git', gitArgs, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function readLock(): any {
  if (!existsSync(LOCK_PATH)) return null
  return JSON.parse(readFileSync(LOCK_PATH, 'utf8'))
}

// P1 packages from the tool's own dependencies (pinned versions).
function pkgDir(name: string): string {
  return path.join(TOOL_ROOT, 'node_modules', ...name.split('/'))
}

function installedVersion(name: string): string {
  return JSON.parse(readFileSync(path.join(pkgDir(name), 'package.json'), 'utf8')).version
}

function resolveRemote(repo: Repo): { ref: string; sha: string; version?: string } {
  if (repo.pin === 'head') {
    const out = execFileSync('git', ['ls-remote', repo.url, 'HEAD'], { encoding: 'utf8' })
    return { ref: 'HEAD', sha: out.split(/\s+/)[0]! }
  }
  if ('sha' in repo.pin) return { ref: repo.pin.sha, sha: repo.pin.sha, version: repo.pin.version }
  const version = installedVersion(repo.pin.pkg)
  const tag = `v${version}`
  const out = execFileSync('git', ['ls-remote', repo.url, `refs/tags/${tag}`, `refs/tags/${tag}^{}`], { encoding: 'utf8' })
  const lines = out.trim().split('\n').filter(Boolean).map((l) => l.split(/\s+/)) as string[][]
  // Annotated tag: take the commit (^{}), otherwise the tag itself.
  const peeled = lines.find(([, ref]) => ref?.endsWith('^{}')) ?? lines[0]
  if (!peeled) throw new Error(`${repo.id}: tag ${tag} not found (installed version ${repo.pin.pkg}@${version})`)
  return { ref: `refs/tags/${tag}`, sha: peeled[0]!, version }
}

function checkoutAt(repo: Repo, sha: string): string {
  const dir = path.join(CACHE, repo.id)
  if (existsSync(path.join(dir, '.git'))) {
    try {
      if (git(dir, 'rev-parse', 'HEAD') === sha) {
        console.log(`  ${repo.id}: już przy ${sha.slice(0, 12)}`)
        return dir
      }
    } catch {
      // Corrupted clone: re-clone from scratch.
    }
    rmSync(dir, { recursive: true, force: true })
  }
  mkdirSync(dir, { recursive: true })
  git(dir, 'init', '--quiet')
  git(dir, 'config', 'core.autocrlf', 'false')
  git(dir, 'remote', 'add', 'origin', repo.url)
  git(dir, 'fetch', '--quiet', '--depth', '1', 'origin', sha)
  git(dir, 'checkout', '--quiet', '--detach', 'FETCH_HEAD')
  console.log(`  ${repo.id}: pobrano ${sha.slice(0, 12)}`)
  return dir
}

async function download(entry: Download): Promise<Buffer> {
  const res = await fetch(entry.url, { headers: { 'user-agent': 'm3ui-mcp-fetch-sources' } })
  if (!res.ok) throw new Error(`${entry.id}: HTTP ${res.status} dla ${entry.url}`)
  let buf = Buffer.from(await res.arrayBuffer()) as Buffer
  if (entry.transform) buf = entry.transform(buf)
  return buf
}

function fetchIssues(repo: string): Buffer {
  const out = execFileSync(
    'gh',
    ['issue', 'list', '--repo', repo, '--state', 'all', '--limit', '1000', '--json', 'number,title,state,labels,createdAt,closedAt,url,body'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
  const issues = JSON.parse(out)
    .map((i: any) => ({ ...i, labels: i.labels.map((l: any) => l.name).sort() }))
    .sort((a: any, b: any) => a.number - b.number)
  return Buffer.from(`${JSON.stringify(issues, null, 2)}\n`, 'utf8')
}

async function main(): Promise<void> {
  const prev = readLock()
  if (!prev && !UPDATE) console.log('Brak SOURCES.lock.json: tworzę go (jak przy --update).')
  const update = UPDATE || !prev
  const today = new Date().toISOString().slice(0, 10)
  mkdirSync(path.join(CACHE, 'downloads'), { recursive: true })
  mkdirSync(path.join(CACHE, 'issues'), { recursive: true })

  const lock: any = {
    $comment: 'Generowane przez scripts/fetch-sources.ts. Ręcznie zmieniaj tylko przez --update.',
    lockVersion: 1,
    packages: {},
    repositories: {},
    downloads: {},
    issues: {},
  }
  let drift = false

  console.log('Pakiety (P1, node_modules):')
  for (const [name, files] of Object.entries(PACKAGE_FILES)) {
    const dir = pkgDir(name)
    const entry: any = { version: installedVersion(name), license: 'MIT', files: {} }
    for (const f of files) {
      const p = path.join(dir, ...f.split('/'))
      if (existsSync(p)) entry.files[f] = sha256(readFileSync(p))
    }
    lock.packages[name] = entry
    console.log(`  ${name}@${entry.version}`)
  }

  console.log('Repozytoria (P2, .cache/):')
  for (const repo of REPOS) {
    const old = prev?.repositories?.[repo.id]
    let pin: { ref: string; sha: string; version?: string }
    if (update || !old) pin = resolveRemote(repo)
    else pin = { ref: old.ref, sha: old.sha, version: old.version }
    if (!update && old && repo.pin !== 'head' && 'pkg' in repo.pin) {
      const v = installedVersion(repo.pin.pkg)
      if (old.version !== v) {
        console.warn(`  UWAGA ${repo.id}: lock przypina ${old.version}, zainstalowano ${v}. Uruchom z --update.`)
        drift = true
      }
    }
    const dir = checkoutAt(repo, pin.sha)
    const commitDate = git(dir, 'show', '-s', '--format=%cI', 'HEAD')
    lock.repositories[repo.id] = {
      url: repo.url,
      ref: pin.ref,
      sha: pin.sha,
      ...(pin.version ? { version: pin.version } : {}),
      commitDate,
      fetchedAt: update || !old ? today : old.fetchedAt,
      license: repo.license,
      cachePath: `.cache/${repo.id}`,
    }
  }

  console.log('Pliki z sieci (.cache/downloads/):')
  for (const d of DOWNLOADS) {
    const buf = await download(d)
    const hash = sha256(buf)
    const old = prev?.downloads?.[d.id]
    const target = path.join(CACHE, ...d.file.split('/'))
    if (!update && old && old.sha256 !== hash) {
      console.warn(`  UWAGA ${d.id}: treść zmieniła się od ${old.fetchedAt} (lock ${old.sha256.slice(0, 12)}, teraz ${hash.slice(0, 12)}).`)
      console.warn('    Nowa wersja zapisana obok jako *.new; przyjmij ją przez --update.')
      writeFileSync(`${target}.new`, buf)
      lock.downloads[d.id] = old
      drift = true
      continue
    }
    const tmp = `${target}.tmp`
    writeFileSync(tmp, buf)
    renameSync(tmp, target)
    lock.downloads[d.id] = {
      url: d.url,
      sha256: hash,
      bytes: buf.length,
      fetchedAt: update || !old ? today : old.fetchedAt,
      license: d.license,
      cachePath: `.cache/${d.file}`,
    }
    console.log(`  ${d.id}: ${buf.length} B, sha256 ${hash.slice(0, 12)}`)
  }

  if (SKIP_ISSUES) {
    lock.issues = prev?.issues ?? {}
    console.log('Issues: pominięte (--skip-issues).')
  } else {
    console.log('Issues (gh, .cache/issues/):')
    for (const repo of ISSUE_REPOS) {
      const file = `issues/${repo.split('/')[1]}.json`
      try {
        const buf = fetchIssues(repo)
        writeFileSync(path.join(CACHE, ...file.split('/')), buf)
        const count = JSON.parse(buf.toString('utf8')).length
        // Issues change constantly: record the state, but do not treat changes as drift.
        lock.issues[repo] = { count, sha256: sha256(buf), fetchedAt: today, cachePath: `.cache/${file}` }
        console.log(`  ${repo}: ${count}`)
      } catch (err) {
        console.warn(`  UWAGA ${repo}: nie pobrano issues (${(err as Error).message.split('\n')[0]}).`)
        if (prev?.issues?.[repo]) lock.issues[repo] = prev.issues[repo]
      }
    }
  }

  writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`)
  console.log(`Zapisano ${path.relative(TOOL_ROOT, LOCK_PATH)}`)
  if (drift) {
    console.error('Źródła rozjechały się z lockiem (szczegóły wyżej).')
    process.exitCode = 2
  }
}

main().catch((err: unknown) => {
  console.error(err)
  process.exitCode = 1
})
