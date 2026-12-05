import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createContext } from '../../src/create-server.ts'
import type { Context } from '../../src/tool.ts'
import { runTool } from '../../src/tool.ts'
import type { AnyTool } from '../../src/tools/index.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(here, '../..')
export const FIXTURE_DATA = path.join(ROOT, 'tests/fixtures/data')
export const FIXTURE_CACHE = path.join(ROOT, 'tests/fixtures/cache')
const REAL_DATA = path.join(ROOT, 'data')

const hasRealData = fs.existsSync(path.join(REAL_DATA, 'components.json')) && fs.existsSync(path.join(REAL_DATA, 'search-index.json'))

export interface Dataset {
  label: string
  dataDir: string
  cacheDir: string
}

/** Fixtures always; the real data/ only when it exists (after `npm run build-index`). */
export const datasets: Dataset[] = [
  { label: 'fixtures', dataDir: FIXTURE_DATA, cacheDir: FIXTURE_CACHE },
  ...(hasRealData ? [{ label: 'real data', dataDir: REAL_DATA, cacheDir: path.join(ROOT, '.cache') }] : []),
]

export function ctxFor(ds: Dataset): Context {
  return createContext({ dataDir: ds.dataDir, cacheDir: ds.cacheDir })
}

export function call(tool: AnyTool, args: Record<string, unknown>, ctx: Context) {
  const result = runTool(tool, args, ctx)
  // data: structuredContent, what a client receives next to the text (any: each test reads its own tool's fields)
  return {
    text: result.content.map((c) => c.text).join('\n'),
    isError: result.isError === true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: result.structuredContent as any,
    code: (result._meta as { errorCode?: string } | undefined)?.errorCode ?? null,
  }
}

/** Copy of fixtures in a temp directory with the ability to substitute files (e.g. adding `spec` documents). */
export function tempData(patch: (dir: string) => void): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm3ui-mcp-test-'))
  fs.cpSync(FIXTURE_DATA, dir, { recursive: true })
  patch(dir)
  return dir
}

export function readJson<T>(dir: string, file: string): T {
  return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as T
}

export function writeJson(dir: string, file: string, value: unknown) {
  fs.writeFileSync(path.join(dir, file), JSON.stringify(value, null, 1))
}
