import { z } from 'zod'
import { code, commonShape, formatOf, jsonResult, limitMarkdown, limitOf, notFound, table, text } from '../format.ts'
import { closest, normalize } from '../text.ts'
import { defineTool, sectionBody, sectionTitle } from '../tool.ts'
import type { NuxtDoc, NuxtFile } from '../types.ts'

// Stałe fakty o instalacji: przepisane z dist/API.md (sekcja Setup) i README @m3ui-vue/nuxt przy przypiętych wersjach.
const VUE_SETUP = `## Vue 3 + Vite

\`\`\`bash
npm i @m3ui-vue/m3ui-vue
npm i -D tailwindcss @tailwindcss/vite
\`\`\`

Main stylesheet, imports **in this order** (Tailwind CSS v4 first):

\`\`\`css
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import '@m3ui-vue/m3ui-vue/palettes-contrast'; /* optional: medium and high contrast */
@import '@m3ui-vue/m3ui-vue/styles';
\`\`\`

Plugin (optional: default palette, translated built-in texts; it also registers the \`v-ripple\` directive globally):

\`\`\`ts
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { esLocale } from '@m3ui-vue/m3ui-vue/locales'
app.use(createM3UI({ palette: 'blue', locale: esLocale }))
\`\`\`

- Icons use the Material Symbols Outlined font: load it yourself (e.g. Google Fonts). \`icon\` props take a Material Symbols name such as \`'home'\`.
- Import components by name: \`import { MButton, MDialog } from '@m3ui-vue/m3ui-vue'\`. Components with heavy optional peer dependencies live in separate entry points (see below).
- Dark mode is the \`dark\` class on \`<html>\` (\`useTheme()\`); palettes are \`data-palette\` on \`<html>\` (\`useColorPalette()\`, or \`setSeed()\` / \`createM3UI({ seed })\`); contrast levels are \`data-contrast="medium|high"\` (\`setContrast()\`; needs the \`palettes-contrast\` import).

(source: pkg:dist/API.md:6-31)`

const NUXT_SETUP = `## Nuxt 4 / Nuxt 3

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
  m3ui: { palette: 'red', locale: 'es' },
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
- Load the fonts (Roboto and Material Symbols) yourself, e.g. in \`app.head.link\`.
- Components are auto-imported under their own names (no imports needed); composables get the \`M3\` prefix: \`useTheme\` → \`useM3Theme\`, \`useToast\` → \`useM3Toast\`. Functions, constants and directives are not auto-imported.
- The module is beta: SSR is new, report hydration mismatches upstream.

(source: nuxt:README.md:18-67)`

