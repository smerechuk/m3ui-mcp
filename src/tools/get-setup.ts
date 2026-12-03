import { z } from 'zod'
import { code, commonShape, formatOf, jsonList, jsonPartsResult, MAX_MAX_CHARS, limitMarkdown, limitOf, notFound, table, text } from '../format.ts'
import { closest, normalize } from '../text.ts'
import { MAIN_ENTRY, defineTool, sectionBody, sectionTitle } from '../tool.ts'
import type { NuxtDoc, NuxtFile } from '../types.ts'

const VUE_SETUP = `## Vue 3 + Vite (SPA / SSR)

\`\`\`bash
npm i @m3ui-vue/m3ui-vue
npm i -D tailwindcss @tailwindcss/vite
\`\`\`

Configure Vite with Tailwind CSS v4 (\`vite.config.ts\`):

\`\`\`ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
\`\`\`

Main stylesheet, imports **in this exact order** (Tailwind CSS v4 first):

\`\`\`css
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import '@m3ui-vue/m3ui-vue/palettes-contrast'; /* optional: medium & high contrast */
@import '@m3ui-vue/m3ui-vue/styles';
\`\`\`

Plugin setup in \`main.ts\` (optional, registers \`v-ripple\` and the other built-in directives globally and sets theme defaults):

\`\`\`ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'
import './assets/main.css'

const app = createApp(App)
app.use(createM3UI({
  palette: 'purple', // or seed: '#6750A4'
  // locale: myPartialM3Locale, // optional Partial<M3Locale> or preset from '@m3ui-vue/m3ui-vue/locales'
}))
app.mount('#app')
\`\`\`

- **Explicit imports:** \`import { MButton, MDialog, useTheme, useToast } from '@m3ui-vue/m3ui-vue'\`. Heavy optional components live in subpath entries (see \`optionalEntries\` below).
- **Icons & fonts:** Material Symbols Outlined & Roboto are not bundled — load them via Google Fonts or self-host \`material-symbols\` (\`@import 'material-symbols/outlined.css'\` for offline / strict CSP).
- **Dark mode & dynamic color:** \`useTheme()\` toggles \`.dark\` on \`<html>\`; \`useColorPalette()\` / \`setSeed()\` / \`setContrast()\` update \`data-palette\`, generated seed CSS variables, and \`data-contrast\`.

(source: pkg:dist/API.md:6-31)`

const NUXT_SETUP = `## Nuxt 4 / Nuxt 3 (\`@m3ui-vue/nuxt\`)

\`\`\`bash
npm i @m3ui-vue/nuxt @m3ui-vue/m3ui-vue
npm i -D tailwindcss @tailwindcss/vite
\`\`\`

\`\`\`ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  m3ui: { palette: 'purple' },
})
\`\`\`

The theme and the palettes are Tailwind CSS, so they go in **your own** stylesheet, after Tailwind:

\`\`\`css
/* assets/main.css */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
\`\`\`

- Keep \`vue\` in the app's own dependencies (with pnpm, an app that only gets Vue through \`nuxt\` can load a second copy on the server and fail to render).
- Load the fonts (Roboto and Material Symbols Outlined) yourself via \`app.head.link\` or self-hosted \`material-symbols\`.
- Components are auto-imported under their own names; composables get the \`M3\` prefix (\`useTheme\` → \`useM3Theme\`, \`useToast\` → \`useM3Toast\`). Functions, constants, and types are still imported explicitly from \`@m3ui-vue/m3ui-vue\`.
- The module is beta: test SSR hydration on your screens.

(source: nuxt:README.md:18-67)`

interface VueTopic {
  id: string
  title: string
  summary: string
  body: string
}

