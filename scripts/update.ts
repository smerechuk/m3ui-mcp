#!/usr/bin/env node
// update.ts: the mechanical part of moving to a new @m3ui-vue/m3ui-vue or @m3ui-vue/nuxt release, in one command.
//
//   npm install @m3ui-vue/m3ui-vue@<new> @m3ui-vue/nuxt@<new>
//   npm run update
//
// Steps: fetch-sources --update (new tags and docs, SOURCES.lock.json) → rebase-refs (line references in the cards and
// in src/ follow the code; refs.lock.json keeps the old fingerprints) → diff-api (API changes against data/) →
// build-index → check-coverage → check-demos for both targets. The checks do not stop the run: what they report is the
// review list. At the end it prints what to read, in order. Nothing here judges a claim; see README, "Update procedure".

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { TOOL_ROOT } from './build-index.ts'

interface Step { name: string; args: string[]; review?: string }

const STEPS: Step[] = [
  { name: 'fetch-sources', args: ['scripts/fetch-sources.ts', '--update'] },
  { name: 'rebase-refs', args: ['scripts/rebase-refs.ts'], review: '.cache/rebase-refs.md: claims whose cited code changed, files no card cites' },
  { name: 'diff-api', args: ['scripts/diff-api.ts'], review: 'the diff-api output above: new, removed and changed API, with the cards to update' },
  { name: 'build-index', args: ['scripts/build-index.ts'] },
  { name: 'check-coverage', args: ['scripts/check-coverage.ts', '--quiet'], review: 'check-coverage errors: missing cards, dead references, "ref-drift" (then npm run check-coverage -- --pin-refs)' },
  { name: 'check-demos (vue)', args: ['scripts/check-demos.ts', '--target', 'vue'], review: 'new check-demos findings (vue): then --update-baseline' },
  { name: 'check-demos (nuxt)', args: ['scripts/check-demos.ts', '--target', 'nuxt'], review: 'new check-demos findings (nuxt): then --update-baseline' },
]

function main(): number {
  const failed: Step[] = []
  for (const step of STEPS) {
    console.log(`\n━━ ${step.name} ━━`)
    const run = spawnSync(process.execPath, step.args, { cwd: TOOL_ROOT, stdio: 'inherit' })
    if (run.status !== 0) {
      // fetch-sources and build-index must succeed: the rest would read stale sources
      if (!step.review) {
        console.error(`update: ${step.name} failed (exit ${run.status}); fix it and run npm run update again`)
        return 1
      }
      failed.push(step)
    }
  }
  console.log('\n━━ To review ━━')
  console.log('1. CHANGELOG entries of the new releases (.cache/m3ui-vue/CHANGELOG.md): behaviour that api.json cannot show')
  const always = STEPS.filter((s) => s.name === 'rebase-refs' || s.name === 'diff-api')
  let n = 2
  for (const s of [...always, ...failed.filter((s) => !always.includes(s))]) console.log(`${n++}. ${s.review}`)
  console.log(`${n}. content/gaps.md and the recipes: limitations the new version may have removed`)
  console.log(`\nThen: npm version minor --no-git-tag-version (a new library release is a new minor version of this package),`)
  console.log(`npm run verify (README, "Update procedure" lists what each check means), commit, tag v<new version>, push,`)
  console.log(`gh release create v<new version>, npm run release-assets, npm publish.`)
  return 0
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href) process.exit(main())
