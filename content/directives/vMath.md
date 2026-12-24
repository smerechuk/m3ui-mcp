---
name: vMath
directive: v-math
entry: "@m3ui-vue/m3ui-vue/math-tex"
globallyRegistered: false
ssr: ok
related: []
keywords: [math, math-tex, typesets, element, content, tex, katex, span, v-math, frac, display, "true"]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/directives/vMath.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Typesets an element's content as TeX with KaTeX: `<span v-math>\frac{a}{b}</span>`, `<p v-math.display="tex" />` or `v-math="{ tex, display: true }"`. A formula that doesn't parse stays as text with the error as its title (`[data-math-error]` gets the error color). Needs `katex` and its stylesheet, like `MMath`. From `/math-tex`.

## Examples

### The v-math Directive

```vue
<template>
  <div class="w-full text-body-large text-on-surface">
    <p>Euler: <span v-math>e^{i\pi} + 1 = 0</span></p>
    <div v-math.display="'\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}'" />
  </div>
</template>
```
