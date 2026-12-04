#!/usr/bin/env node
// check-version.ts: the package version has to move when the knowledge base moves to a new library release.
//
// Compares package.json with the one at the last `v*` tag reachable from HEAD. When @m3ui-vue/m3ui-vue or
// @m3ui-vue/nuxt changed since that tag but the version is still the tagged one, it fails: run
// `npm version minor --no-git-tag-version`, commit, then tag `v<version>`. Content-only fixes take a patch version;
// that one is not enforced (every content commit after a tag would fail). Without git or a tag it passes.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { TOOL_ROOT } from './build-index.ts'

const LIBS = ['@m3ui-vue/m3ui-vue', '@m3ui-vue/nuxt'] as const

interface PkgVersions { version: string; libs: Record<string, string> }

function versionsOf(pkg: any): PkgVersions {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }
  const libs: Record<string, string> = {}
  for (const name of LIBS) libs[name] = String(deps[name] ?? '').replace(/^[\^~]/, '')
  return { version: String(pkg.version ?? ''), libs }
}

/** What is wrong with the current versions against the last release, or null. */
export function versionProblem(current: PkgVersions, released: PkgVersions, tag: string): string | null {
  const moved = LIBS.filter((n) => current.libs[n] !== released.libs[n])
  if (!moved.length || current.version !== released.version) return null
  const list = moved.map((n) => `${n} ${released.libs[n] || '(none)'} → ${current.libs[n] || '(none)'}`).join(', ')
  return `${list} since ${tag}, but the package version is still ${current.version}: run npm version minor --no-git-tag-version, commit, then tag v<new version>`
}

function git(args: string[]): string | null {
  const r = spawnSync('git', args, { cwd: TOOL_ROOT, encoding: 'utf8' })
  return r.status === 0 ? r.stdout.trim() : null
}

function main(): number {
  const current = versionsOf(JSON.parse(fs.readFileSync(path.join(TOOL_ROOT, 'package.json'), 'utf8')))
  const tag = git(['describe', '--tags', '--abbrev=0', '--match', 'v*'])
  if (!tag) return 0
  const text = git(['show', `${tag}:package.json`])
  if (!text) return 0
  const problem = versionProblem(current, versionsOf(JSON.parse(text)), tag)
  if (!problem) return 0
  console.error(`check-version: ${problem}`)
  return 1
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href) process.exit(main())
