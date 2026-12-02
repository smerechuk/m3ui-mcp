---
name: palettes
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: [useColorPalette, createM3UI, SEED_PALETTE, generateScheme, MScheme]
keywords: [palettes, palette list, built-in palettes, custom palettes, palette picker, 40 palettes, seed color, lista palet, wbudowane palety, własna paleta, wybór palety, kolor przewodni]
sources:
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/__tests__/useColorPalette.test.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/PalettesPage.vue"
  - "https://m3ui.dev/styles/palettes.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

The shared array of every colour palette as `{ id, label, seed }`: the 40 built-in ones plus whatever `createM3UI({ customPalettes })` adds; `useColorPalette().palettes` returns this same array (source: pkg:src/composables/useColorPalette.ts:7-15; pkg:src/composables/useColorPalette.ts:64; pkg:src/composables/useColorPalette.ts:308-310).

## Usage

- Use it to build a palette picker outside a component, or to look up a palette's `seed` colour for a swatch. Inside components prefer `useColorPalette().palettes` (same array).
- `seed` is the palette's key colour (for example `purple` is `#6750A4`, `teal` is `#006B5F`). It is a design input, not the palette's role colours; the roles come from `palettes.css` or a generated scheme (source: pkg:src/composables/useColorPalette.ts:10-14; pkg:src/composables/useColorPalette.ts:18-23).
- Built-in ids include `purple` (the baseline in `theme.css`), `blue`, `teal`, `green`, `red`, `orange`, a family of neutrals (`slate`, `graphite`, `charcoal`, `steel`...) and `monochrome` (source: pkg:src/composables/useColorPalette.ts:17-58).

## Behavior

- It has 40 entries before any custom ones and each entry has `id`, `label` and `seed` (source: pkg:src/__tests__/useColorPalette.test.ts:23-33).
- `createM3UI({ customPalettes })` mutates this array in place: a new `id` is pushed, the same `id` as an existing palette replaces it at its index. The change is global to the JS realm, not per app instance (source: pkg:src/plugin.ts:160-164).
- A custom palette without its own `[data-palette='<id>']` CSS gets its scheme generated from `seed` when selected; one with CSS keeps it (source: pkg:src/composables/useColorPalette.ts:217-226; pkg:src/__tests__/dynamicColor.test.ts:91-113).
- The `PaletteId` type lists only the built-in ids, derived from the same constant; accepted values for setters are `PaletteId | (string & {})`, so custom ids type-check (source: pkg:src/composables/useColorPalette.ts:60-61; pkg:src/composables/useColorPalette.ts:277).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { palettes } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <ul>
    <li v-for="p in palettes" :key="p.id">{{ p.label }} ({{ p.seed }})</li>
  </ul>
</template>
```

### Typical: swatches grouped by "has colour" vs neutrals

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { palettes, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, set } = useColorPalette()

// Neutrals are the palettes whose key colour has almost no chroma; the library does not mark them, so this is an app heuristic.
function chroma(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return Math.max(r!, g!, b!) - Math.min(r!, g!, b!)
}
const colourful = computed(() => palettes.filter((p) => chroma(p.seed) >= 24))
const neutral = computed(() => palettes.filter((p) => chroma(p.seed) < 24))
</script>

<template>
  <div v-for="group in [colourful, neutral]" :key="group[0]?.id" class="flex flex-wrap gap-2">
    <button
      v-for="p in group"
      :key="p.id"
      type="button"
      :aria-label="p.label"
      :aria-pressed="palette === p.id"
      class="size-9 rounded-full border-2"
      :class="palette === p.id ? 'border-on-surface' : 'border-transparent'"
      :style="{ backgroundColor: p.seed }"
      @click="set(p.id)"
    />
  </div>
</template>
```

### Advanced: register a brand palette before the app mounts

`customPalettes` is the supported way to add entries; this is the same thing done by hand, which also shows that the array is shared (source: pkg:src/plugin.ts:160-164).

```ts
// main.ts
import { createApp } from 'vue'
import { createM3UI, palettes } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

const app = createApp(App).use(createM3UI({
  customPalettes: [{ id: 'brand', label: 'Firma', seed: '#0B6E4F' }],
}))

console.assert(palettes.some((p) => p.id === 'brand'))
app.mount('#app')
```

## Pitfalls

- The array is mutable and shared: do not `push` or `splice` it from components; use `createM3UI({ customPalettes })` (inferred from source: pkg:src/composables/useColorPalette.ts:64).
- A custom palette's `label` and `seed` are required by the `Palette` interface, so a picker can always render a swatch (source: pkg:src/composables/useColorPalette.ts:7-15).
- On the server, custom palettes are registered by `createM3UI` on install, once per process, so with several `createApp` calls (one per request) the same `id` is simply replaced (inferred from source: pkg:src/plugin.ts:160-164).

## Demo

- Docs page: https://m3ui.dev/styles/palettes.md
- Source: docs@b784151:src/pages/PalettesPage.vue
