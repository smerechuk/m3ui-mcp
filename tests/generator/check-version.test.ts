// @ts-nocheck: script tests (without strict type checking)
// check-version: a new library version requires a new package version.
import { describe, expect, it } from 'vitest'
import { versionProblem } from '../../scripts/check-version.ts'

const v = (version, lib, nuxt) => ({ version, libs: { '@m3ui-vue/m3ui-vue': lib, '@m3ui-vue/nuxt': nuxt } })

describe('check-version', () => {
  it('error when the library changed but the package version did not', () => {
    const msg = versionProblem(v('0.2.0', '1.11.0', '0.8.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')
    expect(msg).toContain('1.10.2 → 1.11.0')
    expect(msg).toContain('npm version minor')
  })

  it('fine when the package version is already bumped', () => {
    expect(versionProblem(v('0.3.0', '1.11.0', '0.8.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toBeNull()
  })

  it('fine when the libraries are unchanged (content fixes only)', () => {
    expect(versionProblem(v('0.2.0', '1.10.2', '0.7.0'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toBeNull()
  })

  it('a change in the Nuxt module alone also requires a bump', () => {
    expect(versionProblem(v('0.2.0', '1.10.2', '0.7.1'), v('0.2.0', '1.10.2', '0.7.0'), 'v0.2.0')).toContain('@m3ui-vue/nuxt')
  })
})
