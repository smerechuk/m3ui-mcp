// @ts-nocheck: script tests (without strict type checking)
// fetch-sources: dokumentacja z chwili wydania biblioteki i kopie plików z wydań GitHub (podstawiony fetch).
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { nextReleaseTime, snapshotFromReleases } from '../../scripts/fetch-sources.ts'
import { mismatched } from '../../scripts/release-assets.ts'

const sha = (s) => createHash('sha256').update(Buffer.from(s)).digest('hex')
const json = (v) => ({ ok: true, json: async () => v })
const body = (s) => ({ ok: true, arrayBuffer: async () => new TextEncoder().encode(s).buffer })

describe('nextReleaseTime', () => {
  const times = {
    created: '2026-11-01T00:00:00Z',
    modified: '2026-12-05T07:10:00Z',
    '1.11.0': '2026-12-04T18:49:49Z',
    '1.12.0-beta.1': '2026-12-04T20:00:00Z',
    '1.11.1': '2026-12-05T01:38:15Z',
    '1.12.0': '2026-12-05T02:25:38Z',
  }
  it('zwraca czas pierwszego późniejszego wydania (bez wersji przedpremierowych)', () => {
    expect(nextReleaseTime(times, '1.11.0')).toBe('2026-12-05T01:38:15Z')
    expect(nextReleaseTime(times, '1.11.1')).toBe('2026-12-05T02:25:38Z')
  })
  it('null dla najnowszej wersji (wtedy HEAD) i dla nieznanej', () => {
    expect(nextReleaseTime(times, '1.12.0')).toBeNull()
    expect(nextReleaseTime(times, '9.9.9')).toBeNull()
  })
})

describe('snapshotFromReleases', () => {
  const releases = [
    { assets: [{ name: 'llms.txt', browser_download_url: 'u/new' }] },
    { assets: [{ name: 'other.txt', browser_download_url: 'u/x' }] },
    { assets: [{ name: 'llms.txt', browser_download_url: 'u/old' }] },
  ]
  const fake = (files) => async (url) => (url.includes('/releases?') ? json(releases) : files[url] ? body(files[url]) : { ok: false })

  it('bierze kopię, której sha256 zgadza się z lockiem, nawet ze starszego wydania', async () => {
    const buf = await snapshotFromReleases('llms.txt', sha('stara treść'), fake({ 'u/new': 'nowa treść', 'u/old': 'stara treść' }), 'o/r')
    expect(buf?.toString()).toBe('stara treść')
  })
  it('null, gdy żadna kopia nie pasuje albo API nie odpowiada', async () => {
    expect(await snapshotFromReleases('llms.txt', sha('inna'), fake({ 'u/new': 'nowa treść', 'u/old': 'stara treść' }), 'o/r')).toBeNull()
    expect(await snapshotFromReleases('llms.txt', sha('x'), async () => ({ ok: false }), 'o/r')).toBeNull()
  })
})

describe('release-assets', () => {
  it('nie publikuje plików niezgodnych z lockiem ani brakujących', () => {
    const downloads = { a: { sha256: sha('A'), cachePath: 'a' }, b: { sha256: sha('B'), cachePath: 'b' }, c: { sha256: sha('C'), cachePath: 'c' } }
    const files = { a: Buffer.from('A'), b: Buffer.from('zmienione') }
    expect(mismatched(downloads, (p) => files[p] ?? null)).toEqual(['b', 'c'])
  })
})
