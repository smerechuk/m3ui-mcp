// Typy plików data/*.json. Serwer czyta dane tolerancyjnie: pola opcjonalne mogą być null.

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
  curated: boolean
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
  usePl?: string | null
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
  titlePl?: string | null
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
  /** Opcjonalna sekcja Setup z `API.md` modułu Nuxt. */
  setup?: { markdown: string; source?: string | null } | null
}

export interface IconRecord {
  name: string
  categories: string[]
  tags: string[]
  popularity: number | null
  pl: string[]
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
  statementPl?: string | null
  url: string
  mechanisms: { kind: string; ref: string; note?: string | null }[]
  gap: string | null
}

export interface GuidelineRecord {
  id: string
  /** `spec` = karta Material Web (wzorzec M3, nie API M3UI); brak = zasada M3/Expressive. */
  kind?: string | null
  group: string
  /** Tylko karty `spec`: elementy `md-*`, status (stable/labs), odpowiedniki w M3UI. */
  mdElements?: string[]
  mdStatus?: string | null
  m3ui?: string[]
  title: string
  titlePl?: string | null
  summary: string | null
  summaryPl?: string | null
  keywords: string[]
  principles: Principle[]
  tokens?: { token: string; group: string; use: string; usePl?: string | null }[]
  sections: Sections | null
  sources: SourceRef[] | null
  verified?: Verified | null
}

export interface RecipeRecord {
  id: string
  title: string
  titlePl?: string | null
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
  index?: unknown
  /**
   * Grupy synonimów PL↔EN (content/synonyms.json) dołączone przez generator.
   * Dwa obsługiwane formaty (patrz `Store.synonymGroups()`):
   *   - `string[][]` — stary format (tablica grup bezpośrednio)
   *   - `{ groups: string[][] }` — nowy format (taki sam kształt jak `SynonymsFile`)
   * Brak pola = synonimy pobierane z `data/synonyms.json` lub `content/synonyms.json`.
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
