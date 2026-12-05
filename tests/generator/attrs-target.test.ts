import { describe, expect, it } from 'vitest'
import { attrsTarget } from '../../scripts/build-index.ts'

const sfc = (template: string, script = '') => `<script setup lang="ts">\n${script}\n</script>\n<template>\n${template}\n</template>\n`

describe('attrsTarget: where undeclared attributes and native events go', () => {
  it('a single native root', () => {
    expect(attrsTarget(sfc('<button class="x"><slot /></button>'))).toBe('<button>')
  })

  it('a root that is a component', () => {
    expect(attrsTarget(sfc('<MTextField v-model="v" />'))).toBe('MTextField')
  })

  it('<component :is> with a tag from computed (like MButton)', () => {
    expect(attrsTarget(sfc('<component :is="tag"><slot /></component>', "const tag = computed(() => props.to ? 'RouterLink' : 'button')"))).toBe('<button>')
  })

  it('v-if / v-else is still a single root', () => {
    expect(attrsTarget(sfc('<a v-if="href" :href="href" />\n<span v-else />'))).toBe('<a>')
  })

  it('inheritAttrs: false and v-bind="$attrs" on an inner element', () => {
    expect(attrsTarget(sfc('<label><input v-bind="$attrs" /></label>', 'defineOptions({ inheritAttrs: false })'))).toBe('<input>')
  })

  it('several roots without $attrs: unknown (null)', () => {
    expect(attrsTarget(sfc('<div />\n<div />'))).toBeNull()
  })

  it('inheritAttrs: false without $attrs: unknown (null)', () => {
    expect(attrsTarget(sfc('<div />', 'defineOptions({ inheritAttrs: false })'))).toBeNull()
  })
})
