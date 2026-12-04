// Helper types and issue collector for check-coverage.
import type { SFCTemplateBlock } from '@vue/compiler-sfc'
import { cmp } from '../build-index.ts'

export type Severity = 'error' | 'warning'

export interface Issue {
  severity: Severity
  code: string
  file: string | null
  line: number | null
  message: string
}

export interface CoverageEntry {
  total: number
  done: number
  missing: number
}

export interface CheckResult {
  ok: boolean
  mode: 'full' | 'batch'
  batch: string | null
  coverage: Record<string, CoverageEntry>
  errors: number
  warnings: number
  issues: Issue[]
}

export interface BatchSelection {
  names: Set<string>
  groups: Set<string>
  unknown: string[]
}

export interface Paths {
  root: string
  pkg: string
  nuxt: string
  cache: string
  content: string
  out: string
  lock: string
}

export interface ApiPropDef {
  name: string
  type: string
  required?: boolean
  default?: string | null
  model?: boolean
  description?: string
}

export interface ApiEventDef {
  name: string
  args?: string
  description?: string
}

export interface ApiSlotDef {
  name: string
  bindings?: string | null
  description?: string
}

export interface ApiExposedDef {
  name: string
  type?: string
  description?: string
}

export interface ApiTypeDef {
  name: string
  import: string
  source: string
}

export interface ApiComponent {
  name: string
  import: string
  description?: string
  props: ApiPropDef[]
  events: ApiEventDef[]
  slots: ApiSlotDef[]
  exposed: ApiExposedDef[]
  types: ApiTypeDef[]
}

export interface ApiValue {
  name: string
  import: string
  signature: string
  description?: string
}

export interface ApiJson {
  version?: string
  entries: string[]
  components: ApiComponent[]
  values: ApiValue[]
  types: ApiTypeDef[]
  locale: { keys: string[]; presets: string[] }
}

export interface CodeBlock {
  lang: string
  nuxt: boolean
  code: string
  line: number
  codeLine: number
  section?: string | null
}

export interface SectionInfo {
  heading: string
  key: string | null
  text: string
  line: number
}

export interface TextRef {
  ref: string
  line: number
}

export interface ContentFile {
  file: string
  kind: string
  dir: string
  stem: string
  frontmatter: Record<string, unknown> | null
  fmError: string | null
  preamble: Array<{ text: string; line: number }>
  sections: SectionInfo[]
  sectionValues: Record<string, string | null>
  examples: Array<CodeBlock & { title?: string | null }>
  allCode: CodeBlock[]
  textRefs: TextRef[]
  body: string
  bodyLine: number
}

export interface OptionalJson<T> {
  value: T | null
  error: string | null
  file: string
}

export interface LockFile {
  repositories?: Record<string, { sha?: string }>
}

export interface BuiltResult {
  files: Map<string, string>
  warnings: string[]
  model: {
    p1: {
      api: ApiJson
      pkgJson: { peerDependencies?: Record<string, string>; peerDependenciesMeta?: Record<string, unknown> }
      componentSources: Map<string, string>
      globalDirectives: Map<string, string>
      m3uiOptions: Array<{ name: string }>
      theme: { utilities: Array<{ name: string }> }
      nuxt: { prefix: string; optionalEntries: Record<string, string> }
    }
    cache: {
      registry: Array<{ id: string; title: string; uses: string[] }>
      exampleScan: Map<string, { components: string[]; composables: string[]; directives: string[] }>
      llmsLinks: Set<string>
    } | null
    content: {
      files: ContentFile[]
      synonyms: OptionalJson<{ schemaVersion?: number; groups?: unknown[] }>
      iconsPl: OptionalJson<{ schemaVersion?: number; icons?: Record<string, unknown> }>
      mdTokens: OptionalJson<Record<string, unknown> & { source?: { sha?: string; files?: unknown[] } }>
      gaps: { text: string; file: string } | null
    }
    lock: LockFile | null
    types: Array<{ name: string; usedBy: unknown[] }>
    tokenGroups: Record<string, Array<{ name: string }>>
    guidelines: Array<{ id: string }>
    components: Array<{ name: string; demo?: { site?: string | null } | null }>
    values: Array<{ name: string; demo?: { site?: string | null } | null }>
    examples: Array<{ source: { site: string } }>
    nuxt: { options: Array<{ name: string }> }
    icons: { items: Array<{ name: string }> }
    demos: Map<string, { category: string; categorySource: string; demo?: { host?: string | null } | null }>
  }
}

export interface CoverageContext {
  mwSha7: string | null
  mdElementsInClone: Set<string> | null
  paths: Paths
  built: BuiltResult
  model: BuiltResult['model']
  api: ApiJson
  components: Map<string, ApiComponent>
  values: Map<string, ApiValue>
  typesByName: Map<string, ApiTypeDef>
  declarationTypes: Map<string, string>
  internal: Set<string>
  nuxtAliases: Map<string, string>
  directivesByAttr: Map<string, string>
  nuxtOptions: Set<string>
  pluginOptions: Set<string>
  tokenNames: Map<string, Set<string>>
  allTokenNames: Set<string>
  cssVars: Set<string>
  cssClasses: Set<string>
  knownIdentifiers: Set<string>
  gapAnchors: Set<string>
  guidelineIds: Set<string>
  registry: Map<string, { id: string; title: string; uses: string[] }>
  lock: LockFile | null
  cache: BuiltResult['model']['cache']
  issues: Map<string, Set<number>>
  peerPackages: Set<string>
  lineCounts: Map<string, number | null>
  /** Texts of cited files (same keys as lineCounts), for the fingerprints of cited lines */
  fileTexts: Map<string, string | null>
  /** refs.lock.json: reference → fingerprint of its lines when the claim was last checked (null: no file) */
  refPins: Record<string, string> | null
  /** Fingerprints computed in this run (written by --pin-refs) */
  seenPins: Map<string, string>
  mdOwners: Map<string, string>
}

export type RootAstNode = NonNullable<SFCTemplateBlock['ast']>
export type TplAstNode = RootAstNode['children'][number]
export type ElAstNode = Extract<TplAstNode, { tag: string }>
export type DirAstNode = Extract<ElAstNode['props'][number], { type: 7 }>
export type AstLoc = ElAstNode['loc']

export class Report {
  issues: Issue[] = []

  add(severity: Severity, code: string, file: string | null, line: number | null, message: string): void {
    this.issues.push({ severity, code, file: file ?? null, line: line ?? null, message })
  }

  error(code: string, file: string | null, line: number | null, message: string): void {
    this.add('error', code, file, line, message)
  }

  warn(code: string, file: string | null, line: number | null, message: string): void {
    this.add('warning', code, file, line, message)
  }

  sorted(): Issue[] {
    const seen = new Set<string>()
    return this.issues
      .filter((i) => {
        const k = JSON.stringify(i)
        if (seen.has(k)) return false
        seen.add(k)
        return true
      })
      .sort((a, b) => cmp(a.file ?? '', b.file ?? '') || (a.line ?? 0) - (b.line ?? 0) || cmp(a.code, b.code) || cmp(a.message, b.message))
  }
}
