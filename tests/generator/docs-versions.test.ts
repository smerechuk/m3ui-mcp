// Versions and instructions: the numbers written in README and gaps.md must match the installed packages, and instructions
// for updating must point to commands that exist (this used to be fixed by hand for every version).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { TOOL_ROOT } from '../../scripts/build-index.ts'

const read = (f: string) => fs.readFileSync(path.join(TOOL_ROOT, f), 'utf8')
const lock = JSON.parse(read('SOURCES.lock.json'))
const lib = lock.packages['@m3ui-vue/m3ui-vue'].version as string
const nuxt = lock.packages['@m3ui-vue/nuxt'].version as string

describe('docs match the versions from SOURCES.lock.json', () => {
  it('README states the versions of both packages', () => {
    const intro = read('README.md').split('\n').find((l) => l.includes('knowledge base for'))!
    expect(intro).toContain(`\`@m3ui-vue/m3ui-vue\` (${lib})`)
    expect(intro).toContain(`\`@m3ui-vue/nuxt\` (${nuxt})`)
  })

  it('README badges and the "What\'s inside" counts match the packages and data/manifest.json', () => {
    const readme = read('README.md')
    expect(readme).toContain(`m3ui--vue-${lib}-`)
    expect(readme).toContain(`nuxt-${nuxt}-`)
    const { counts } = JSON.parse(read('data/manifest.json'))
    const inside = readme.split('## What\'s inside')[1]!.split('\n### ')[0]!
    for (const [row, key] of [['Components', 'components'], ['Recipes', 'recipes'], ['Examples', 'examples'], ['Guidelines', 'guidelines'],
      ['Icons', 'icons'], ['Types and tokens', 'types']] as const) {
      const line = inside.split('\n').find((l) => l.startsWith(`| ${row} |`))!
      expect(line, row).toMatch(new RegExp(`\\b${counts[key]}\\b`))
    }
  })

  it('the gaps.md heading and intro mention the current version', () => {
    const [heading, , intro] = read('content/gaps.md').split('\n')
    expect(heading).toBe(`# Gaps and limitations of \`@m3ui-vue/m3ui-vue\` ${lib}`)
    expect(intro).toContain(`${lib} (and \`@m3ui-vue/nuxt\` ${nuxt})`)
  })

  it('instructions use existing npm commands and have no outdated flags', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts)
    for (const file of ['README.md', 'AUDIT_PROMPT.md']) {
      const text = read(file)
      expect(text).not.toContain('--experimental-strip-types')
      for (const m of text.matchAll(/npm run ([\w:-]+)/g)) expect(scripts, `${file}: npm run ${m[1]}`).toContain(m[1])
      for (const m of text.matchAll(/scripts\/([\w-]+\.ts)/g)) expect(fs.existsSync(path.join(TOOL_ROOT, 'scripts', m[1]!)), `${file}: scripts/${m[1]}`).toBe(true)
    }
  })
})

describe('check-coverage: card language', () => {
  it('non-English headings, code comments and examples are errors; UI strings only in locale demos', async () => {
    const { checkLanguage } = await import('../../scripts/check-coverage.ts')
    const errors: number[] = []
    const report = { error: (_c: string, _f: string | null, line: number | null) => { errors.push(line!) } }
    const body = [
      '## Usage', // 1
      '```ts', // 2
      "toast.show('Änderungen gespeichert') // shows a toast", // 3
      '// Formular prüfen', // 4
      'const url = "https://m3ui.dev" // ok', // 5
      '```', // 6
      '## Übersicht', // 7
    ].join('\n')
    checkLanguage(report, 'components/MButton.md', body, 1)
    expect(errors).toEqual([3, 4, 7])
    errors.length = 0
    checkLanguage(report, 'content\\recipes\\app-locale.md', body, 1)
    expect(errors).toEqual([4, 7])
  })
})
