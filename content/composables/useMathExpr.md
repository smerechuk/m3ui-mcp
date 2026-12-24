---
name: useMathExpr
kind: composable
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: true, name: useM3MathExpr }
ssr: ok
since: "1.19.0"
related: []
keywords: [math, expr, expression, typed, user, parsed, changes, tree, parse, error, position, incomplete]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useMathExpr.ts"
  - "docs@e5c48b9:src/pages/composables/useMathExpr.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A math expression typed by the user, parsed as it changes: the tree, the parse error (with its position) while it's incomplete, its TeX for `MMath`, its variables, and functions to evaluate it. Nothing here throws: an expression that doesn't parse gives `node` null and `error` set, and `evaluate` gives NaN. ```ts const { tex, error, evaluate } = useMathExpr(source, { variables: ['x'] }) evaluate({ x: 2 }) ```.

## Examples

### Parse, Evaluate, Differentiate

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { useMathExpr, mathToString } from '@m3ui-vue/m3ui-vue/math'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const source = ref('x^2 sin(x)')
const x = ref('1.5')
const { tex, error, variables, evaluate, derivative } = useMathExpr(source)
const value = computed(() => evaluate({ x: Number(x.value) }))
const d = computed(() => derivative('x'))
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_8rem]">
      <MTextField v-model="source" label="Expression" class="font-mono" :error="error ? `${error.message} (at ${error.index})` : undefined" />
      <MTextField v-model="x" label="x =" type="number" />
    </div>
    <div class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-body-medium">
      <span class="text-on-surface-variant">TeX</span><MMath v-if="tex" :tex="tex" />
      <span class="text-on-surface-variant">Variables</span><span class="font-mono">{{ variables.join(', ') || '—' }}</span>
      <span class="text-on-surface-variant">Value</span><span class="font-mono">{{ Number.isNaN(value) ? 'NaN' : +value.toPrecision(10) }}</span>
      <span class="text-on-surface-variant">d/dx</span><MMath v-if="d" :expr="mathToString(d)" />
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useMathExpr.vue and https://m3ui.dev/composables/usemathexpr
