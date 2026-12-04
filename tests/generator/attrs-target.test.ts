import { describe, expect, it } from 'vitest'
import { attrsTarget } from '../../scripts/build-index.ts'

const sfc = (template: string, script = '') => `<script setup lang="ts">\n${script}\n</script>\n<template>\n${template}\n</template>\n`

describe('attrsTarget: dokąd trafiają niezadeklarowane atrybuty i natywne zdarzenia', () => {
  it('jeden natywny korzeń', () => {
    expect(attrsTarget(sfc('<button class="x"><slot /></button>'))).toBe('<button>')
  })

  it('korzeń będący komponentem', () => {
    expect(attrsTarget(sfc('<MTextField v-model="v" />'))).toBe('MTextField')
  })

  it('<component :is> z tagiem z computed (jak MButton)', () => {
    expect(attrsTarget(sfc('<component :is="tag"><slot /></component>', "const tag = computed(() => props.to ? 'RouterLink' : 'button')"))).toBe('<button>')
  })

  it('v-if / v-else to wciąż jeden korzeń', () => {
    expect(attrsTarget(sfc('<a v-if="href" :href="href" />\n<span v-else />'))).toBe('<a>')
  })

  it('inheritAttrs: false i v-bind="$attrs" na wewnętrznym elemencie', () => {
    expect(attrsTarget(sfc('<label><input v-bind="$attrs" /></label>', 'defineOptions({ inheritAttrs: false })'))).toBe('<input>')
  })

  it('kilka korzeni bez $attrs: nieznane (null)', () => {
    expect(attrsTarget(sfc('<div />\n<div />'))).toBeNull()
  })

  it('inheritAttrs: false bez $attrs: nieznane (null)', () => {
    expect(attrsTarget(sfc('<div />', 'defineOptions({ inheritAttrs: false })'))).toBeNull()
  })
})
