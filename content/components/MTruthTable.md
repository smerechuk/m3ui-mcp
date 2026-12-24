---
name: MTruthTable
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTruthTable }
related: [MButton, MSwitch, MTextField]
keywords: [truth, table, math, generated, boolean, expression, xor, list, variables]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTruthTable.vue"
  - "docs@e5c48b9:src/pages/components/math/MTruthTable.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A truth table, generated from a boolean expression (`p and not q`, `A ∧ ¬B → C`, `(a || b) && !c`, `x xor y`, `AB' + C`) or from a list of variables. `steps` adds a column for each part of the expression; `highlight` marks the rows where it's true (or false, or the rows you pick). With `editable` the output column becomes buttons that toggle each row (v-model, an array of booleans in row order), for building a function or for exercises: give the expression too and `check` marks each answer right or wrong. Operators: not (`not ! ¬ ~`, postfix `'`), and (`and && & ∧ · *`, or side by side), or (`or || | ∨ +`), xor (`xor ^ ⊕ !=`), implies (`-> => →`), iff (`<-> <=> ↔ ==`), nand (`↑`), nor (`↓`); constants `1 0 true false`. From the `/math` entry point. Not an M3 spec component.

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

### Exercise

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MTruthTable } from '@m3ui-vue/m3ui-vue/math'

const answers = ref([false, false, false, false])
const check = ref(false)
</script>

<template>
  <MTruthTable v-model="answers" expression="p xor q" editable :check="check" output-label="?" />
  <MButton variant="tonal" @click="check = !check">{{ check ? 'Hide answers' : 'Check' }}</MButton>
</template>
```

### Design a Function

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTruthTable } from '@m3ui-vue/m3ui-vue/math'

const outputs = ref([false, false, false, true, false, true, true, true])
</script>

<template>
  <MTruthTable v-model="outputs" :variables="['A', 'B', 'C']" editable output-label="Y" highlight="true" />
  <pre>{{ outputs.map(Number).join('') }}</pre>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MTruthTable.vue and https://m3ui.dev/components/math/mtruthtable