const VUE_TOPICS: VueTopic[] = [
  {
    id: 'css',
    title: 'Stylesheet import order & Tailwind CSS v4',
    summary: 'Exact @import sequence in Vue 3 + Vite and why @tailwindcss/vite must come first.',
    body: [
      'Always import Tailwind CSS v4 before M3UI stylesheets so `@theme` variables and utility layers register cleanly:',
      '',
      '```css',
      "@import 'tailwindcss';",
      "@import '@m3ui-vue/m3ui-vue/theme';",
      "@import '@m3ui-vue/m3ui-vue/palettes';",
      "@import '@m3ui-vue/m3ui-vue/palettes-contrast'; /* optional (~27 kB gzip): medium & high contrast */",
      "@import '@m3ui-vue/m3ui-vue/styles';",
      '```',
      '',
      '- Use `@import \'@m3ui-vue/m3ui-vue/theme\';` alone if you build custom palettes via `setSeed()` or CSS overrides and do not want built-in named palettes.',
      '- `palettes-contrast` is required only for built-in palettes under `medium`/`high` contrast; seed palettes regenerate contrast tokens dynamically.',
    ].join('\n'),
  },
  {
    id: 'plugin',
    title: 'createM3UI() plugin & options',
    summary: 'Configuring createM3UI(options): palette, seed, contrast, customPalettes, persistPalette, themeColor, locale, storagePrefix.',
    body: [
      '`app.use(createM3UI(options))` is optional for basic components, but recommended because it initializes theme state, global `v-*` directives (`v-ripple`, `v-tooltip`, `v-state-layer`, `v-focus-ring`, …), and component localization (`M3Locale`).',
      '',
      'Common options (`M3UIOptions`):',
      '- `palette`: built-in palette id (`\'purple\'`, `\'blue\'`, `\'green\'`, …) or custom id.',
      '- `seed` + `seedOptions`: generate an M3 tonal scheme dynamically from a hex color (`palette` wins if both are set).',
      '- `contrast`: `\'standard\' | \'medium\' | \'high\' | \'system\'`.',
      '- `persistPalette`: set `false` to prevent stored user choices from overriding the configured palette/contrast.',
      '- `locale`: a built-in preset from `@m3ui-vue/m3ui-vue/locales` or a custom `Partial<M3Locale>`.',
      '- `storagePrefix`: isolate `localStorage`/cookie keys when multiple M3UI apps share one origin.',
      '- `themeColor`: CSS color role (e.g. `\'surface\'`) to keep `<meta name="theme-color">` synchronized.',
    ].join('\n'),
  },
  {
    id: 'fonts',
    title: 'Fonts & Material Symbols (CDN vs offline / strict CSP)',
    summary: 'Loading Roboto and Material Symbols Outlined via CDN or self-hosted packages without fonts.gstatic.com.',
    body: [
      '`@m3ui-vue/m3ui-vue` references `Material Symbols Outlined` and `--font-sans` (`Roboto`) in CSS without bundling font binaries.',
      '',
      '- **CDN (`index.html`):** add Google Fonts `<link>` tags for `Roboto` and `Material Symbols Outlined`.',
      '- **Self-hosted / offline / strict CSP (`font-src \'self\'`):** install `material-symbols` (and `@fontsource/roboto` if needed) and import `@import \'material-symbols/outlined.css\';` in your main CSS.',
      '- For custom typefaces, override `--font-sans` / `--font-mono` after importing `@m3ui-vue/m3ui-vue/theme`.',
    ].join('\n'),
  },
  {
    id: 'ssr',
    title: 'Plain Vue 3 SSR & theme flicker prevention',
    summary: 'Rendering M3UI apps with vue/server-renderer, themeInitScript(), and hydration safety.',
    body: [
      '- Call `createM3UI({ initialState, isHydrating })` per-request when rendering with `vue/server-renderer` (never share one app instance across concurrent requests).',
      '- Use `themeInitScript(options)` from `@m3ui-vue/m3ui-vue` in your SSR HTML `<head>` to apply `.dark`, `data-palette`, and `data-contrast` before first paint without FOUC.',
      '- Use `useWindowSizeClass()` instead of reading `window.innerWidth` in `setup()` so server and client HTML match during hydration.',
    ].join('\n'),
  },
]

const ENTRY_NOTE = 'Entry points with optional peer dependencies must install those peer packages and import directly from their subpath (unless using Nuxt auto-imports).'

function docOf(file: NuxtFile, topic: string): NuxtDoc | undefined {
  const t = normalize(topic).replace(/[\s_]+/g, '-')
  const docs = file.docs ?? []
  return (
    docs.find(d => d.id === topic)
    ?? docs.find(d => normalize(d.id) === t || normalize(d.title) === normalize(topic) || (d.titlePl && normalize(d.titlePl) === normalize(topic)))
    ?? docs.find(d => (d.options ?? []).some(o => o.toLowerCase() === topic.toLowerCase()))
  )
}

function renderDoc(d: NuxtDoc): string {
  const lines = [`## ${d.title}${d.titlePl ? ` / ${d.titlePl}` : ''}`]
  if (d.summary) lines.push('', d.summary)
  for (const key of Object.keys(d.sections ?? {})) {
    const body = d.sections?.[key]
    if (body && key !== 'summary') lines.push('', `### ${sectionTitle(key)}`, '', sectionBody(body))
  }
  const src = (d.sources ?? []).map(s => s.ref).join(', ')
  if (src) lines.push('', `Sources: ${src}`)
  return lines.join('\n')
}

