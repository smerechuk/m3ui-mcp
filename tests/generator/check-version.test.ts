// @ts-nocheck: script tests (without strict type checking)
// check-version: nowa wersja biblioteki wymaga nowej wersji pakietu.
import { describe, expect, it } from 'vitest'
import { versionProblem } from '../../scripts/check-version.ts'

const v = (version, lib, nuxt) => ({ version, libs: { '@m3ui-vue/m3ui-vue': lib, '@m3ui-vue/nuxt': nuxt } })

describe('check-version', () => {
  it('błąd, gdy biblioteka się zmieniła, a wersja pakietu nie', () => {
    const msg = versionProblem(v('0.2.0', '1.11.0', '0.8.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')
    expect(msg).toContain('1.10.2 → 1.11.0')
    expect(msg).toContain('npm version minor')
  })

  it('w porządku, gdy wersja pakietu już podniesiona', () => {
    expect(versionProblem(v('0.3.0', '1.11.0', '0.8.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toBeNull()
  })

  it('w porządku, gdy biblioteki bez zmian (same poprawki treści)', () => {
    expect(versionProblem(v('0.2.0', '1.10.2', '0.7.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toBeNull()
  })

  it('zmiana samego modułu Nuxt też wymaga podniesienia', () => {
    expect(versionProblem(v('0.2.0', '1.10.2', '0.7.1'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toContain('@m3ui-vue/nuxt')
  })
})
