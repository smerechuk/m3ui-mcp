import { describe, expect, it } from 'vitest'
import { createContext } from '../../src/create-server.ts'
import { checkTemplate } from '../../src/tools/check-template.ts'

// Run-time hazards found by reading the library source (see the MMenu and MChip cards). They need the real data/ index.
const ctx = createContext()
const codes = (code: string, target: 'vue' | 'nuxt') => checkTemplate(code, ctx, target).issues.map(i => `${i.severity}:${i.code}`)

describe('check_template: run-time hazards', () => {
  const grouped = '<MMenu variant="expressive"><MMenuItem label="A" /><MMenuDivider gap /><MMenuItem label="B" /></MMenu>'

  it('warns about a gap divider in an expressive menu under Nuxt only', () => {
    expect(codes(grouped, 'nuxt')).toContain('warning:ssr-hydration-risk')
    expect(codes(grouped, 'vue')).not.toContain('warning:ssr-hydration-risk')
  })

  it('stays quiet for the safe variants', () => {
    expect(codes('<MMenu variant="expressive"><MMenuItem label="A" /><MMenuDivider /><MMenuItem label="B" /></MMenu>', 'nuxt')).not.toContain('warning:ssr-hydration-risk')
    expect(codes('<MMenu variant="expressive"><MMenuDivider :gap="false" /></MMenu>', 'nuxt')).not.toContain('warning:ssr-hydration-risk')
    expect(codes('<MMenu variant="standard"><MMenuDivider gap /></MMenu>', 'nuxt')).not.toContain('warning:ssr-hydration-risk')
  })

  it('warns about a clickable removable generic chip, not about a typed one', () => {
    expect(codes('<MChip clickable removable>Tag</MChip>', 'vue')).toContain('warning:nested-interactive')
    expect(codes('<MChip type="input" removable>Tag</MChip>', 'vue')).not.toContain('warning:nested-interactive')
    expect(codes('<MChip clickable>Tag</MChip>', 'vue')).not.toContain('warning:nested-interactive')
  })
})
