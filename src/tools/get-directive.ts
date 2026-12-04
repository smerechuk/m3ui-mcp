import { z } from 'zod'
import { commonShape, formatOf, limitOf, notFound } from '../format.ts'
import { VALUE_SECTIONS, renderValue } from '../render-value.ts'
import { defineTool, findValue, suggestValues } from '../tool.ts'

export default defineTool({
  name: 'get_directive',
  title: 'Get M3UI directive',
  description:
    'Card of one M3UI directive (v-ripple, v-tooltip, v-state-layer, v-focus-ring, v-long-press, v-swipe, v-click-outside, …): signature, whether createM3UI() registers it globally or it must be imported, behavior, accessibility and examples. Accepts "vRipple", "v-ripple" or "ripple".',
  shape: {
    name: z.string().min(1).describe('Directive, e.g. "v-ripple" or "vRipple".'),
    sections: z.array(z.enum(VALUE_SECTIONS)).optional().describe('Sections to return, in card order (e.g. from a previous truncated response). Default: all, with summary and pitfalls right after the API.'),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const v = findValue(ctx.store, args.name)
    if (!v || v.kind !== 'directive') {
      const directives = ctx.store.values().filter((x) => x.kind === 'directive')
      const near = suggestValues(ctx.store, args.name.startsWith('v') ? args.name : `v-${args.name}`, (x) => x.kind === 'directive')
      return notFound(format, args.name, near.length ? near : directives.map((d) => d.directive ?? d.name).slice(0, 11))
    }
    return renderValue(v, ctx, format, limitOf(args), 'get_directive', args.sections)
  },
})
