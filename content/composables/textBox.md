---
name: textBox
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [itemBox, hitItem, itemSvg, unionBox, MDrawCanvas]
keywords: [text box, text bounds, text size estimate, label size, annotation, multiline text, hit area, ramka tekstu, rozmiar tekstu, oszacowanie, etykieta, adnotacja, tekst wielowierszowy, obszar kliknięcia]
sources:
  - "pkg:src/composables/drawGeometry.ts:34-41"
  - "pkg:src/composables/drawGeometry.ts:206-211"
  - "pkg:src/composables/drawGeometry.ts:353-357"
  - "pkg:src/components/MDrawCanvas.vue:540-589"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
  - "pkg:src/draw.ts:6-24"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Estimates the box of a text item from its characters: top-left at `at`, width from the longest line, height from the number of lines. It is "good enough to hit and select" text, not a measurement (source: pkg:src/composables/drawGeometry.ts:206-211).

## Usage

- Input is `{ at, text, size }` (a `Pick<DrawText, ...>`), so you can call it before the item has an `id` or colour, for example to size an input overlay.
- `itemBox`, `hitItem` and `inLasso` call it for text items; use it directly only when you need the text area itself (source: pkg:src/composables/drawGeometry.ts:215; pkg:src/composables/drawGeometry.ts:262; pkg:src/composables/drawGeometry.ts:324).
- For exact layout (wrapping, widths of proportional fonts) measure in the DOM (`getBBox` on the rendered `<text>`); this function only counts characters.

## Returns

`DrawBox` (source: pkg:src/composables/drawGeometry.ts:208-211).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Lines are split on `\n` (source: pkg:src/composables/drawGeometry.ts:209).
- Width is `max(size, longestLineLength * size * 0.56)`; height is `lines * size * 1.25` (the line height constant `LINE_HEIGHT` is 1.25) (source: pkg:src/composables/drawGeometry.ts:206; pkg:src/composables/drawGeometry.ts:210).
- `x` and `y` are `at[0]` and `at[1]`: the top-left corner of the text, not the baseline (source: pkg:src/composables/drawGeometry.ts:210; pkg:src/composables/drawGeometry.ts:34-41).
- When exported, the first line's baseline is `size * 0.95` below `at.y`, later lines are `size * 1.25` apart, so the box height matches the drawn text roughly (source: pkg:src/composables/drawGeometry.ts:353-357).
- The 0.56 factor is an average character width for a sans-serif font; wide capitals or CJK characters overflow it, narrow ones leave a gap (inferred from source: pkg:src/composables/drawGeometry.ts:210).
- The `LINE_HEIGHT` constant is exported from the module file but not from the public `draw` entry point (source: pkg:src/draw.ts:6-24).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { textBox } from '@m3ui-vue/m3ui-vue/draw'

const box = textBox({ at: [10, 20], text: 'Regał A\nPółka 3', size: 16 })
// { x: 10, y: 20, width: 7 * 16 * 0.56 = 62.72, height: 2 * 16 * 1.25 = 40 }
</script>

<template>
  <pre>{{ box }}</pre>
</template>
```

### Typical: a dashed frame behind a text item

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { textBox, itemSvg, type DrawText } from '@m3ui-vue/m3ui-vue/draw'

const note: DrawText = { id: 'n1', type: 'text', at: [20, 20], text: 'Sprawdź etykietę', size: 20, color: '#1d1b20' }
const box = computed(() => textBox(note))
const markup = computed(() => itemSvg(note))
</script>

<template>
  <svg viewBox="0 0 260 80" class="w-full">
    <g v-html="markup" />
    <rect :x="box.x" :y="box.y" :width="box.width" :height="box.height" fill="none" class="stroke-outline" stroke-dasharray="3 3" />
  </svg>
</template>
```

### Advanced: place an input over the text being edited

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { textBox } from '@m3ui-vue/m3ui-vue/draw'

const draft = ref('Nowa notatka')
const at: [number, number] = [40, 30]
const size = 18
const zoom = 1.5 // current canvas zoom

const style = computed(() => {
  const b = textBox({ at, text: draft.value, size })
  return {
    position: 'absolute' as const,
    left: `${b.x * zoom}px`,
    top: `${b.y * zoom}px`,
    minWidth: `${b.width * zoom}px`,
    height: `${b.height * zoom}px`,
    fontSize: `${size * zoom}px`,
  }
})
</script>

<template>
  <div class="relative h-48">
    <textarea v-model="draft" :style="style" class="bg-transparent outline-none" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { textBox } from '@m3ui-vue/m3ui-vue/draw'

const width = computed(() => textBox({ at: [0, 0], text: 'A4', size: 12 }).width)
</script>

<template>
  <span>{{ width }}</span>
</template>
```

## Pitfalls

- It is an estimate: a text drawn in a wide font can spill out of the box, so clicks on the spilled part will miss. Add `tolerance` in `hitItem` if needed (source: pkg:src/composables/drawGeometry.ts:263).
- Empty text still has a box of `size` x `size * 1.25` (one empty line) (inferred from source: pkg:src/composables/drawGeometry.ts:209-210).
- `at` is the top-left corner. Drawing text with `<text x y>` yourself puts the baseline at `y`, so the text appears above the box; use `itemSvg` or add `size * 0.95` (source: pkg:src/composables/drawGeometry.ts:355-356).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@5999b7c:CHANGELOG.md:412).
