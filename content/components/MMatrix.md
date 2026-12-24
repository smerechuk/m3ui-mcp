---
name: MMatrix
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "1.19.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMatrix }
related: []
keywords: [matrix, math, edit, between, brackets, algebra, tap, away, determinant, inverse, transpose, rank]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMatrix.vue"
  - "docs@e5c48b9:src/pages/components/math/MMatrix.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A matrix you edit (or show) between brackets, with its algebra one tap away: determinant, inverse, transpose, rank and the reduced row echelon form, with every row operation listed (`R₂ ← R₂ − 3·R₁`) and worked in exact fractions when the entries are fractions. Cells take numbers, fractions and expressions (`1/3`, `-2.5`, `√2`, `pi/4`); arrow keys move between cells, Enter goes down, and a block pasted from a spreadsheet fills from the cell it's pasted in. `resizable` adds buttons for rows and columns. Plain HTML, no dependencies: from the `/math` entry point. Not an M3 spec component.

## Examples

### Editor with Tools

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const a = ref([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]])
</script>

<template>
  <MMatrix v-model="a" name="A" resizable tools />
</template>
```

### Some Tools, Round Brackets

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const b = ref([[1, 2], [3, 4]])
</script>

<template>
  <MMatrix v-model="b" name="B" brackets="round" :tools="['det', 'inverse']" />
</template>
```

### Read Only

```vue
<script setup lang="ts">
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const shown = [[1, 0.5, 0], [0, 1, -1 / 3], [0, 0, 1]]
const system = [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]
</script>

<template>
  <div class="flex flex-wrap items-start gap-8">
    <MMatrix :model-value="shown" readonly />
    <MMatrix :model-value="system" readonly :augmented="3" :tools="['rref']" />
    <MMatrix :model-value="shown" readonly :fractions="false" brackets="none" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MMatrix.vue and https://m3ui.dev/components/math/mmatrix
