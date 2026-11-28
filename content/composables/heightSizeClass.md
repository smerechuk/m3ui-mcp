---
name: heightSizeClass
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.8.7"
related: [widthSizeClass, useWindowSizeClass, MNavigationSuite]
keywords: [height size class, classify height, landscape phone, compact height, window height breakpoint, klasa wysokości, telefon poziomo, wysokość okna, niski ekran, punkt graniczny wysokości, układ adaptacyjny]
sources:
  - "pkg:src/composables/useWindowSizeClass.ts"
  - "pkg:src/components/MNavigationSuite.vue"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue"
  - "https://m3ui.dev/composables/usewindowsizeclass.md"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Pure function: maps a height in px to the Material 3 height size class `'compact' | 'medium' | 'expanded'` (source: pkg:src/composables/useWindowSizeClass.ts:11; pkg:src/composables/useWindowSizeClass.ts:21-25).

## Usage

- Use it outside components or for a height you already have; inside components use `useWindowSizeClass()` (see that card).
- Height matters for a phone held in landscape: the width is wide but the height is `compact`, so `MNavigationSuite` switches to a short bar with icons beside the labels instead of a rail (source: pkg:src/components/MNavigationSuite.vue:62-67; pkg:src/__tests__/adaptiveLayouts.test.ts:58-75).
- Input is in CSS px (treated as dp) (source: pkg:src/composables/useWindowSizeClass.ts:5-9).

## Returns

`HeightSizeClass` (source: pkg:src/composables/useWindowSizeClass.ts:21-25; pkg:src/__tests__/adaptiveLayouts.test.ts:41):

| Height (px) | Class |
|---|---|
| below 480 | `compact` |
| 480 to 899 | `medium` |
| 900 and up | `expanded` |

## Behavior

- Boundaries are lower-bound inclusive; the test checks `479, 480, 899, 900` (source: pkg:src/__tests__/adaptiveLayouts.test.ts:41).
- Total function with no validation (inferred from source: pkg:src/composables/useWindowSizeClass.ts:21-25).
- Breakpoints follow androidx `WindowSizeClass` (height: medium 480, expanded 900) (source: pkg:src/composables/useWindowSizeClass.ts:5-9).

## Examples

### Minimal

```ts
import { heightSizeClass } from '@m3ui-vue/m3ui-vue'

console.log(heightSizeClass(390)) // 'compact' (a phone in landscape)
console.log(heightSizeClass(915)) // 'expanded'
```

### Typical: is the screen too short for a tall header

```ts
import { heightSizeClass } from '@m3ui-vue/m3ui-vue'

export function useLargeHeader(heightPx: number): boolean {
  return heightSizeClass(heightPx) !== 'compact'
}
```

### Advanced: combine both axes to name a posture

```ts
import { heightSizeClass, widthSizeClass } from '@m3ui-vue/m3ui-vue'

export type Posture = 'phone-portrait' | 'phone-landscape' | 'roomy'

export function posture(width: number, height: number): Posture {
  if (widthSizeClass(width) === 'compact') return 'phone-portrait'
  if (heightSizeClass(height) === 'compact') return 'phone-landscape'
  return 'roomy'
}
```

This is the same order `MNavigationSuite` uses in `auto`: width first, then height (source: pkg:src/components/MNavigationSuite.vue:62-67).

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { heightSizeClass } from '@m3ui-vue/m3ui-vue'

const sample = heightSizeClass(800)
</script>

<template>
  <p>800 px wysokości to klasa {{ sample }}</p>
</template>
```

### Scenario: warehouse scanner on a phone in landscape

A scanner held sideways has a width above 600 px but a height under 480 px, so a layout that only looks at width puts a tall header and a rail in a short window. Check both with the function when you only have numbers (for example in a test), or with `useWindowSizeClass()` in the component.

```ts
import { heightSizeClass, widthSizeClass } from '@m3ui-vue/m3ui-vue'

export function scannerNeedsShortChrome(width: number, height: number): boolean {
  return widthSizeClass(width) !== 'compact' && heightSizeClass(height) === 'compact'
}
```

## Pitfalls

- There are three height classes, not five: no `large` or `extra-large` (source: pkg:src/composables/useWindowSizeClass.ts:11).
- A server without a viewport classifies `0` as `compact`; do not branch the server HTML on it without a viewport (inferred from source: pkg:src/composables/useWindowSizeClass.ts:57-59; pkg:src/composables/useWindowSizeClass.ts:21-25).
- A mobile browser's dynamic toolbars change `innerHeight`, so a height near 480 or 900 can flip class while scrolling (inferred from source: pkg:src/composables/useWindowSizeClass.ts:38-41).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:59-64).

## Demo

- Docs: https://m3ui.dev/composables/usewindowsizeclass.md
- Source: docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue
