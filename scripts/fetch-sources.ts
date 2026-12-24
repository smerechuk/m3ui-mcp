#!/usr/bin/env node
// Fetches P2 sources into .cache/ (outside git) and records them in SOURCES.lock.json.
//
// Usage (from the m3ui-mcp root):
//   node scripts/fetch-sources.ts            restores the state of SOURCES.lock.json and does not change the lock:
//                                             repositories at the pinned SHA; a downloaded file (llms*.txt, icons)
//                                             whose live content no longer matches the lock's sha256 is taken from a
//                                             copy attached to a GitHub release of this repository (npm run
//                                             release-assets), checked against the same sha256
//   node scripts/fetch-sources.ts --update   pins new SHAs (tag matching the installed package version; for the docs,
//                                             the last commit before the next library release, or HEAD when the
//                                             installed version is the newest) and records new sha256 of the downloads
//   --docs-sha=<sha>                          with --update: pin the docs to this commit instead
//   --skip-issues                             skip fetching issues via `gh` (e.g. without login)
//
// Network is used exclusively here (quality rule 8). Downloaded files are data: nothing from them is executed.
// The m3ui-vue-docs clone has no license: it stays in .cache/ and is not written to data/ or committed
// (exception: the demos in the cards of draft-cards.ts, see THIRD_PARTY_NOTICES.md).

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const TOOL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = path.join(TOOL_ROOT, '.cache')
const LOCK_PATH = path.join(TOOL_ROOT, 'SOURCES.lock.json')

const args = new Set(process.argv.slice(2))
const UPDATE = args.has('--update')
const SKIP_ISSUES = args.has('--skip-issues')
const DOCS_SHA = process.argv.slice(2).find((a) => a.startsWith('--docs-sha='))?.slice('--docs-sha='.length)
/** The repository whose releases carry copies of the downloads (npm run release-assets) */
const SNAPSHOT_REPO = 'smerechuk/m3ui-mcp'

