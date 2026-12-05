// check-demos: after a library update, new check_template findings in upstream demos show up in tests,
// not only when manually compared with the previous run.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { TOOL_ROOT } from '../../scripts/build-index.ts'

const hasDocs = fs.existsSync(path.join(TOOL_ROOT, '.cache', 'm3ui-vue-docs', 'src', 'pages'))

describe.skipIf(!hasDocs)('check-demos: matches the saved result', () => {
  for (const target of ['vue', 'nuxt']) {
    it(`target ${target}: no new findings compared with scripts/check-demos.baseline.json`, () => {
      const run = spawnSync(process.execPath, ['scripts/check-demos.ts', '--target', target], { cwd: TOOL_ROOT, encoding: 'utf8' })
      expect(run.stdout.split('\n').filter((l) => l.startsWith('  + '))).toEqual([])
      expect(run.status).toBe(0)
    }, 120000)
  }
})
