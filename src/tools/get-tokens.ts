import { z } from 'zod'
import { code, table, withData } from '../format.ts'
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

/**
 * Every class name of the everyday groups on a few lines. Stage 6 (run2): 13 of 30 agents guessed classes such as
 * `text-on-error-container` or `divide-outline-variant` because an intent answer shows four tokens and a full table is
 * long; this list lets them check that a name exists without another call.
 */
export function classNames(groups: Record<string, TokenRecord[]>): string {
  const names = (g: string, keep: (t: TokenRecord) => boolean = () => true) => (groups[g] ?? []).filter(keep).map((t) => t.name)
  const plainType = names('typescale', (t) => !t.name.endsWith('-emphasized'))
  return [
    '## Class names',
    '',
    `- Color roles, with any color utility (\`bg-\`, \`text-\`, \`border-\`, \`divide-\`, \`ring-\`, \`fill-\`): ${names('color', (t) => !/;\s*prefer\b/i.test(t.use ?? '')).join(', ')}`,
    `- Type (\`text-\`): ${plainType.join(', ')}; each also as \`-emphasized\``,
    `- Radius (\`rounded-\`): ${names('radius').join(', ')}; fully round: Tailwind \`rounded-full\``,
    `- Elevation (\`shadow-\`): ${names('elevation').join(', ')}`,
    `- Spacing (\`p-\`, \`m-\`, \`gap-\`): ${names('spacing').join(', ')}`,
  ].join('\n')
}

export default defineTool({
  name: 'get_tokens',
  title: 'Get M3UI theme tokens',
  description:
    'Material 3 design tokens shipped by M3UI as CSS variables and Tailwind utilities: color roles (bg-surface-container, text-on-surface-variant…), typescale (text-title-medium…), radius (rounded-*), elevation (shadow-elevation-*), easing, duration, spacing (p-space-200, gap-space-100: the 8dp scale since 1.10.0), palettes (data-palette) and utilities. Without `group` returns an overview; with `group` the full table with Tailwind classes and M3 meaning. To pick a token for a purpose pass an intent.',
  shape: {
    group: z.enum(TOKEN_GROUPS).optional().describe('Token group.'),
  },
  handler(args, { store }) {
    const file = store.tokens()
    const groups = file.groups ?? {}
    if (!args.group) {
      const overview = TOKEN_GROUPS.map((g) => ({ group: g, count: (groups[g] ?? []).length, sample: (groups[g] ?? []).slice(0, 6).map((t) => t.name) }))
      const lines = ['# Theme tokens', '', ...overview.map((o) => `- **${o.group}** (${o.count}): ${o.sample.join(', ')}${o.count > o.sample.length ? ', …' : ''} → tokens({"group":"${o.group}"})`)]
      lines.push('', classNames(groups))
      lines.push('', 'Tokens are Tailwind utilities on top of CSS variables (e.g. `bg-surface-container`, `text-on-surface-variant`, `text-title-medium`, `rounded-lg`). For "which token for X" use tokens({"intent":"…"}).')
      return withData(lines.join('\n'), { mode: 'groups', items: overview })
    }
    const allTokens = groups[args.group] ?? []
    const body = [`# Tokens: ${args.group} (${allTokens.length})`, '', allTokens.length ? tokenTable(args.group, allTokens) : 'No tokens in this group.'].join('\n')
    return withData(body, { mode: 'group', group: args.group, items: allTokens })
  },
})