interface Repo {
  id: string
  url: string
  /**
   * docs: the docs as they were for the installed library version (see docsCommit); pkg: the tag of the installed
   * version; sha: a fixed commit the content was written against
   */
  pin: { docs: string; api: string } | { pkg: string } | { sha: string; version: string }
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
  { id: 'm3ui-vue-docs', url: 'https://github.com/m3ui-vue/m3ui-vue-docs.git', pin: { docs: '@m3ui-vue/m3ui-vue', api: 'https://api.github.com/repos/m3ui-vue/m3ui-vue-docs' }, license: 'none' },
  { id: 'm3ui-vue', url: 'https://github.com/m3ui-vue/m3ui-vue.git', pin: { pkg: '@m3ui-vue/m3ui-vue' }, license: 'MIT' },
  { id: 'm3ui-vue-nuxt', url: 'https://github.com/m3ui-vue/m3ui-vue-nuxt.git', pin: { pkg: '@m3ui-vue/nuxt' }, license: 'MIT' },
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

const ISSUE_REPOS = ['m3ui-vue/m3ui-vue', 'm3ui-vue/m3ui-vue-nuxt']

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

type Fetch = (url: string, init?: RequestInit) => Promise<Response>
const UA = { 'user-agent': 'm3ui-mcp-fetch-sources' }

/**
 * Publish time of the first version released after `version` (npm's `time` map), or null when `version` is the
 * newest. The docs written for `version` are the commits before that moment; later ones document the next release.
 */
export function nextReleaseTime(times: Record<string, string>, version: string): string | null {
  const own = times[version]
  if (!own) return null
  const later = Object.entries(times)
    .filter(([v, t]) => v !== 'created' && v !== 'modified' && !v.includes('-') && t > own)
    .map(([, t]) => t)
    .sort()
  return later[0] ?? null
}

/** The docs commit for the installed library version: --docs-sha, else the last commit before the next release, else HEAD. */
async function docsCommit(repo: Repo, pin: { docs: string; api: string }, fetchImpl: Fetch = fetch): Promise<{ ref: string; sha: string }> {
  if (DOCS_SHA) return { ref: DOCS_SHA, sha: DOCS_SHA }
  const version = installedVersion(pin.docs)
  const res = await fetchImpl(`https://registry.npmjs.org/${pin.docs.replace('/', '%2F')}`, { headers: UA })
  if (!res.ok) throw new Error(`${repo.id}: npm registry HTTP ${res.status} for ${pin.docs}`)
  const until = nextReleaseTime((await res.json() as any).time ?? {}, version)
  if (!until) {
    const out = execFileSync('git', ['ls-remote', repo.url, 'HEAD'], { encoding: 'utf8' })
    return { ref: 'HEAD', sha: out.split(/\s+/)[0]! }
  }
  const commits = await fetchImpl(`${pin.api}/commits?until=${encodeURIComponent(until)}&per_page=1`, { headers: UA, redirect: 'follow' })
  if (!commits.ok) throw new Error(`${repo.id}: GitHub HTTP ${commits.status} (pin by hand with --docs-sha=<sha>)`)
  const sha = (await commits.json() as any)[0]?.sha
  if (!sha) throw new Error(`${repo.id}: no commit before ${until} (pin by hand with --docs-sha=<sha>)`)
  console.log(`  ${repo.id}: ${pin.docs}@${version} is followed by a release at ${until}: docs before it`)
  return { ref: `before ${until}`, sha }
}

async function resolveRemote(repo: Repo): Promise<{ ref: string; sha: string; version?: string }> {
  if ('docs' in repo.pin) return docsCommit(repo, repo.pin)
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
        console.log(`  ${repo.id}: already at ${sha.slice(0, 12)}`)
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
  console.log(`  ${repo.id}: fetched ${sha.slice(0, 12)}`)
  return dir
}

async function download(entry: Download, fetchImpl: Fetch = fetch): Promise<Buffer> {
  const res = await fetchImpl(entry.url, { headers: UA })
  if (!res.ok) throw new Error(`${entry.id}: HTTP ${res.status} for ${entry.url}`)
  let buf = Buffer.from(await res.arrayBuffer()) as Buffer
  if (entry.transform) buf = entry.transform(buf)
  return buf
}

/**
 * A copy of a download with the given sha256 from the releases of SNAPSHOT_REPO (newest first), or null. The live file
 * changes whenever the site or Google does; the copies keep the content a lock was written against reachable.
 */
export async function snapshotFromReleases(fileName: string, wanted: string, fetchImpl: Fetch = fetch, repo = SNAPSHOT_REPO): Promise<Buffer | null> {
  const res = await fetchImpl(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers: UA })
  if (!res.ok) return null
  for (const release of (await res.json()) as any[]) {
    const asset = (release.assets ?? []).find((a: any) => a.name === fileName)
    if (!asset) continue
    const file = await fetchImpl(asset.browser_download_url, { headers: UA, redirect: 'follow' })
    if (!file.ok) continue
    const buf = Buffer.from(await file.arrayBuffer()) as Buffer
    if (sha256(buf) === wanted) return buf
  }
  return null
}

