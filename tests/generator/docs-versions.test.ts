// Wersje i instrukcje: liczby wpisane w README i gaps.md muszą odpowiadać zainstalowanym pakietom, a instrukcje
// aktualizacji wskazywać polecenia, które istnieją (to było ręczne poprawianie przy każdej wersji).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { TOOL_ROOT } from '../../scripts/build-index.ts'

const read = (f: string) => fs.readFileSync(path.join(TOOL_ROOT, f), 'utf8')
const lock = JSON.parse(read('SOURCES.lock.json'))
const lib = lock.packages['@m3ui-vue/m3ui-vue'].version as string
const nuxt = lock.packages['@m3ui-vue/nuxt'].version as string

describe('dokumentacja zgodna z wersjami z SOURCES.lock.json', () => {
  it('README podaje wersje obu pakietów', () => {
    const intro = read('README.md').split('\n').find((l) => l.includes('knowledge base for'))!
    expect(intro).toContain(`\`@m3ui-vue/m3ui-vue\` (${lib})`)
    expect(intro).toContain(`\`@m3ui-vue/nuxt\` (${nuxt})`)
  })

  it('nagłówek i wstęp gaps.md mówią o bieżącej wersji', () => {
    const [heading, , intro] = read('content/gaps.md').split('\n')
    expect(heading).toBe(`# Gaps and limitations of \`@m3ui-vue/m3ui-vue\` ${lib}`)
    expect(intro).toContain(`${lib} (and \`@m3ui-vue/nuxt\` ${nuxt})`)
  })

  it('instrukcje używają istniejących poleceń npm i nie mają przestarzałych flag', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts)
    for (const file of ['README.md', 'AUDIT_PROMPT.md']) {
      const text = read(file)
      expect(text).not.toContain('--experimental-strip-types')
      for (const m of text.matchAll(/npm run ([\w:-]+)/g)) expect(scripts, `${file}: npm run ${m[1]}`).toContain(m[1])
      for (const m of text.matchAll(/scripts\/([\w-]+\.ts)/g)) expect(fs.existsSync(path.join(TOOL_ROOT, 'scripts', m[1]!)), `${file}: scripts/${m[1]}`).toBe(true)
    }
  })
})

describe('check-coverage: język kart', () => {
  it('polski w komentarzu kodu lub nagłówku to błąd, w tekstach UI nie', async () => {
    const { checkLanguage } = await import('../../scripts/check-coverage.ts')
    const errors: number[] = []
    const report = { error: (_c: string, _f: string | null, line: number | null) => { errors.push(line!) } }
    const body = [
      '## Usage', // 1
      '```ts', // 2
      "toast.show('Zapisano zmiany') // shows a toast", // 3
      '// wyślij formularz', // 4
      'const url = "https://m3ui.dev" // ok', // 5
      '```', // 6
      '## Przykłady', // 7
    ].join('\n')
    checkLanguage(report, 'x.md', body, 1)
    expect(errors).toEqual([4, 7])
  })
})
