---
name: mathToString
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.19.0"
related: []
keywords: [math, string, prints, expression, back, text, parentheses, needs, sin]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/mathExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Prints an expression back as text, with only the parentheses it needs: `2*x^2 - sin(x)`.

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
