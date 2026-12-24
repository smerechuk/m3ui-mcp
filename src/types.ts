// Types for data/*.json files. The server reads data tolerantly: optional fields may be null.

export type Sections = Record<string, string | null>

export interface SourceRef {
  ref: string
  url?: string | null
}

export interface Verified {
  by: string
  at: string
  method: string
}

export interface CodeExample {
  title: string
  lang: string
  nuxt: boolean
  code: string
}

export interface ApiProp {
  name: string
  type: string
  required: boolean
  default: string | null
  description: string
  model: boolean
  /** Named values of a `string` prop the source checks against a const list (`MChip.tone`); other strings are allowed too */
  named?: string[]
}

export interface ApiEvent {
  name: string
  args: string
  description: string
}

export interface ApiSlot {
  name: string
  bindings: string | null
  description: string
}

export interface ApiExposed {
  name: string
  type: string
  description: string
}

export interface ApiTypeRef {
  name: string
  source: string
  /** Entry the type is exported from (`@m3ui-vue/m3ui-vue`, `…/map`); null when it is internal (not exported). */
  import?: string | null
}

export interface ComponentRecord {
  name: string
  entry: string
  category: string
  categorySource?: string
  description: string
  m3: { component: string; url: string; expressive: boolean } | null
  since: string | null
  ssr: string | null
  peerDependencies: string[]
  nuxt: { autoImport: boolean; name: string | null } | null
  related: string[]
  keywords: string[]
  api: {
    props: ApiProp[]
    events: ApiEvent[]
    slots: ApiSlot[]
    exposed: ApiExposed[]
    types: ApiTypeRef[]
    models: string[]
    /** Where undeclared attributes and native listeners (`@click`) land: `<button>`, a component name; null when unknown or dropped. */
    attrsTarget?: string | null
  }
  sections: Sections | null
  examples: CodeExample[] | null
  demo: {
    page: string | null
    host: string | null
    github: string | null
    site: string | null
    llmsMd: string | null
    usedByExamples?: string[]
  } | null
  sources: SourceRef[] | null
  verified: Verified | null
  /** Card written against an older library: lines marked `[version?]` and the changelog since. */
  review?: ReviewNotes
  curated: boolean
}

export interface ReviewNotes {
  version: string
  unreviewed: number
  changes: string[]
}

export interface ValueRecord {
  name: string
  entry: string
  kind: 'composable' | 'function' | 'constant' | 'directive'
  signature: string
  description: string
  nuxt: { autoImport: boolean; name: string | null } | null
  directive: string | null
  globallyRegistered: boolean | null
  coveredBy: string | null
  ssr: string | null
  since: string | null
  related: string[]
  keywords: string[]
  sections: Sections | null
  examples: CodeExample[] | null
  demo: { page: string | null; site: string | null; llmsMd: string | null } | null
  sources: SourceRef[] | null
  verified: Verified | null
  /** Card written against an older library: lines marked `[version?]` and the changelog since. */
  review?: ReviewNotes
  curated: boolean
}

export interface TypeRecord {
  name: string
  entry: string
  source: string
  usedBy: { kind: string; name: string; where: string }[]
}

export interface TokenRecord {
  name: string
  cssVar?: string | null
  tailwind?: string[]
  value?: { light?: string | null; dark?: string | null } | string | null
  use?: string | null
  label?: string | null
  contrast?: string[]
  source?: string | null
}

export interface TokensFile {
  schemaVersion: number
  groups: Record<string, TokenRecord[]>
}

export interface LocaleFile {
  schemaVersion?: number
  keys: { key: string; en: string | null; pl: string | null; usedBy: string[] }[]
  presets: { name: string; lang: string; entry: string }[]
}

export interface NuxtDoc {
  id: string
  title: string
  summary: string | null
  options: string[]
  sections: Sections | null
  sources: SourceRef[] | null
}

export interface NuxtFile {
  schemaVersion?: number
  module: { name: string; version: string; configKey: string }
  options: { name: string; type: string; default: string | null; description: string; source?: string | null }[]
  localePresets: Record<string, string>
  autoImports: { components: string; composables: { name: string; as: string; from: string }[] }
  optionalEntries: Record<string, string>
  docs: NuxtDoc[]
  /** Optional Setup section from the Nuxt module's `API.md`. */
  setup?: { markdown: string; source?: string | null } | null
}

export interface IconRecord {
  name: string
  categories: string[]
  tags: string[]
  popularity: number | null
}

export interface IconsFile {
  schemaVersion?: number
  source: { url: string; sha256: string; license: string }
  families: string[]
  items: IconRecord[]
}

export interface Principle {
  id: string
  statement: string
  url: string
  mechanisms: { kind: string; ref: string; note?: string | null }[]
  gap: string | null
}

export interface GuidelineRecord {
  id: string
  /** `spec` = Material Web card (M3 pattern, not M3UI API); absent = M3/Expressive principle. */
  kind?: string | null
  group: string
  /** `spec` cards only: `md-*` elements, status (stable/labs), M3UI counterparts. */
  mdElements?: string[]
  mdStatus?: string | null
  m3ui?: string[]
  title: string
  summary: string | null
  keywords: string[]
  principles: Principle[]
  tokens?: { token: string; group: string; use: string }[]
  sections: Sections | null
  sources: SourceRef[] | null
  verified?: Verified | null
}

export interface RecipeRecord {
  id: string
  title: string
  devices: string[]
  components: string[]
  composables: string[]
  guidelines: string[]
  keywords: string[]
  sections: Sections | null
  examples: CodeExample[] | null
  sources: SourceRef[] | null
  verified?: Verified | null
}

export interface ExampleRecord {
  id: string
  title: string
  uses: string[]
  components: string[]
  composables: string[]
  patterns: string[]
  relevance: string
  source: { path: string; github: string; site: string }
  keywords: string[]
  sections: Sections | null
  sources: SourceRef[] | null
  verified?: Verified | null
}

export type SearchKind =
  | 'component'
  | 'composable'
  | 'directive'
  | 'type'
  | 'token'
  | 'guideline'
  | 'recipe'
  | 'example'
  | 'icon'
  | 'nuxt'
  | 'spec'

export interface SearchDocument {
  id: string
  kind: SearchKind
  name: string
  title: string | null
  summary: string | null
  category: string | null
  entry: string | null
  keywords: string[]
  text: string | null
}

export interface SearchIndexFile {
  schemaVersion?: number
  engine?: string
  options?: unknown
  documents: SearchDocument[]
  /**
   * Synonym groups (content/synonyms.json) bundled by the generator.
   * Two supported formats (see `Store.synonymGroups()`):
   *   - `string[][]` — old format (array of groups directly)
   *   - `{ groups: string[][] }` — new format (same shape as `SynonymsFile`)
   * Missing field = synonyms fetched from `data/synonyms.json` or `content/synonyms.json`.
   */
  synonyms?: string[][] | { groups: string[][] } | null
}

export interface SynonymsFile {
  schemaVersion?: number
  groups: string[][]
}

export interface ManifestFile {
  schemaVersion: number
  packages: Record<string, string>
  repositories: Record<string, string>
  counts: Record<string, number>
  files: Record<string, string>
}

export interface ListFile<T> {
  schemaVersion?: number
  items: T[]
}
