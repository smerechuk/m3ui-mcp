import { z } from 'zod'
import { code, list, table, text } from '../format.ts'
import { normalize } from '../text.ts'
import { defineTool } from '../tool.ts'

export default defineTool({
  name: 'get_locale_keys',
  title: 'List M3Locale keys (built-in texts)',
  description:
    'Keys of the `M3Locale` object (the library\'s built-in texts: "Search...", "No results", "Close", dialog buttons, date and table labels) with the English default and the components that use each key, plus the shipped presets (listed in the answer; start from one and override single keys, or write a `Partial<M3Locale>` for a language without a preset, and pass it to `createM3UI({ locale })` or the Nuxt option `m3ui.locale`; see the recipe app-locale). Filter by `prefix` (key start, case-insensitive), `component` (keys used by one component) or `query` (substring of key or English text).',
  shape: {
    prefix: z.string().optional().describe('Key prefix, e.g. "date", "table", "pagination".'),
    component: z.string().optional().describe('Component name, e.g. "MDataTable": keys it uses.'),
    query: z.string().optional().describe('Substring of the key or of the English text, e.g. "results".'),
  },
  handler(args, { store }) {
    const file = store.locale()
    const prefix = args.prefix?.trim().toLowerCase()
    const query = args.query ? normalize(args.query) : null
    const component = args.component?.trim().toLowerCase()
    const allKeys = file.keys.filter((k) => {
      if (prefix && !k.key.toLowerCase().startsWith(prefix)) return false
      if (component && !(k.usedBy ?? []).some(u => u.toLowerCase() === component)) return false
      if (query && !normalize(k.key).includes(query) && !normalize(k.en ?? '').includes(query)) return false
      return true
    })
    const keys = allKeys
    const customNote
      = 'For a language without a preset, copy the keys you need into a `Partial<M3Locale>` (missing keys fall back to English).'
    const filters = [prefix && `prefix=${prefix}`, component && `component=${args.component}`, query && `query=${args.query}`].filter(Boolean).join(', ')
    const lines = [`# M3Locale keys${filters ? ` (${filters})` : ''}: ${keys.length} of ${file.keys.length}`, '']
    lines.push(`Presets: ${file.presets.map(p => `${code(p.name)} (${p.lang})`).join(', ') || '—'} from ${code(file.presets[0]?.entry ?? '@m3ui-vue/m3ui-vue/locales')}; English is built in. ${customNote}`)
    lines.push('')
    if (!keys.length) {
      lines.push('No keys match. Call without filters, or try a shorter prefix.')
      return text(lines.join('\n'))
    }
    lines.push(
      table(
        ['Key', 'English default', 'Used by'],
        keys.map((k) => {
          const used = k.usedBy ?? []
          return [code(k.key), code(k.en), used.length > 4 ? `${list(used.slice(0, 4))} +${used.length - 4}` : list(used)]
        })
      )
    )
    return text(lines.join('\n'))
  }
})
