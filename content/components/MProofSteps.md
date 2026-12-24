---
name: MProofSteps
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MProofSteps }
related: [MMath]
keywords: [proof, steps, math, step-by-step, solution, step, expression, justification, beside, numbered, down, rail]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MProofSteps.vue"
  - "docs@e5c48b9:src/pages/components/math/MProofSteps.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A step-by-step solution or proof: each step's expression with its justification beside it, numbered down a rail, with finer substeps folded under a toggle. `stepwise` reveals one step at a time (Next, Show all, Start over), for teaching or self-checking; each reveal is announced to screen readers. Expressions show as written (in the mono font) unless the `#expr` slot typesets them, e.g. with MMath from `/math-tex`. No dependencies: from the `/math` entry point. Not an M3 spec component.

## Examples

### Solution

```vue
<script setup lang="ts">
import { MProofSteps, type ProofStep } from '@m3ui-vue/m3ui-vue/math'

const equation: ProofStep[] = [
  { expr: '3(x − 2) + 4 = 2x + 7' },
  {
    expr: '3x − 2 = 2x + 7',
    reason: 'expand and collect',
    substeps: [
      { expr: '3x − 6 + 4 = 2x + 7', reason: 'distribute the 3' },
      { expr: '3x − 2 = 2x + 7', reason: '−6 + 4 = −2' },
    ],
  },
  { expr: 'x − 2 = 7', reason: 'subtract 2x from both sides' },
  { expr: 'x = 9', reason: 'add 2 to both sides' },
]
</script>

<template>
  <MProofSteps :steps="equation" class="w-full" />
</template>
```

### Typeset, One Step at a Time

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import { MProofSteps, type ProofStep } from '@m3ui-vue/m3ui-vue/math'

const proof: ProofStep[] = [
  { tex: '(a+b)^2 = (a+b)(a+b)', reason: 'definition of a square' },
  { tex: '= a(a+b) + b(a+b)', reason: 'distribute' },
  { tex: '= a^2 + ab + ba + b^2', reason: 'distribute again' },
  { tex: '= a^2 + 2ab + b^2', reason: 'ab = ba, collect like terms' },
]
const revealed = ref(1)
</script>

<template>
  <MProofSteps v-model:revealed="revealed" :steps="proof" stepwise class="w-full">
    <template #expr="{ step }">
      <MMath :tex="step.tex" />
    </template>
  </MProofSteps>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MProofSteps.vue and https://m3ui.dev/components/math/mproofsteps
