// MCP server factory: tools, resources m3ui://component/{name} and m3ui://guideline/{topic}, prompt m3ui_build_screen.
// Data is loaded lazily on first use, so server startup does not depend on the size of data/*.json.
import fs from 'node:fs'
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js'
import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js'
import { z } from 'zod'
import type { StoreOptions } from './data.ts'
import { DataError, Store } from './data.ts'
import { SearchEngine } from './search.ts'
import type { Context } from './tool.ts'
import type { ToolResult } from './format.ts'
import { findComponent, runTool } from './tool.ts'
import getComponent from './tools/get-component.ts'
import getGuideline, { findGuideline } from './tools/get-guideline.ts'
import { allTools } from './tools/index.ts'

export const SERVER_NAME = 'm3ui-mcp'
export const SERVER_VERSION: string = (() => {
  try {
    const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version?: unknown }
    return typeof pkg.version === 'string' ? pkg.version : '0.1.0'
  } catch {
    return '0.1.0'
  }
})()

export const SERVER_INSTRUCTIONS = [
  'Knowledge base for @m3ui-vue/m3ui-vue (Material 3 / Expressive for Vue 3 + Tailwind CSS v4) and its optional @m3ui-vue/nuxt integration. Offline: everything comes from local data.',
  'Works equally for plain Vue 3 (Vite, SPA, SSR with explicit imports) and Nuxt (optional auto-imports and useM3* composables).',
  'Workflow: `search` → `get_guideline` (Material 3 rules) → `get_api` (real API of components, composables, directives, types) → `get_recipe` (screen pattern) → write the code → `check_template` (validates components, props, events, slots, union values and imports) → fix and repeat.',
  'Never invent a prop, slot or event: read it from get_api. Colors, type and shape come from theme tokens (`tokens`), not from hex values. Installation & setup: get_setup (topic "locale-keys" for built-in M3Locale texts).',
  'The upstream demo source (get_api sections ["demo-source"]) has no license: read it, never copy it.'
].join('\n')

export interface CreateServerOptions extends StoreOptions {
  store?: Store
}

export function createContext(options: CreateServerOptions = {}): Context {
  const store = options.store ?? new Store(options)
  return { store, engine: new SearchEngine(store) }
}

const READ_ONLY = { readOnlyHint: true, idempotentHint: true, destructiveHint: false, openWorldHint: false } as const

function resourceText(uri: URL, markdown: string) {
  return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: markdown }] }
}

function firstText(result: { content: { text: string }[], isError?: boolean }): string {
  return result.content.map(c => c.text).join('\n')
}

function asString(value: string | string[] | undefined): string {
  const v = Array.isArray(value) ? value[0] : value
  return decodeURIComponent(v ?? '')
}

function deviceAdvice(device: string | undefined): string {
  switch (device) {
    case 'phone':
      return 'Device: phone (compact window class). One column, one primary action per screen, touch targets of at least 48dp, content reachable with one hand, bottom navigation or a bottom sheet instead of side panels. Check recipes with `phone` sections (scanning screen, bottom sheet, adaptive navigation).'
    case 'tablet':
      return 'Device: tablet (medium window class). Navigation rail instead of a bottom bar, list-detail or two panes where it fits, touch targets still at least 48dp. Check the adaptive recipes (list-detail, adaptive navigation).'
    case 'desktop':
      return 'Device: desktop (expanded window class). Navigation drawer or rail, list-detail and dense tables are fine, keyboard focus and hover states matter. Check the adaptive recipes and the data-table recipe.'
    default:
      return 'Device: not given. Design the compact (phone) layout first, then say how it adapts to medium and expanded windows (get_guideline adaptive layout).'
  }
}

export function buildScreenPrompt(description: string, device?: string, framework?: 'vue' | 'nuxt'): string {
  const fwLine = framework === 'nuxt'
    ? 'Target framework: Nuxt (auto-imports components and `useM3*` composables; functions, constants, and types still require explicit imports). Before writing: get_setup({"target":"nuxt"}) for the module options; show toasts and drive progress only in the browser (topic "server-state"); charts, maps, PDF and editors render only when their peer package is installed (topic "optional-peers").'
    : framework === 'vue'
      ? 'Target framework: Vue 3 (explicit imports from `@m3ui-vue/m3ui-vue` or the component entry point; directives like `v-ripple` are registered globally if `createM3UI()` is installed).'
      : '5. Write the complete Vue SFC (`<script setup lang="ts">`; explicit imports from `@m3ui-vue/m3ui-vue` in plain Vue 3, or auto-imported components and `useM3*` composables in Nuxt).'
  return [
    `Build this screen with M3UI: ${description}`,
    '',
    deviceAdvice(device),
    ...(framework ? [fwLine] : []),
    '',
    'Follow these steps in order, using the m3ui-mcp tools (do not rely on memory for names, props or tokens):',
    '1. Rules first: get_guideline for the topics that apply (e.g. "color", "typography", "shape", "elevation", "motion", "adaptive layout", "accessibility"; get_guideline without a topic lists all). Note the M3 principles and the M3UI mechanism for each.',
    '2. Pattern: get_recipe without an id lists the recipes; then get_recipe for the closest screen pattern (form, list with search, data table, adaptive navigation, bottom sheet, scanning screen, …). If a pattern matches, start from its code.',
    '3. Components: search for each part of the screen, then get_api for every component and composable you will use. Read its props (types, union values, defaults), events, slots and pitfalls (composables in Nuxt are auto-imported with the `useM3*` prefix).',
    '4. Style: only theme tokens as Tailwind utilities (`tokens` with an intent or a group); no hex colors, no palette names, no ad-hoc shadows. Match the target app\'s language for user-facing copy (get_setup topic "locale-keys" lists the M3Locale texts); keep code identifiers in English.',
    ...(framework ? ['5. Write the complete Vue SFC (`<script setup lang="ts">`) following your target framework conventions.'] : [fwLine]),
    `6. Validate: check_template${framework ? ` (target: "${framework}")` : ''} on the finished code. Fix every error and re-run until there are none; read the warnings and justify or fix each one.`,
    '7. Report which tools and sources you used, anything the library cannot do (a gap) and how you worked around it.'
  ].join('\n')
}

