import { describe, expect, it } from 'vitest'
import { createContext } from '../../src/create-server.ts'
import { checkTemplate } from '../../src/tools/check-template.ts'
import listComponents from '../../src/tools/list-components.ts'

// Nuxt-only checks of check_template and the ssr filter of list_components. They need the real data/ index.
const ctx = createContext()
const codes = (code: string, target: 'vue' | 'nuxt') => checkTemplate(code, ctx, target).issues.map(i => `${i.severity}:${i.code}`)

describe('check_template: Nuxt composable names', () => {
  it('rejects a useM3* name the module does not register, with a suggestion', () => {
    const r = checkTemplate('<script setup lang="ts">\nconst t = useM3Toats()\n</script>\n<template><div /></template>', ctx, 'nuxt')
    const issue = r.issues.find(i => i.code === 'unknown-composable')
    expect(issue?.severity).toBe('error')
    expect(issue?.suggestion).toContain('useM3Toast()')
  })

  it('accepts the real aliases', () => {
    const c = codes('<script setup lang="ts">\nconst toast = useM3Toast()\nconst theme = useM3Theme()\n</script>\n<template><div /></template>', 'nuxt')
    expect(c).not.toContain('error:unknown-composable')
  })
})

describe('check_template: Nuxt optional entry points', () => {
  it('notes the peer package once per entry point in Nuxt only', () => {
    const tpl = '<MChart type="bar" :data="d" /><MChart type="line" :data="d" />'
    expect(codes(tpl, 'nuxt').filter(c => c === 'info:nuxt-optional-peer')).toHaveLength(1)
    expect(codes(tpl, 'vue')).not.toContain('info:nuxt-optional-peer')
  })

  it('says nothing for main-entry components', () => {
    expect(codes('<MButton>OK</MButton>', 'nuxt')).not.toContain('info:nuxt-optional-peer')
  })
})

describe('check_template: client-only components', () => {
  it('warns about MQRScanner outside <ClientOnly> in Nuxt', () => {
    expect(codes('<MQRScanner />', 'nuxt')).toContain('warning:ssr-client-only')
    expect(codes('<MQRScanner />', 'vue')).not.toContain('warning:ssr-client-only')
  })

  it('is quiet inside <ClientOnly> or with a detector', () => {
    expect(codes('<ClientOnly><MQRScanner /></ClientOnly>', 'nuxt')).not.toContain('warning:ssr-client-only')
    expect(codes('<client-only><div><MQRScanner /></div></client-only>', 'nuxt')).not.toContain('warning:ssr-client-only')
    expect(codes('<MQRScanner :detector="readFrame" />', 'nuxt')).not.toContain('warning:ssr-client-only')
  })
})

describe('list_components: ssr filter', () => {
  it('lists only components with the requested status', async () => {
    const res = await listComponents.handler({ ssr: 'client-only', format: 'json' } as never, ctx as never)
    const body = JSON.parse((res as { content: { text: string }[] }).content[0]!.text)
    const items = body.data.items as { name: string, ssr: string }[]
    expect(items.length).toBeGreaterThan(0)
    expect(items.every(i => i.ssr === 'client-only')).toBe(true)
    expect(items.map(i => i.name)).toContain('MQRScanner')
  })
})

describe('check_template: wywołania w komentarzach i napisach', () => {
  it('nie zgłasza braku importu dla use*() w napisie ani komentarzu', () => {
    const src = '<script setup lang="ts">\n// later: useToast()\nconst props = [{ description: "defaults come from useLocale()" }]\nconst t = `${"x"} useTheme()`\n</script>\n<template><div /></template>'
    expect(codes(src, 'vue')).not.toContain('error:missing-import')
  })

  it('dalej zgłasza prawdziwe wywołanie, także w ${…} i z poprawną linią', () => {
    const r = checkTemplate('<script setup lang="ts">\nconst a = "x"\nconst b = `${useToast()}`\n</script>\n<template><div /></template>', ctx, 'vue')
    const issue = r.issues.find(i => i.code === 'missing-import')
    expect(issue?.message).toContain('useToast')
    expect(issue?.line).toBe(3)
  })
})
