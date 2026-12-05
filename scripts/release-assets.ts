#!/usr/bin/env node
// release-assets.ts: attaches the downloaded files of the lock (llms.txt, llms-full.txt, the icon metadata) to the
// GitHub release v<package version>, so `fetch-sources` on another computer can restore exactly the locked content
// after the live files have moved on. Run it after tagging and creating the release; it needs `gh` logged in.
//
//   npm run release-assets

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { TOOL_ROOT } from './build-index.ts'

/** Locked downloads whose local file is missing or differs from the lock: they must not be published. */
export function mismatched(downloads: Record<string, { sha256: string; cachePath: string }>, read: (p: string) => Buffer | null): string[] {
  return Object.entries(downloads)
    .filter(([, d]) => {
      const buf = read(d.cachePath)
      return !buf || createHash('sha256').update(buf).digest('hex') !== d.sha256
    })
    .map(([id]) => id)
}

function main(): number {
  const lock = JSON.parse(readFileSync(path.join(TOOL_ROOT, 'SOURCES.lock.json'), 'utf8'))
  const version = JSON.parse(readFileSync(path.join(TOOL_ROOT, 'package.json'), 'utf8')).version
  const read = (p: string) => {
    const abs = path.join(TOOL_ROOT, ...p.split('/'))
    return existsSync(abs) ? readFileSync(abs) : null
  }
  const bad = mismatched(lock.downloads, read)
  if (bad.length) {
    console.error(`release-assets: ${bad.join(', ')} in .cache/ differ from SOURCES.lock.json; run npm run fetch-sources first`)
    return 1
  }
  const files = Object.values(lock.downloads).map((d: any) => path.join(TOOL_ROOT, ...d.cachePath.split('/')))
  execFileSync('gh', ['release', 'upload', `v${version}`, ...files, '--clobber'], { cwd: TOOL_ROOT, stdio: 'inherit' })
  console.log(`release-assets: ${files.length} files attached to v${version}`)
  return 0
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href) process.exit(main())
