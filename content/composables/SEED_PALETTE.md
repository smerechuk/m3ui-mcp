---
name: SEED_PALETTE
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.2"
related: [useColorPalette, generateScheme, schemeToCss, createM3UI]
keywords: [seed palette, seed, palette id, dynamic color, active seed, setseed, data-palette seed, paleta seed, kolor źródłowy, identyfikator palety, dynamiczny kolor]
sources:
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useColorPalette.vue"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

The string `'seed'`: the palette id in use while a generated (dynamic colour) scheme is active, as set by `useColorPalette().setSeed()` or `createM3UI({ seed })` (source: pkg:src/composables/useColorPalette.ts:69-70).

## Usage

- Compare `useColorPalette().palette.value` with it to know "a seed scheme is active, not a named palette".
- The generated CSS is written under `[data-palette='seed']`, so `<html data-palette="seed">` is how the page shows it (source: pkg:src/composables/useColorPalette.ts:231-235; pkg:src/composables/useColorPalette.ts:144-148).
- Do not use `'seed'` as a `customPalettes` id: it is the generated scheme's own id (inferred from source: pkg:src/composables/useColorPalette.ts:231).

## Behavior

- `setSeed()` switches `palette` to `'seed'` and keeps the seed in `seed`; `set(id)` afterwards returns to a named palette (source: pkg:src/composables/useColorPalette.ts:281-288; pkg:src/__tests__/dynamicColor.test.ts:72-81).
- With `createM3UI({ seed, initialState })` and no `palette`, the resolved initial state reports `'seed'` as the palette id (source: pkg:src/plugin.ts:104-122).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { SEED_PALETTE, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette } = useColorPalette()
</script>

<template>
  <p>{{ palette === SEED_PALETTE ? 'Kolor wygenerowany z koloru źródłowego' : `Paleta: ${palette}` }}</p>
</template>
```

### Typical: "reset to a named palette" only while a seed is active

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MButton, SEED_PALETTE, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, set } = useColorPalette()
const usingSeed = computed(() => palette.value === SEED_PALETTE)
</script>

<template>
  <MButton v-if="usingSeed" variant="text" @click="set('purple')">Wróć do palety wbudowanej</MButton>
</template>
```

### Advanced: style a swatch for the generated scheme

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { SEED_PALETTE, palettes, useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, seed } = useColorPalette()

// For a named palette the swatch uses its `seed`; for the generated one, the last seed color.
const swatch = computed(() =>
  palette.value === SEED_PALETTE ? seed.value?.seed : palettes.find((p) => p.id === palette.value)?.seed)
</script>

<template>
  <span class="inline-block size-6 rounded-full" :style="{ backgroundColor: swatch }" />
</template>
```

## Pitfalls

- `'seed'` is not in `palettes` and not a `PaletteId`, so `palettes.find(p => p.id === 'seed')` is `undefined` (source: pkg:src/composables/useColorPalette.ts:17-64).
- Persisted state is the seed (`m3-seed`) plus the palette id `'seed'` (`m3-palette`); clearing only one of them leaves an inconsistent pair (inferred from source: pkg:src/composables/useColorPalette.ts:76-78; pkg:src/composables/useColorPalette.ts:233-235).

## Demo

- Source: docs@51b7fdc:src/pages/composables/useColorPalette.vue
