---
name: MCalculator
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCalculator }
related: []
keywords: [calculator, math, scientific, expressions, precedence, parentheses, parser, eval, live, preview, result, degrees]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCalculator.vue"
  - "docs@e5c48b9:src/pages/components/math/MCalculator.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A scientific calculator: expressions with precedence and parentheses (the `/math` parser, no `eval`), live preview of the result, degrees or radians (v-model:angle), inverse functions behind `2nd`, memory keys, `Ans`, and a history of calculations (v-model:history) that you tap to reuse a result. Keys are M3 Expressive buttons that morph when pressed; the keyboard works too when it has focus: digits and operators, `^`, parentheses, `%`, Enter or `=`, Backspace, Escape to clear, and pasting an expression. `scientific` false leaves the basic keypad. The history sits beside the keypad when the calculator is wide enough, and behind a button otherwise. From the `/math` entry point. Not an M3 spec component.

## Examples

### Phone Size

```vue
<script setup lang="ts">
import { MCalculator } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <MCalculator class="w-full max-w-sm" />
</template>
```

### Basic

```vue
<script setup lang="ts">
import { MCalculator } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <MCalculator :scientific="false" :memory="false" :show-history="false" class="w-full max-w-xs" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MCalculator.vue and https://m3ui.dev/components/math/mcalculator
