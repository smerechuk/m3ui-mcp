---
name: truthTable
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [truth, table, math, expression, truthtable]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The truth table of an expression: `truthTable('p -> q')`. `variables` sets their order (and may add ones the expression doesn't use)

## Examples

### From an Expression

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSwitch, MTextField } from '@m3ui-vue/m3ui-vue'
import { MTruthTable, truthTable } from '@m3ui-vue/m3ui-vue/math'

const expr = ref('(p -> q) and not q -> not p')
const steps = ref(true)
// 'tautology' | 'contradiction' | 'contingency'
const kind = computed(() => truthTable(expr.value).kind)
</script>

<template>
  <MTextField v-model="expr" label="Expression" />
  <MSwitch v-model="steps" label="Steps" />
  <MTruthTable :expression="expr" :steps="steps" highlight="true" format="tf" />
  <p>{{ kind }}</p>
</template>
```
