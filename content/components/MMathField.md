---
name: MMathField
category: math
entry: "@m3ui-vue/m3ui-vue/math-tex"
m3: null
since: "1.19.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMathField }
related: [MFunctionPlot]
keywords: [math, field, typing, formula, typeset, preview, type, keyboard, symbols]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMathField.vue"
  - "docs@e5c48b9:src/pages/components/math/MMathField.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A field for typing a formula, with its typeset preview as you type and a keyboard of math symbols. In `expr` mode (default) people type the way a calculator or plotter reads it (`2x^2 - sin(x)/3`, `√(1-x²)`); the field parses it, shows where it's wrong, and hands you the tree and its TeX. In `tex` mode they type TeX itself. The keyboard is a panel under the field, opened with the button at its end (or always open with `keyboard="always"`); its keys type at the caret without taking the focus away. Pass `inputmode="none"` to keep a phone's own keyboard away while using it. Other attributes go to the `<input>`, as on `MTextField`. Needs `katex` and its stylesheet for the preview, like `MMath`. Available from the `/math-tex` entry point. Not an M3 spec component.

## Examples

### Expression into a Plot

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MFunctionPlot } from '@m3ui-vue/m3ui-vue/math'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const expr = ref('sin(x)^2 + x/4')
const fns = computed(() => [{ fn: expr.value }])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MMathField v-model="expr" label="y = f(x)" />
    <MFunctionPlot :functions="fns" class="w-full" />
  </div>
</template>
```

### TeX Mode, Keyboard Open

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const texSrc = ref('\\frac{1}{\\sqrt{2\\pi}} e^{-\\frac{x^2}{2}}')
</script>

<template>
  <MMathField v-model="texSrc" label="TeX" mode="tex" keyboard="always" variant="outlined" class="w-full" />
</template>
```

### Only the On-Screen Keyboard

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const typed = ref('2(x+1)')
</script>

<template>
  <MMathField v-model="typed" label="Answer" keyboard="always" inputmode="none" class="w-full max-w-md" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MMathField.vue and https://m3ui.dev/components/math/mmathfield
