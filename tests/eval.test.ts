import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { Store } from '../src/data.ts'
import { SearchEngine } from '../src/search.ts'
import type { SearchKind } from '../src/types.ts'

interface EvalQuestion {
  id: string
  lang: 'pl' | 'en'
  query: string
  kind?: SearchKind | null
  expected: string[]
}

interface EvalFile {
  schemaVersion: number
  questions: EvalQuestion[]
}

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const EVAL_PATH = path.join(ROOT, 'tests', 'eval.json')
const DATA_DIR = path.join(ROOT, 'data')

const TOP1_THRESHOLD = 0.7
const TOP3_THRESHOLD = 0.9

describe('ewaluacja wyszukiwania (tests/eval.json)', () => {
  const evalFile = JSON.parse(fs.readFileSync(EVAL_PATH, 'utf8')) as EvalFile
  const questions = evalFile.questions

  it('zestaw ewaluacyjny spełnia wymagania ilościowe i językowe (bez zapytań o migrację Nuxt UI)', () => {
    expect(questions.length).toBeGreaterThanOrEqual(64)
    const polishCount = questions.filter((q) => q.lang === 'pl').length
    expect(polishCount).toBeGreaterThanOrEqual(Math.ceil(questions.length / 2))
    for (const q of questions) {
      expect(q.expected.length, `pytanie ${q.id} musi mieć oczekiwane trafienia`).toBeGreaterThan(0)
      expect(q.query, `pytanie ${q.id} nie może dotyczyć migracji z U* Nuxt UI`).not.toMatch(/\bU[A-Z]\w*\b/)
    }
  })

  it('osiąga progi top-1 >= 70% i top-3 >= 90% na prawdziwym indeksie data/', () => {
    const engine = new SearchEngine(new Store({ dataDir: DATA_DIR }))
    let top1Hits = 0
    let top3Hits = 0
    const missedTop1: string[] = []
    const missedTop3: string[] = []

    for (const q of questions) {
      const hits = engine.search(q.query, {
        ...(q.kind ? { kind: q.kind } : {}),
        limit: 10,
      })
      const matches = (index: number) => {
        const hit = hits[index]
        return hit !== undefined && (q.expected.includes(hit.id) || q.expected.includes(hit.name))
      }
      const isTop1 = matches(0)
      const isTop3 = matches(0) || matches(1) || matches(2)
      if (isTop1) top1Hits++
      else missedTop1.push(`${q.id} ("${q.query}") -> got [${hits.slice(0, 3).map((h) => h.id).join(', ')}], expected [${q.expected.join(', ')}]`)

      if (isTop3) top3Hits++
      else missedTop3.push(`${q.id} ("${q.query}") -> got [${hits.slice(0, 5).map((h) => h.id).join(', ')}], expected [${q.expected.join(', ')}]`)
    }

    const total = questions.length
    const polishQuestions = questions.filter((q) => q.lang === 'pl').length
    const top1Rate = top1Hits / total
    const top3Rate = top3Hits / total

    const summary = [
      `Eval summary: total=${total}, polish=${polishQuestions}`,
      `top1=${top1Hits}/${total} (${(top1Rate * 100).toFixed(1)}%, threshold ${(TOP1_THRESHOLD * 100).toFixed(0)}%)`,
      `top3=${top3Hits}/${total} (${(top3Rate * 100).toFixed(1)}%, threshold ${(TOP3_THRESHOLD * 100).toFixed(0)}%)`,
      missedTop1.length ? `Missed top-1 (${missedTop1.length}):\n  ${missedTop1.join('\n  ')}` : 'Missed top-1: none',
      missedTop3.length ? `Missed top-3 (${missedTop3.length}):\n  ${missedTop3.join('\n  ')}` : 'Missed top-3: none',
    ].join('\n')

    console.info(summary)

    expect(top1Rate, summary).toBeGreaterThanOrEqual(TOP1_THRESHOLD)
    expect(top3Rate, summary).toBeGreaterThanOrEqual(TOP3_THRESHOLD)
  })
})
