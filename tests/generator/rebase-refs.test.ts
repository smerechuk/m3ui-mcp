// rebase-refs: shifting line numbers in references after a file change, and a list of claims to review.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { defaultPaths, TOOL_ROOT } from '../../scripts/build-index.ts'
import { runCheck } from '../../scripts/check-coverage.ts'
import { linesFingerprint } from '../../scripts/coverage/context.ts'
import { carryPins, makeResolver, mapLine, mapRange, parseHunks, rewriteText } from '../../scripts/rebase-refs.ts'
import type { Hunk } from '../../scripts/rebase-refs.ts'

// Old file: 10 lines. New: 2 lines inserted after line 2, line 6 changed, line 9 removed.
const DIFF = '@@ -2,0 +3,2 @@\n+a\n+b\n@@ -6 +8 @@\n-x\n+y\n@@ -9 +10,0 @@\n-z\n'

describe('rebase-refs: line mapping', () => {
  const hunks: Hunk[] = parseHunks(DIFF)

  it('reads git diff -U0 hunk headers', () => {
    expect(hunks).toEqual([
      { oldStart: 2, oldCount: 0, newStart: 3, newCount: 2 },
      { oldStart: 6, oldCount: 1, newStart: 8, newCount: 1 },
      { oldStart: 9, oldCount: 1, newStart: 10, newCount: 0 },
    ])
  })

  it('unchanged lines shift by the insertions, changed ones are marked', () => {
    expect(mapLine(hunks, 1)).toEqual({ line: 1, changed: false })
    expect(mapLine(hunks, 2)).toEqual({ line: 2, changed: false })
    expect(mapLine(hunks, 3)).toEqual({ line: 5, changed: false })
    expect(mapLine(hunks, 6)).toEqual({ line: 8, changed: true })
    expect(mapLine(hunks, 7)).toEqual({ line: 9, changed: false })
    expect(mapLine(hunks, 9).changed).toBe(true)
    expect(mapLine(hunks, 10)).toEqual({ line: 11, changed: false })
  })

  it('range: an insertion inside or a changed line is a change; a whole file stays a whole file', () => {
    expect(mapRange(hunks, 3, 5, 10, 11)).toEqual({ from: 5, to: 7, changed: false })
    expect(mapRange(hunks, 1, 4, 10, 11)).toEqual({ from: 1, to: 6, changed: true })
    expect(mapRange(hunks, 5, 7, 10, 11)).toEqual({ from: 7, to: 9, changed: true })
    expect(mapRange(hunks, 1, 10, 10, 11)).toEqual({ from: 1, to: 11, changed: false })
  })
})

describe('rebase-refs: rewriting text', () => {
  const hunks = parseHunks(DIFF)
  const sources = [
    { id: 'pkg', newPrefix: 'pkg', old: { read: (f: string) => (f === 'src/A.vue' ? 'old' : null) }, now: { read: (f: string) => (f === 'src/A.vue' || f === 'src/New.vue' ? 'new' : null) }, changedFiles: () => [] },
    { id: 'lib@1111111', newPrefix: 'lib@2222222', old: { read: () => 'old' }, now: { read: () => 'old' }, changedFiles: () => [] },
  ]
  // Stubbed diff: file A has the hunks from DIFF and 10 → 11 lines
  const resolve = makeResolver(sources as never, '')

  it('shifts lines, swaps the hash and reports changed, removed and unknown', () => {
    const lookup = (use: { prefix: string; file: string; lines: string | null }) => {
      if (use.prefix === 'pkg' && use.file === 'src/A.vue') {
        const ranges = use.lines!.split(',').map((r) => r.split('-').map(Number))
        const out = ranges.map(([a, b]) => mapRange(hunks, a!, b ?? a!, 10, 11))
        return { status: out.some((m) => m.changed) ? 'changed' as const : 'moved' as const, text: `pkg:src/A.vue:${out.map((m) => (m.from === m.to ? m.from : `${m.from}-${m.to}`)).join(',')}` }
      }
      return resolve(use)
    }
    const text = [
      '- Claim one (source: pkg:src/A.vue:3-5; lib@1111111:CHANGELOG.md).',
      '- Claim two (source: pkg:src/A.vue:6).',
      '- Gone (source: pkg:src/Old.vue:4). See docs@abcdef0:src/x.vue.',
      '- Unknown (source: pkg:src/New.vue:2)',
    ].join('\n')
    const r = rewriteText(text, 'content/components/MA.md', lookup)
    expect(r.text).toContain('pkg:src/A.vue:5-7; lib@2222222:CHANGELOG.md)')
    expect(r.text).toContain('pkg:src/A.vue:8)')
    expect(r.text).toContain('docs@abcdef0:src/x.vue.')
    expect(r.findings.map((f) => [f.line, f.status])).toEqual([[2, 'changed'], [3, 'removed'], [4, 'unknown']])
  })
})

describe('refs.lock.json: fingerprints of cited lines', () => {
  it('the fingerprint depends only on the referenced lines (ignoring trailing spaces and CRLF)', () => {
    const a = 'one\ntwo\nthree\nfour\n'
    expect(linesFingerprint(a, '2-3')).toBe(linesFingerprint('one\r\ntwo  \r\nthree\r\nFOUR\r\n', '2-3'))
    expect(linesFingerprint(a, '2-3')).not.toBe(linesFingerprint('one\ntwo\nTHREE\nfour\n', '2-3'))
    expect(linesFingerprint(a, '1,4')).toBe(linesFingerprint('one\nX\nY\nfour\n', '1,4'))
  })

  it('carryPins moves the fingerprint to the new reference form and does not overwrite an existing one', () => {
    const pins = { 'pkg:src/A.vue:3-5': 'aaa', 'pkg:src/B.vue:1': 'bbb', 'pkg:src/C.vue:2': 'ccc' }
    const out = carryPins(pins, new Map([['pkg:src/A.vue:3-5', 'pkg:src/A.vue:5-7'], ['pkg:src/B.vue:1', 'pkg:src/C.vue:2']]))
    expect(out).toEqual({ 'pkg:src/A.vue:5-7': 'aaa', 'pkg:src/C.vue:2': 'ccc' })
  })

  it('check-coverage reports ref-drift when the code under a reference differs from when it was checked', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pins-'))
    try {
      const paths = defaultPaths()
      fs.copyFileSync(paths.lock, path.join(dir, 'SOURCES.lock.json'))
      const real = JSON.parse(fs.readFileSync(path.join(TOOL_ROOT, 'refs.lock.json'), 'utf8'))
      const key = Object.keys(real.pins).find((k) => k.startsWith('pkg:src/components/MButton.vue:'))!
      fs.writeFileSync(path.join(dir, 'refs.lock.json'), JSON.stringify({ pins: { ...real.pins, [key]: '000000000000' } }))
      const result = runCheck({ ...paths, lock: path.join(dir, 'SOURCES.lock.json') }, { checkData: false })
      const drift = result.issues.filter((i: { code: string }) => i.code === 'ref-drift')
      expect(drift.map((i: { message: string }) => i.message.includes(key))).toEqual([true])
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }, 60000)
})