function fetchIssues(repo: string): Buffer {
  const out = execFileSync(
    'gh',
    ['issue', 'list', '--repo', repo, '--state', 'all', '--limit', '1000', '--json', 'number,title,state,labels,createdAt,closedAt,url,body'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
  const issues = JSON.parse(out)
    // Line endings as GitHub stores them differ by how an issue was written: one form, so the hash means the content
    .map((i: any) => ({ ...i, body: String(i.body ?? '').replace(/\r\n?/g, '\n'), labels: i.labels.map((l: any) => l.name).sort() }))
    .sort((a: any, b: any) => a.number - b.number)
  return Buffer.from(`${JSON.stringify(issues, null, 2)}\n`, 'utf8')
}

async function main(): Promise<void> {
  const prev = readLock()
  if (!prev && !UPDATE) console.log('No SOURCES.lock.json: creating it (as with --update).')
  const update = UPDATE || !prev
  const today = new Date().toISOString().slice(0, 10)
  mkdirSync(path.join(CACHE, 'downloads'), { recursive: true })
  mkdirSync(path.join(CACHE, 'issues'), { recursive: true })

  const lock: any = {
    $comment: 'Generated by scripts/fetch-sources.ts. Change it only with --update.',
    lockVersion: 1,
    packages: {},
    repositories: {},
    downloads: {},
    issues: {},
  }
  let drift = false

  console.log('Packages (P1, node_modules):')
  for (const [name, files] of Object.entries(PACKAGE_FILES)) {
    const dir = pkgDir(name)
    const entry: any = { version: installedVersion(name), license: 'MIT', files: {} }
    for (const f of files) {
      const p = path.join(dir, ...f.split('/'))
      if (existsSync(p)) entry.files[f] = sha256(readFileSync(p))
    }
    lock.packages[name] = entry
    const old = prev?.packages?.[name]
    if (!update && old && JSON.stringify(old) !== JSON.stringify(entry)) {
      console.warn(`  WARNING ${name}@${entry.version}: files differ from the lock (${old.version}); run npm ci or --update.`)
      drift = true
    } else console.log(`  ${name}@${entry.version}`)
  }

  console.log('Repositories (P2, .cache/):')
  for (const repo of REPOS) {
    const old = prev?.repositories?.[repo.id]
    let pin: { ref: string; sha: string; version?: string }
    if (update || !old) pin = await resolveRemote(repo)
    else pin = { ref: old.ref, sha: old.sha, version: old.version }
    if (!update && old && 'pkg' in repo.pin) {
      const v = installedVersion(repo.pin.pkg)
      if (old.version !== v) {
        console.warn(`  WARNING ${repo.id}: the lock pins ${old.version}, installed ${v}. Run with --update.`)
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

  console.log('Files from the web (.cache/downloads/):')
  for (const d of DOWNLOADS) {
    const old = prev?.downloads?.[d.id]
    const target = path.join(CACHE, ...d.file.split('/'))
    // Already the locked content: nothing to fetch
    if (!update && old && existsSync(target) && sha256(readFileSync(target)) === old.sha256) {
      lock.downloads[d.id] = old
      console.log(`  ${d.id}: matches the lock`)
      continue
    }
    let buf = await download(d)
    let hash = sha256(buf)
    let from = 'from the web'
    if (!update && old && old.sha256 !== hash) {
      const copy = await snapshotFromReleases(path.basename(d.file), old.sha256)
      if (copy) {
        buf = copy
        hash = old.sha256
        from = `from a ${SNAPSHOT_REPO} release (newer content is online; accept it with --update)`
      } else {
        console.warn(`  WARNING ${d.id}: content changed since ${old.fetchedAt} (lock ${old.sha256.slice(0, 12)}, now ${hash.slice(0, 12)}), and no ${SNAPSHOT_REPO} release has the locked copy.`)
        console.warn('    New version saved alongside as *.new; accept it with --update (or attach a copy: npm run release-assets).')
        writeFileSync(`${target}.new`, buf)
        lock.downloads[d.id] = old
        drift = true
        continue
      }
    }
    const tmp = `${target}.tmp`
    writeFileSync(tmp, buf)
    renameSync(tmp, target)
    lock.downloads[d.id] = update || !old
      ? { url: d.url, sha256: hash, bytes: buf.length, fetchedAt: today, license: d.license, cachePath: `.cache/${d.file}` }
      : old
    console.log(`  ${d.id}: ${buf.length} B, sha256 ${hash.slice(0, 12)}, ${from}`)
  }

  if (SKIP_ISSUES) {
    lock.issues = prev?.issues ?? {}
    console.log('Issues: skipped (--skip-issues).')
  } else {
    console.log('Issues (gh, .cache/issues/):')
    for (const repo of ISSUE_REPOS) {
      const file = `issues/${repo.split('/')[1]}.json`
      try {
        const buf = fetchIssues(repo)
        writeFileSync(path.join(CACHE, ...file.split('/')), buf)
        const count = JSON.parse(buf.toString('utf8')).length
        // Issues change constantly: recorded on --update only, and never treated as drift
        lock.issues[repo] = update || !prev?.issues?.[repo]
          ? { count, sha256: sha256(buf), fetchedAt: today, cachePath: `.cache/${file}` }
          : prev.issues[repo]
        console.log(`  ${repo}: ${count}`)
      } catch (err) {
        console.warn(`  WARNING ${repo}: issues not fetched (${(err as Error).message.split('\n')[0]}).`)
        if (prev?.issues?.[repo]) lock.issues[repo] = prev.issues[repo]
      }
    }
  }

  // Without --update the lock is the input, not an output: restoring the sources never changes it
  if (update) {
    writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`)
    console.log(`Saved ${path.relative(TOOL_ROOT, LOCK_PATH)}`)
  }
  if (drift) {
    console.error('Sources drifted from the lock (details above).')
    process.exitCode = 2
  }
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href) {
  main().catch((err: unknown) => {
    console.error(err)
    process.exitCode = 1
  })
}
