---
name: MMath
category: math
entry: "@m3ui-vue/m3ui-vue/math-tex"
m3: null
since: "1.19.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMath }
related: [MTextField]
keywords: [math, formula, typeset, katex, inline, sentence, centered, block, display]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMath.vue"
  - "docs@e5c48b9:src/pages/components/math/MMath.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A formula, typeset by KaTeX: inline in a sentence or as its own centered block (`display`). Give it TeX (`tex="\frac{a}{b}"`) or a plain expression people type (`expr="x^2/2 + sin x"`, converted with `mathToTeX`). TeX that doesn't parse shows its source in the error color, with KaTeX's message as a tooltip, and fires `error`. Needs `katex` (an optional peer) and its stylesheet: `import 'katex/dist/katex.min.css'`. Renders on the server too. Available from the `/math-tex` entry point. Not an M3 spec component.

## Examples

### Inline and Display

```vue
<script setup lang="ts">
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
</script>

<template>
  <div class="w-full text-body-large text-on-surface">
    <p>The roots of <MMath tex="ax^2 + bx + c = 0" /> are</p>
    <MMath display tag="1" tex="x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}" />
  </div>
</template>
```

### From an Expression

```vue
<script setup lang="ts">
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
</script>

<template>
  <MMath display expr="sin(x)^2 + sqrt(1 - x^2)/(2pi) + |x|" class="w-full" />
</template>
```

### Live TeX

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const tex = ref('\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}')
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MTextField v-model="tex" label="TeX" class="font-mono" />
    <MMath :tex="tex" display />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MMath.vue and https://m3ui.dev/components/math/mmath
