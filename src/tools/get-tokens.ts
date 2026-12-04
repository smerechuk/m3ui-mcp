import { z } from 'zod'
import { code, commonShape, formatOf, jsonList, limitMarkdown, limitOf, table, text } from '../format.ts'
import { defineTool } from '../tool.ts'
import type { TokenRecord } from '../types.ts'

const TOKEN_GROUPS = ['color', 'typescale', 'radius', 'elevation', 'easing', 'duration', 'spacing', 'palettes', 'utilities'] as const

function tokenValue(t: TokenRecord): { light: string; dark: string } {
  const v = t.value
  if (v === null || v === undefined) return { light: '', dark: '' }
  if (typeof v === 'string') return { light: v, dark: '' }
  return { light: v.light ?? '', dark: v.dark ?? '' }
}

function tokenTable(group: string, tokens: TokenRecord[]): string {
  if (group === 'palettes') {
    return table(['Palette', 'Label', 'Contrast', 'Use'], tokens.map((t) => [code(t.name), t.label ?? '', (t.contrast ?? []).join(', '), `\`data-palette="${t.name}"\``]))
  }
  if (group === 'utilities') return table(['Utility class', 'Source'], tokens.map((t) => [code(t.name), t.source ?? '']))
  if (group === 'color') {
    return table(
      ['Token', 'Tailwind', 'CSS var', 'Light', 'Dark', 'Use'],
      tokens.map((t) => {
        const v = tokenValue(t)
        return [code(t.name), (t.tailwind ?? []).map((x) => code(x)).join(' '), code(t.cssVar), code(v.light), code(v.dark), t.use ?? '']
      }),
    )
  }
  return table(
    ['Token', 'Tailwind', 'CSS var', 'Value', 'Use'],
    tokens.map((t) => [code(t.name), (t.tailwind ?? []).map((x) => code(x)).join(' '), code(t.cssVar), code(tokenValue(t).light), t.use ?? '']),
  )
}

export default defineTool({
  name: 'get_tokens',
  title: 'Get M3UI theme tokens',
  description:
    'Material 3 design tokens shipped by M3UI as CSS variables and Tailwind utilities: color roles (bg-surface-container, text-on-surface-variant…), typescale (text-title-medium…), radius (rounded-*), elevation (shadow-elevation-*), easing, duration, spacing (p-space-200, gap-space-100: the 8dp scale since 1.10.0), palettes (data-palette) and utilities. Without `group` returns an overview; with `group` the full table with Tailwind classes and M3 meaning. To pick a token for a purpose use find_token.',
  shape: {
    group: z.enum(TOKEN_GROUPS).optional().describe('Token group.'),
    offset: z.number().int().min(0).optional().describe('Token offset for paging long JSON results.'),
    ...commonShape,
  },
  handler(args, { store }) {
    const format = formatOf(args)
    const max = limitOf(args)
    const file = store.tokens()
    const groups = file.groups ?? {}
    if (!args.group) {
      const overview = TOKEN_GROUPS.map((g) => ({ group: g, count: (groups[g] ?? []).length, sample: (groups[g] ?? []).slice(0, 6).map((t) => t.name) }))
      if (format === 'json') return jsonList('token-groups', {}, 'groups', overview, max, () => null)
      const lines = ['# Theme tokens', '', ...overview.map((o) => `- **${o.group}** (${o.count}): ${o.sample.join(', ')}${o.count > o.sample.length ? ', …' : ''} → get_tokens({"group":"${o.group}"})`)]
      lines.push('', 'Tokens are Tailwind utilities on top of CSS variables (e.g. `bg-surface-container`, `text-on-surface-variant`, `text-title-medium`, `rounded-lg`). For "which token for X" use find_token({"intent":"…"}).')
      return text(limitMarkdown(lines.join('\n'), max, null))
    }
    const allTokens = groups[args.group] ?? []
    const offset = Math.min(args.offset ?? 0, allTokens.length)
    const tokens = offset > 0 ? allTokens.slice(offset) : allTokens
    if (format === 'json') {
      return jsonList('tokens', { group: args.group, total: allTokens.length, offset }, 'tokens', tokens, max, shown => ({
        tool: 'get_tokens',
        args: { group: args.group, offset: offset + shown, format: 'json', maxChars: max },
      }))
    }
    const body = [`# Tokens: ${args.group} (${allTokens.length})`, '', tokens.length ? tokenTable(args.group, tokens) : 'No tokens in this group.'].join('\n')
    return text(limitMarkdown(body, max, { tool: 'get_tokens', args: { group: args.group, maxChars: Math.min(30000, body.length + 400) } }))
  },
})
