---
name: widthSizeClass
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.8.7"
related: [heightSizeClass, useWindowSizeClass, useDevice, viewportFromHeaders]
keywords: [width size class, breakpoint function, classify width, compact medium expanded large extra-large, window class from pixels, responsive helper, klasa szerokości, punkt graniczny, klasyfikacja szerokości, szerokość w pikselach, responsywność, układ adaptacyjny]
sources:
  - "pkg:src/composables/useWindowSizeClass.ts"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
  - "nuxt:dist/module.mjs"
  - "pkg:src/composables/useDevice.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue"
  - "https://m3ui.dev/composables/usewindowsizeclass.md"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Pure function: maps a width in px to the Material 3 width size class `'compact' | 'medium' | 'expanded' | 'large' | 'extra-large'` (source: pkg:src/composables/useWindowSizeClass.ts:10; pkg:src/composables/useWindowSizeClass.ts:13-19).

## Usage

- Use it where there is no component or no reactivity: server code, a test, a width you already measured (a `ResizeObserver` entry, a stored `m3-viewport` cookie) (source: docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue:40-46).
- Inside a component prefer `useWindowSizeClass()`, which keeps the class reactive and handles resize, element sizes and hydration (see that card).
- The input is in CSS px (the library treats them as dp). There is no unit handling: pass a number (source: pkg:src/composables/useWindowSizeClass.ts:5-9).

## Returns

`WidthSizeClass`. The breakpoints are lower-bound inclusive (source: pkg:src/composables/useWindowSizeClass.ts:13-19; pkg:src/__tests__/adaptiveLayouts.test.ts:36-40):

| Width (px) | Class |
|---|---|
| below 600 | `compact` |
| 600 to 839 | `medium` |
| 840 to 1199 | `expanded` |
| 1200 to 1599 | `large` |
| 1600 and up | `extra-large` |

## Behavior

- Total function: any number returns a class; there is no validation (`NaN` fails every comparison and returns `extra-large`, a negative number returns `compact`) (inferred from source: pkg:src/composables/useWindowSizeClass.ts:13-19).
- The test checks the boundaries `599, 600, 839, 840, 1199, 1200, 1599, 1600` (source: pkg:src/__tests__/adaptiveLayouts.test.ts:36-40).
- The class names and breakpoints follow androidx `WindowSizeClass` (width: medium 600, expanded 840, large 1200, extra-large 1600) (source: pkg:src/composables/useWindowSizeClass.ts:5-9).

## Examples

### Minimal

```ts
import { widthSizeClass } from '@m3ui-vue/m3ui-vue'

console.log(widthSizeClass(412))  // 'compact'
console.log(widthSizeClass(1280)) // 'large'
```

### Typical: column count from a measured width

```ts
import { widthSizeClass, type WidthSizeClass } from '@m3ui-vue/m3ui-vue'

const columnsByClass: Record<WidthSizeClass, number> = {
  compact: 1,
  medium: 2,
  expanded: 3,
  large: 4,
  'extra-large': 5,
}

export function columnsFor(widthPx: number): number {
  return columnsByClass[widthSizeClass(widthPx)]
}
```

The `Record<WidthSizeClass, …>` makes the compiler flag a missing class (source: pkg:src/composables/useWindowSizeClass.ts:10).

### Advanced: a viewport read from the `m3-viewport` cookie

```ts
import { viewportFromHeaders, widthSizeClass, type WidthSizeClass } from '@m3ui-vue/m3ui-vue'

// On the server: which layout will the first paint use for this request?
export function serverWidthClass(headers: Headers): WidthSizeClass {
  const viewport = viewportFromHeaders(headers)
  // `undefined` means nothing told: the library renders compact too
  return viewport ? widthSizeClass(viewport.width) : 'compact'
}
```

This mirrors what the adaptive layouts do with `initialState.viewport` (source: pkg:src/composables/useWindowSizeClass.ts:53-59).

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { widthSizeClass } from '@m3ui-vue/m3ui-vue'

// A function is not auto-imported (only use* composables are): import it from the package
const preview = widthSizeClass(768)
</script>

<template>
  <p>768 px to klasa {{ preview }}</p>
</template>
```

## Pitfalls

- It classifies a number you give it; it does not read the window. For the live window use `useWindowSizeClass()` (source: pkg:src/composables/useWindowSizeClass.ts:43-50).
- Width classes only: height has its own function with different bounds (`heightSizeClass`) (source: pkg:src/composables/useWindowSizeClass.ts:21-25).
- Not auto-imported in Nuxt: the module registers only names matching `use` plus a capital (source: nuxt:dist/module.mjs:59-64).
- The 768 px of `useDevice` is not a window size class boundary: `widthSizeClass(767)` is `medium`, while `useDevice().isMobile` is true there (source: pkg:src/composables/useDevice.ts:3; pkg:src/composables/useWindowSizeClass.ts:13-19).

## Demo

- Docs: https://m3ui.dev/composables/usewindowsizeclass.md
- Source: docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue
