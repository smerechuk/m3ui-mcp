// Access to data/*.json: lazy loading (server starts without reading large files), name-keyed indexes.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  ComponentRecord,
  ExampleRecord,
  GuidelineRecord,
  IconsFile,
  ListFile,
  LocaleFile,
  ManifestFile,
  NuxtFile,
  RecipeRecord,
  SearchIndexFile,
  SynonymsFile,
  TokensFile,
  TypeRecord,
  ValueRecord,
} from './types.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
export const TOOL_ROOT = path.resolve(here, '..')

export interface StoreOptions {
  /** Directory containing data/*.json files. Defaults to `M3UI_MCP_DATA` or `<repo>/data`. */
  dataDir?: string
  /** Directory for source working copies (demo-source section of get_api only). Defaults to `M3UI_MCP_CACHE` or `<repo>/.cache`. */
  cacheDir?: string
}

export class DataError extends Error {
  readonly file: string
  constructor(file: string, message: string) {
    super(message)
    this.file = file
  }
}

function byName<T>(items: T[], key: (item: T) => string): Map<string, T> {
  const map = new Map<string, T>()
  for (const item of items) map.set(key(item), item)
  return map
}

function lowerMap<T>(map: Map<string, T>): Map<string, T> {
  const lower = new Map<string, T>()
  for (const [k, v] of map) if (!lower.has(k.toLowerCase())) lower.set(k.toLowerCase(), v)
  return lower
}

export class Store {
  readonly dataDir: string
  readonly cacheDir: string
  private cache = new Map<string, unknown>()

  constructor(options: StoreOptions = {}) {
    this.dataDir = path.resolve(options.dataDir ?? process.env.M3UI_MCP_DATA ?? path.join(TOOL_ROOT, 'data'))
    this.cacheDir = path.resolve(options.cacheDir ?? process.env.M3UI_MCP_CACHE ?? path.join(TOOL_ROOT, '.cache'))
  }

  hasFile(file: string): boolean {
    return fs.existsSync(path.join(this.dataDir, file))
  }

  /** Loads a file once; missing file → DataError (tool converts it to a readable error message). */
  load<T>(file: string): T {
    if (this.cache.has(file)) return this.cache.get(file) as T
    const full = path.join(this.dataDir, file)
    let parsed: T
    try {
      parsed = JSON.parse(fs.readFileSync(full, 'utf8')) as T
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      throw new DataError(
        file,
        code === 'ENOENT'
          ? `Missing data file ${file} in ${this.dataDir}. Run \`npm run build-index\`.`
          : `Cannot read data file ${file}: ${(error as Error).message}`,
      )
    }
    this.cache.set(file, parsed)
    return parsed
  }

  /** Like load, but a missing file returns undefined. */
  tryLoad<T>(file: string): T | undefined {
    if (this.cache.has(file)) return this.cache.get(file) as T
    if (!this.hasFile(file)) return undefined
    return this.load<T>(file)
  }

  private memo<T>(key: string, make: () => T): T {
    if (this.cache.has(key)) return this.cache.get(key) as T
    const value = make()
    this.cache.set(key, value)
    return value
  }

  components(): ComponentRecord[] {
    return this.load<ListFile<ComponentRecord>>('components.json').items
  }

  componentMap(): Map<string, ComponentRecord> {
    return this.memo('#components', () => byName(this.components(), (c) => c.name))
  }

  componentMapLower(): Map<string, ComponentRecord> {
    return this.memo('#components-lower', () => lowerMap(this.componentMap()))
  }

  values(): ValueRecord[] {
    return this.load<ListFile<ValueRecord>>('values.json').items
  }

  valueMap(): Map<string, ValueRecord> {
    return this.memo('#values', () => byName(this.values(), (v) => v.name))
  }

  valueMapLower(): Map<string, ValueRecord> {
    return this.memo('#values-lower', () => {
      const map = lowerMap(this.valueMap())
      // Nuxt names (useM3Theme) and directive notation (v-ripple) as aliases.
      for (const v of this.values()) {
        if (v.nuxt?.name && !map.has(v.nuxt.name.toLowerCase())) map.set(v.nuxt.name.toLowerCase(), v)
        if (v.directive && !map.has(v.directive.toLowerCase())) map.set(v.directive.toLowerCase(), v)
      }
      return map
    })
  }

  types(): TypeRecord[] {
    return this.load<ListFile<TypeRecord>>('types.json').items
  }

  typeMap(): Map<string, TypeRecord> {
    return this.memo('#types', () => byName(this.types(), (t) => t.name))
  }

  tokens(): TokensFile {
    return this.load<TokensFile>('tokens.json')
  }

  locale(): LocaleFile {
    return this.load<LocaleFile>('locale.json')
  }

  nuxt(): NuxtFile {
    return this.load<NuxtFile>('nuxt.json')
  }

  icons(): IconsFile {
    return this.load<IconsFile>('icons.json')
  }

  guidelines(): GuidelineRecord[] {
    return this.load<ListFile<GuidelineRecord>>('guidelines.json').items
  }

  guidelineMap(): Map<string, GuidelineRecord> {
    return this.memo('#guidelines', () => byName(this.guidelines(), (g) => g.id))
  }

  recipes(): RecipeRecord[] {
    return this.load<ListFile<RecipeRecord>>('recipes.json').items
  }

  examples(): ExampleRecord[] {
    return this.load<ListFile<ExampleRecord>>('examples.json').items
  }

  searchIndex(): SearchIndexFile {
    return this.load<SearchIndexFile>('search-index.json')
  }

  manifest(): ManifestFile | undefined {
    return this.tryLoad<ManifestFile>('manifest.json')
  }

  /**
   * PL↔EN synonym groups. Source priority: `search-index.json` (field `synonyms`), then `data/synonyms.json`.
   * If neither is present, query expansion is disabled (search still works).
   */
  synonymGroups(): string[][] {
    return this.memo('#synonyms', () => {
      const fromIndex = this.searchIndex().synonyms
      if (Array.isArray(fromIndex)) return fromIndex
      if (fromIndex && Array.isArray(fromIndex.groups)) return fromIndex.groups
      const file = this.tryLoad<SynonymsFile>('synonyms.json')
      if (file?.groups) return file.groups
      // Curated source (A5), when the generator has not yet copied it to data/.
      try {
        const curated = path.join(TOOL_ROOT, 'content', 'synonyms.json')
        if (fs.existsSync(curated)) return (JSON.parse(fs.readFileSync(curated, 'utf8')) as SynonymsFile).groups ?? []
      } catch {
        // corrupted file: search works without synonyms
      }
      return []
    })
  }

  /** Component and value names by entry point (for check_template). */
  exportsByName(): Map<string, { kind: 'component' | 'value' | 'type'; entry: string }[]> {
    return this.memo('#exports', () => {
      const map = new Map<string, { kind: 'component' | 'value' | 'type'; entry: string }[]>()
      const add = (name: string, kind: 'component' | 'value' | 'type', entry: string) => {
        const list = map.get(name) ?? []
        list.push({ kind, entry })
        map.set(name, list)
      }
      for (const c of this.components()) add(c.name, 'component', c.entry)
      for (const v of this.values()) add(v.name, 'value', v.entry)
      for (const t of this.types()) add(t.name, 'type', t.entry)
      return map
    })
  }
}
