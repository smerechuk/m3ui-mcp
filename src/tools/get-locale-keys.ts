import { z } from 'zod'
import { code, commonShape, formatOf, jsonList, limitMarkdown, limitOf, list, table, text } from '../format.ts'
import { normalize } from '../text.ts'
import { defineTool } from '../tool.ts'

export default defineTool({
  name: 'get_locale_keys',
  title: 'List M3Locale keys (built-in texts)',
  description:
    'Keys of the `M3Locale` object (the library\'s built-in texts: "Search...", "No results", "Close", dialog buttons, date and table labels) with the English default and the components that use each key, plus the shipped presets (es, fr, pt, de, ja, zh, ko; there is no Polish preset: write a `Partial<M3Locale>` and pass it to `createM3UI({ locale })` or the Nuxt option `m3ui.locale`; see the recipe polish-locale). Filter by `prefix` (key start, case-insensitive), `component` (keys used by one component) or `query` (substring of key or English text).',
  shape: {
    prefix: z.string().optional().describe('Key prefix, e.g. "date", "table", "pagination".'),
    component: z.string().optional().describe('Component name, e.g. "MDataTable": keys it uses.'),
    query: z.string().optional().describe('Substring of the key or of the English text, e.g. "results".'),
    offset: z.number().int().min(0).optional().describe('Key offset for paging long results (from a previous truncated response).'),
    ...commonShape
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const max = limitOf(args)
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
    const offset = Math.min(args.offset ?? 0, allKeys.length)
    const keys = offset > 0 ? allKeys.slice(offset) : allKeys
    const polishNote
      = 'No Polish preset ships with the library: copy the keys you need into a `Partial<M3Locale>` (missing keys fall back to English).'
    if (format === 'json') {
      return jsonList(
        'locale-keys',
        { total: file.keys.length, matched: allKeys.length, offset, presets: file.presets, note: polishNote },
        'keys',
        keys,
        max,
        shown => ({
          tool: 'get_setup',
          args: {
            topic: 'locale-keys',
            ...(args.prefix ? { prefix: args.prefix } : {}),
            ...(args.component ? { component: args.component } : {}),
            ...(args.query ? { query: args.query } : {}),
            offset: offset + shown,
            format: 'json',
            maxChars: max,
          },
        })
      )
    }
    const filters = [prefix && `prefix=${prefix}`, component && `component=${args.component}`, query && `query=${args.query}`].filter(Boolean).join(', ')
    const lines = [`# M3Locale keys${filters ? ` (${filters})` : ''}: ${keys.length} of ${file.keys.length}`, '']
    lines.push(`Presets: ${file.presets.map(p => `${code(p.name)} (${p.lang})`).join(', ') || '—'} from ${code(file.presets[0]?.entry ?? '@m3ui-vue/m3ui-vue/locales')}; English is built in. ${polishNote}`)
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
    return text(
      limitMarkdown(lines.join('\n'), limitOf(args), { tool: 'get_setup', args: { topic: 'locale-keys', prefix: args.prefix ?? '…', maxChars: 30000 } }, 'Narrow with `prefix`, `component` or `query`.')
    )
  }
})
