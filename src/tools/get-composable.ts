import { z } from 'zod'
import { commonShape, formatOf, limitOf, notFound } from '../format.ts'
import { VALUE_SECTIONS, renderValue } from '../render-value.ts'
import { defineTool, findValue, suggestValues } from '../tool.ts'

export default defineTool({
  name: 'get_composable',
  title: 'Get M3UI composable or function',
  description:
    'Card of one M3UI composable, function or constant from api.json `values` (e.g. useTheme, useToast, useWindowSizeClass, generateScheme, formatPhone): generated signature, entry point, plus curated returns, lifecycle/SSR, behavior, examples and pitfalls (and its optional Nuxt auto-import alias such as useM3Theme). For directives use get_directive.',
  shape: {
    name: z.string().min(1).describe('Name, e.g. "useToast" (also accepts Nuxt alias "useM3Toast").'),
    sections: z.array(z.enum(VALUE_SECTIONS)).optional().describe('Sections to return, in card order. Default: all, with summary, returns and pitfalls right after the API ("api" = signature).'),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const v = findValue(ctx.store, args.name)
    if (!v) {
      return notFound(format, args.name, suggestValues(ctx.store, args.name), 'Use list_composables or search({"query":"…","kind":"composable"}).')
    }
    return renderValue(v, ctx, format, limitOf(args), v.kind === 'directive' ? 'get_directive' : 'get_composable', args.sections)
  },
})
