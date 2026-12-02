import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { DYNAMIC_SLOTS } from '../../src/tools/check-template.ts'
import { ROOT } from './helpers.ts'

const componentsDir = path.join(ROOT, 'node_modules/@m3ui-vue/m3ui-vue/src/components')

// Slot names built at runtime (`cell-${key}`, `item-${n}`, forwarded `$slots`) never appear in api.json, so check_template
// needs a hand-written pattern for them. This test finds such components in the installed package, so a library update that
// adds a new one fails here instead of making check_template warn about a valid slot.
const DYNAMIC = /(?::name="`|slots\[`|\[name: `|v-for="\(_, name\) in \$slots")/

describe.skipIf(!fs.existsSync(componentsDir))('check_template: dynamic slots', () => {
  it('every public component with runtime slot names has a DYNAMIC_SLOTS entry', () => {
    const found: string[] = []
    for (const file of fs.readdirSync(componentsDir)) {
      if (!file.endsWith('.vue') || file.startsWith('_')) continue
      if (DYNAMIC.test(fs.readFileSync(path.join(componentsDir, file), 'utf8'))) found.push(file.replace(/\.vue$/, ''))
    }
    // MFlow builds node-<type> and edge-<type> from slots[...]; the others are listed explicitly.
    const missing = found.filter((name) => !(name in DYNAMIC_SLOTS))
    expect(missing, `add these components to DYNAMIC_SLOTS in src/tools/check-template.ts: ${missing.join(', ')}`).toEqual([])
  })

  it('does not keep entries for components that no longer exist', () => {
    const existing = new Set(fs.readdirSync(componentsDir).map((f) => f.replace(/\.vue$/, '')))
    expect(Object.keys(DYNAMIC_SLOTS).filter((name) => !existing.has(name))).toEqual([])
  })
})