/** The answer without structuredContent (see createServer). */
function textOnly(result: ToolResult): ToolResult {
  const { structuredContent: _, ...rest } = result
  return rest
}

export function createServer(options: CreateServerOptions = {}): { server: McpServer, ctx: Context } {
  const ctx = createContext(options)
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION }, { instructions: SERVER_INSTRUCTIONS })

  for (const def of allTools) {
    server.registerTool(
      def.name,
      // No outputSchema and no structuredContent on the wire: a client that has structured data shows the model that
      // instead of the text (Claude Code does), and the data holds only the API, not the card's usage, pitfalls and
      // examples. The tools keep building it (the tests read it); the model gets the Markdown answer.
      { title: def.title, description: def.description, inputSchema: def.shape, annotations: { title: def.title, ...READ_ONLY } },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (args: any) => textOnly(runTool(def, args, ctx))
    )
  }

  server.registerResource(
    'component',
    new ResourceTemplate('m3ui://component/{name}', {
      list: () => {
        try {
          return { resources: ctx.store.components().map(c => ({ uri: `m3ui://component/${c.name}`, name: c.name, title: c.name, description: c.description, mimeType: 'text/markdown' })) }
        } catch {
          return { resources: [] }
        }
      },
      complete: { name: (value: string) => safeNames(() => ctx.store.components().map(c => c.name), value) }
    }),
    { title: 'M3UI component card', description: 'Full card of one component: generated API plus the curated guide.', mimeType: 'text/markdown' },
    (uri, variables) => {
      const name = asString(variables.name)
      const c = findComponent(ctx.store, name)
      if (!c) throw new McpError(ErrorCode.InvalidParams, `Unknown component: ${name}`)
      return resourceText(uri, firstText(runTool(getComponent, { name: c.name }, ctx)))
    }
  )

  server.registerResource(
    'guideline',
    new ResourceTemplate('m3ui://guideline/{topic}', {
      list: () => {
        try {
          return { resources: ctx.store.guidelines().map(g => ({ uri: `m3ui://guideline/${g.id}`, name: g.id, title: g.title, description: g.summary ?? undefined, mimeType: 'text/markdown' })) }
        } catch {
          return { resources: [] }
        }
      },
      complete: { topic: (value: string) => safeNames(() => ctx.store.guidelines().map(g => g.id), value) }
    }),
    { title: 'Material 3 / Expressive guideline', description: 'One guideline (or Material Web reference card): principles, the M3UI mechanism, source links.', mimeType: 'text/markdown' },
    (uri, variables) => {
      const topic = asString(variables.topic)
      let id: string | undefined
      try {
        id = findGuideline(ctx, topic)?.id
      } catch (error) {
        if (error instanceof DataError) throw new McpError(ErrorCode.InternalError, error.message)
        throw error
      }
      if (!id) throw new McpError(ErrorCode.InvalidParams, `Unknown guideline: ${topic}`)
      return resourceText(uri, firstText(runTool(getGuideline, { topic: id }, ctx)))
    }
  )

  server.registerPrompt(
    'm3ui_build_screen',
    {
      title: 'Build a screen with M3UI',
      description: 'Guides you through designing a screen: Material 3 rules → components → recipe → code → check_template.',
      argsSchema: {
        description: z.string().min(1).describe('What the screen is for and what it shows or does.'),
        device: z.enum(['phone', 'tablet', 'desktop']).optional().describe('Target device (default: phone first).'),
        framework: z.enum(['vue', 'nuxt']).optional().describe('Target framework: "vue" (explicit imports) or "nuxt" (auto-imports).')
      }
    },
    ({ description, device, framework }) => ({
      description: `Build a screen with M3UI${device ? ` (${device})` : ''}${framework ? ` [${framework}]` : ''}`,
      messages: [{ role: 'user', content: { type: 'text', text: buildScreenPrompt(description, device, framework) } }]
    })
  )

  return { server, ctx }
}

function safeNames(source: () => string[], value: string): string[] {
  try {
    const v = value.toLowerCase()
    return source().filter(n => n.toLowerCase().includes(v)).slice(0, 50)
  } catch {
    return []
  }
}