export default defineTool({
  name: 'get_setup',
  title: 'Installation and configuration (Vue 3 & Nuxt)',
  description:
    'How to install and configure M3UI in either plain Vue 3 (`target: "vue"`, e.g. Vite, SPA, SSR: CSS import order, createM3UI options, explicit imports, self-hosted Material Symbols fonts, SSR hydration, optional subpath entry points, M3Locale presets) or Nuxt 3/4 (`target: "nuxt"`: @m3ui-vue/nuxt module options, useM3* auto-imports, cookies, themeScript, SSR). Omit `target` for a quick framework overview. Use `topic` to inspect a specific guide or option.',
  shape: {
    target: z.enum(['vue', 'nuxt']).optional().describe('"vue" for Vue 3 (Vite / SPA / SSR) or "nuxt" for @m3ui-vue/nuxt. Omit for an overview.'),
    topic: z.string().optional().describe('Topic id or option name (Vue: "css", "plugin", "fonts", "ssr"; Nuxt: doc id like "module-options", "ssr-and-hydration", "cookies-and-theme-script", "auto-imports", "i18n-auto", "pitfalls", "optional-peers", "fonts-and-icons", "server-state", "app-structure", or any `m3ui.*` option).'),
    sections: z.array(z.enum(['vueTopics', 'nuxtDocs'])).optional().describe('Overview sections to return after a truncated JSON response.'),
    optionLimit: z.number().int().min(1).max(1000).optional().describe('Maximum Nuxt options in JSON after a truncated response.'),
    ...commonShape
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const nuxt = store.nuxt()
    const optional = Object.entries(nuxt.optionalEntries ?? {})

    if (!args.target && !args.topic) {
      if (format === 'json') {
        return jsonPartsResult('setup-overview', {
          targets: ['vue', 'nuxt'],
          mainPackage: MAIN_ENTRY,
          nuxtModule: nuxt.module ?? null,
          optionalEntries: nuxt.optionalEntries,
          localePresets: nuxt.localePresets,
        }, [
          { key: 'vueTopics', markdown: '', json: VUE_TOPICS.map(t => ({ id: t.id, title: t.title, summary: t.summary })) },
          { key: 'nuxtDocs', markdown: '', json: (nuxt.docs ?? []).map(d => ({ id: d.id, title: d.title, summary: d.summary })) },
        ].filter(p => !args.sections?.length || args.sections.includes(p.key as 'vueTopics' | 'nuxtDocs')), limitOf(args), omitted => ({ tool: 'get_setup', args: { sections: omitted, format: 'json', maxChars: MAX_MAX_CHARS } }))
      }
      const overview = [
        '# Setup overview: choose Vue 3 or Nuxt',
        '',
        '- **Vue 3 + Vite / SPA / SSR (`target: "vue"`):** install `@m3ui-vue/m3ui-vue`, Tailwind CSS v4 (`@tailwindcss/vite`), import the M3UI CSS layers in order, optionally register `createM3UI()`, and import components/composables explicitly (`import { MButton, useTheme } from \'@m3ui-vue/m3ui-vue\'`).',
        '- **Nuxt 3 / 4 (`target: "nuxt"`):** add `@m3ui-vue/nuxt` for automatic component imports, `useM3*` composable auto-imports, SSR theme cookies, `viewportHints`, and inline `themeInitScript`.',
        '',
        'Next: `get_setup({"target":"vue"})` or `get_setup({"target":"nuxt"})`.',
      ].join('\n')
      return text(limitMarkdown(overview, limitOf(args), { tool: 'get_setup', args: { target: 'vue' } }))
    }

    const target = args.target ?? 'vue'

    if (args.topic) {
      if (target === 'vue') {
        const vt = VUE_TOPICS.find(t => normalize(t.id) === normalize(args.topic!) || normalize(t.title).includes(normalize(args.topic!)))
        if (!vt) {
          const hint = args.target
            ? `Available Vue topics: ${VUE_TOPICS.map(t => t.id).join(', ')}.`
            : `Available Vue topics: ${VUE_TOPICS.map(t => t.id).join(', ')}. For Nuxt-specific topics (cookies, ssr, composable auto-imports, …) pass target: "nuxt".`
          return notFound(format, `setup topic ${args.topic}`, closest(args.topic, VUE_TOPICS.map(t => t.id), 4), hint)
        }
        if (format === 'json') return jsonPartsResult('setup-topic', { target }, [
          { key: 'topic', markdown: vt.body, json: vt },
        ], limitOf(args), () => ({ tool: 'get_setup', args: { target, topic: vt.id, format: 'json', maxChars: MAX_MAX_CHARS } }))
        return text(limitMarkdown(`## ${vt.title}\n\n${vt.body}`, limitOf(args), null))
      }

      const doc = docOf(nuxt, args.topic)
      const opt = nuxt.options.find(o => o.name.toLowerCase() === args.topic?.toLowerCase())
      if (!doc && !opt) {
        const names = [...(nuxt.docs ?? []).map(d => d.id), ...nuxt.options.map(o => o.name)]
        return notFound(format, `setup topic ${args.topic}`, closest(args.topic, names, 4), 'Call get_setup({"target":"nuxt"}) for the full list.')
      }
      if (format === 'json') return jsonPartsResult('setup-topic', { target, option: opt ?? null }, doc ? [{ key: 'doc', markdown: '', json: doc }] : [], limitOf(args), () => ({ tool: 'get_setup', args: { target, topic: args.topic, format: 'json', maxChars: MAX_MAX_CHARS } }))
      const parts: string[] = []
      if (opt) parts.push(`## Option \`m3ui.${opt.name}\`\n\n- Type: ${code(opt.type)}\n- Default: ${opt.default ? code(opt.default) : 'none (module default)'}\n- ${opt.description}${opt.source ? `\n\n(source: ${opt.source})` : ''}`)
      if (doc) parts.push(renderDoc(doc))
      return text(limitMarkdown(parts.join('\n\n'), limitOf(args), { tool: 'get_setup', args: { target, topic: args.topic, maxChars: 30000 } }))
    }

    if (format === 'json') {
      const base = {
        target,
        markdown: target === 'nuxt' ? NUXT_SETUP : VUE_SETUP,
        module: target === 'nuxt' ? nuxt.module : null,
        localePresets: nuxt.localePresets,
        optionalEntries: nuxt.optionalEntries,
      }
      if (target === 'nuxt') {
        return jsonList('setup', base, 'options', args.optionLimit ? nuxt.options.slice(0, args.optionLimit) : nuxt.options, limitOf(args), shown => ({
          tool: 'get_setup', args: { target, optionLimit: shown || 1, format: 'json' },
        }))
      }
      return jsonList('setup', base, 'topics', VUE_TOPICS, limitOf(args), () => null)
    }

    const lines: string[] = [target === 'nuxt' ? `# Setup: Nuxt module ${nuxt.module?.name ?? '@m3ui-vue/nuxt'} ${nuxt.module?.version ?? ''}`.trim() : '# Setup: Vue 3 + Vite (SPA / SSR)', '']
    lines.push(target === 'nuxt' ? NUXT_SETUP : VUE_SETUP)
    if (nuxt.setup?.markdown && target === 'nuxt') lines.push('', sectionBody(nuxt.setup.markdown))
    const presets = Object.entries(nuxt.localePresets ?? {})
    if (presets.length) {
      lines.push(
        '',
        '## Locale presets',
        '',
        `English is built in. Built-in presets: ${presets.map(([lang, name]) => `${code(lang)} (${code(name)})`).join(', ')}, imported from ${code('@m3ui-vue/m3ui-vue/locales')}${target === 'nuxt' ? ' or chosen by language code in `m3ui.locale` (`\'auto\'` follows @nuxtjs/i18n)' : ' and passed to `createM3UI({ locale })`'}. Custom languages can pass any \`Partial<M3Locale>\` (see \`get_locale_keys\`).`
      )
    }
    if (optional.length) {
      lines.push('', '## Optional entry points', '', ENTRY_NOTE, '', table(['Entry point', 'Peer package'], optional.map(([entry, peer]) => [code(entry), code(peer)])))
    }
    if (target === 'vue') {
      lines.push('', '## Vue setup guides', '', ...VUE_TOPICS.map(t => `- **${t.id}** — ${t.title}: ${t.summary} → get_setup({"target":"vue","topic":"${t.id}"})`))
    }
    if (target === 'nuxt' && nuxt.options?.length) {
      lines.push('', '## Module options (`m3ui` key)', '', table(['Option', 'Type', 'Default', 'Description'], nuxt.options.map(o => [code(o.name), code(o.type), o.default ? code(o.default) : '', o.description.length > 140 ? `${o.description.slice(0, 139)}…` : o.description])))
    }
    if (target === 'nuxt' && (nuxt.docs ?? []).length) {
      lines.push('', '## Module docs', '', ...nuxt.docs.map(d => `- **${d.id}** — ${d.title}: ${d.summary ?? ''} → get_setup({"target":"nuxt","topic":"${d.id}"})`))
    }
    lines.push('', target === 'nuxt' ? 'Option details: get_setup({"target":"nuxt","topic":"<option>"}). Components: list_components. Theme tokens: get_tokens.' : 'Topic details: get_setup({"target":"vue","topic":"<id>"}). Components: list_components. Theme tokens: get_tokens.')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), { tool: 'get_setup', args: { target, maxChars: 30000 } }, 'Use `topic` for one guide or option.'))
  }
})