const ENTRY_NOTE = 'Entry points with optional peer dependencies must be installed and imported from their own path (see `optionalEntries`).'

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
  title: 'Installation and module options',
  description:
    'How to install and configure M3UI: for `target` "nuxt" the @m3ui-vue/nuxt module (nuxt.config, stylesheet import order, fonts, auto-imported components and useM3* composables, every `m3ui` option with type and default, locale presets, optional entry points and their peer packages, module docs such as cookies/themeScript/SSR); for "vue" plain Vue 3 + Vite (CSS order, createM3UI, entry points). `topic` narrows to one module doc id or one option (e.g. "cookies", "themeScript", "locale").',
  shape: {
    target: z.enum(['nuxt', 'vue']).describe('"nuxt" for the Nuxt module, "vue" for plain Vue 3 + Vite.'),
    topic: z.string().optional().describe('Module doc id or option name (see the list at the end of the full answer).'),
    ...commonShape
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const nuxt = store.nuxt()
    const optional = Object.entries(nuxt.optionalEntries ?? {})

    if (args.topic) {
      const doc = docOf(nuxt, args.topic)
      const opt = nuxt.options.find(o => o.name.toLowerCase() === args.topic?.toLowerCase())
      if (!doc && !opt) {
        const names = [...(nuxt.docs ?? []).map(d => d.id), ...nuxt.options.map(o => o.name)]
        return notFound(format, `setup topic ${args.topic}`, closest(args.topic, names, 4), 'Call get_setup without `topic` for the full list.')
      }
      if (format === 'json') return jsonResult('setup-topic', { target: args.target, doc: doc ?? null, option: opt ?? null })
      const parts: string[] = []
      if (opt) parts.push(`## Option \`m3ui.${opt.name}\`\n\n- Type: ${code(opt.type)}\n- Default: ${opt.default ? code(opt.default) : 'none (module default)'}\n- ${opt.description}${opt.source ? `\n\n(source: ${opt.source})` : ''}`)
      if (doc) parts.push(renderDoc(doc))
      return text(limitMarkdown(parts.join('\n\n'), limitOf(args), { tool: 'get_setup', args: { target: args.target, topic: args.topic, maxChars: 30000 } }))
    }

    if (format === 'json') {
      return jsonResult('setup', {
        target: args.target,
        markdown: args.target === 'nuxt' ? NUXT_SETUP : VUE_SETUP,
        module: args.target === 'nuxt' ? nuxt.module : null,
        options: args.target === 'nuxt' ? nuxt.options : null,
        localePresets: nuxt.localePresets,
        optionalEntries: nuxt.optionalEntries,
        autoImports: args.target === 'nuxt' ? nuxt.autoImports : null,
        docs: (nuxt.docs ?? []).map(d => ({ id: d.id, title: d.title, summary: d.summary }))
      })
    }

    const lines: string[] = [args.target === 'nuxt' ? `# Setup: Nuxt module ${nuxt.module?.name ?? '@m3ui-vue/nuxt'} ${nuxt.module?.version ?? ''}`.trim() : '# Setup: Vue 3 + Vite', '']
    lines.push(args.target === 'nuxt' ? NUXT_SETUP : VUE_SETUP)
    if (nuxt.setup?.markdown && args.target === 'nuxt') lines.push('', sectionBody(nuxt.setup.markdown))
    const presets = Object.entries(nuxt.localePresets ?? {})
    if (presets.length) {
      lines.push(
        '',
        '## Locale presets',
        '',
        `English is built in. Presets: ${presets.map(([lang, name]) => `${code(lang)} (${code(name)})`).join(', ')}, imported from ${code('@m3ui-vue/m3ui-vue/locales')}${args.target === 'nuxt' ? ' or chosen by language code in `m3ui.locale` (`\'auto\'` follows @nuxtjs/i18n)' : ''}. No Polish preset: use a \`Partial<M3Locale>\` (get_locale_keys; recipe polish-locale).`
      )
    }
    if (optional.length) {
      lines.push('', '## Optional entry points', '', ENTRY_NOTE, '', table(['Entry point', 'Peer package'], optional.map(([entry, peer]) => [code(entry), code(peer)])))
    }
    if (args.target === 'nuxt' && nuxt.options?.length) {
      lines.push('', '## Module options (`m3ui` key)', '', table(['Option', 'Type', 'Default', 'Description'], nuxt.options.map(o => [code(o.name), code(o.type), o.default ? code(o.default) : '', o.description.length > 140 ? `${o.description.slice(0, 139)}…` : o.description])))
    }
    if (args.target === 'nuxt' && (nuxt.docs ?? []).length) {
      lines.push('', '## Module docs', '', ...nuxt.docs.map(d => `- **${d.id}** — ${d.title}: ${d.summary ?? ''} → get_setup({"target":"nuxt","topic":"${d.id}"})`))
    }
    lines.push('', 'Option details: get_setup({"target":"nuxt","topic":"<option>"}). Components: list_components. Theme tokens: get_tokens.')
    return text(limitMarkdown(lines.join('\n'), limitOf(args), { tool: 'get_setup', args: { target: args.target, maxChars: 30000 } }, 'Use `topic` for one option or doc.'))
  }
})
