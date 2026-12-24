---
name: generateScheme
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.2"
related: [schemeToCss, schemeRoles, seedFromImage, seedFromPixels, useColorPalette, MScheme, createM3UI]
keywords: [generate scheme, dynamic color, seed color, hct, material color utilities, tonal spot, color variant, contrast, brand color, color scheme]
sources:
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/components/MScheme.vue"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "pkg:src/__tests__/MScheme.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/PalettesPage.vue"
  - "https://m3ui.dev/styles/palettes.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "test-read" }
---

## Summary

Asynchronously builds the full M3 colour scheme, light and dark, from one `#rrggbb` seed colour with Google's `material-color-utilities` (HCT); the result is a plain `{ light, dark }` map from role name (`primary`, `surface-container`...) to hex (source: pkg:src/composables/dynamicColor.ts:24-34; pkg:src/composables/dynamicColor.ts:60-103).

## Usage

- Use it when you need the colours as data (preview, export, a canvas, a server job). To apply a scheme to the page use `useColorPalette().setSeed()`; to scope one to a subtree use `MScheme`.
- Pair it with `schemeToCss` to get CSS that behaves like a built-in palette (source: pkg:src/composables/dynamicColor.ts:111-164).
- Options `{ variant, contrast }`: `variant` is one of `tonal-spot` (default, "Android's default: calm, seed-led"), `expressive`, `vibrant`, `fidelity`, `content`, `neutral`, `monochrome`, `rainbow`, `fruit-salad`; `contrast` is a number: 0 standard, 0.5 medium, 1 high, -1 reduced (source: pkg:src/composables/dynamicColor.ts:6-22).
- `content` and `fidelity` keep the seed's own colour most visible; they suit schemes built from a logo or photo (source: pkg:src/components/MScheme.vue:64).

## Lifecycle and SSR

- `@material/material-color-utilities` is imported dynamically on the first call, so it is a separate chunk and apps that never generate a scheme do not load it. It is bundled into the library (source: pkg:src/composables/dynamicColor.ts:1-4; pkg:src/composables/dynamicColor.ts:62).
- It touches no DOM, so it can run on the server (inferred from source: pkg:src/composables/dynamicColor.ts:61-103).

## Behavior

- The returned objects have the keys of `schemeRoles`, in that order, followed by the eight `success*` and `warning*` roles, for both light and dark (source: pkg:src/__tests__/dynamicColor.test.ts:7-15).
- The seed `#6750A4` with the default variant gives light `primary` `#65558f` and `primary-container` `#e9ddff` (the official tonal-spot values) (source: pkg:src/__tests__/dynamicColor.test.ts:13-15).
- Roles with `fixed` in the name are identical in light and dark (source: pkg:src/__tests__/dynamicColor.test.ts:17-20).
- An unknown `variant` string falls back to `tonal-spot` (inferred from source: pkg:src/composables/dynamicColor.ts:74).
- A role the utilities do not provide is skipped, not set to a placeholder (source: pkg:src/composables/dynamicColor.ts:81-82).
- Since 1.11.0 the scheme also has `success`, `on-success`, `success-container`, `on-success-container` and the same four for `warning`: the library's green and amber as M3 custom colors, harmonized toward the seed's hue as Android does (source: pkg:src/composables/dynamicColor.ts:89-106; lib@cdd6293:CHANGELOG.md:683).

## Examples

### Minimal

```ts
import { generateScheme } from '@m3ui-vue/m3ui-vue'

const scheme = await generateScheme('#0B6E4F')
console.log(scheme.light.primary, scheme.dark.primary)
```

### Typical: preview swatches for a seed and a variant

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { generateScheme, type GeneratedScheme } from '@m3ui-vue/m3ui-vue'

const seed = ref('#0B6E4F')
const scheme = ref<GeneratedScheme | null>(null)

watchEffect(async (onCleanup) => {
  let stale = false
  onCleanup(() => { stale = true })
  const next = await generateScheme(seed.value, { variant: 'tonal-spot' })
  if (!stale) scheme.value = next
})
</script>

<template>
  <div v-if="scheme" class="flex gap-2">
    <span
      v-for="role in ['primary', 'secondary', 'tertiary', 'surface-container']"
      :key="role"
      class="size-10 rounded-full"
      :style="{ backgroundColor: scheme.light[role] }"
      :title="role"
    />
  </div>
</template>
```

### Advanced: check contrast of generated roles for the high-contrast level

```ts
import { generateScheme, type GeneratedScheme } from '@m3ui-vue/m3ui-vue'

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
function ratio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

export async function contrastReport(seed: string) {
  const standard: GeneratedScheme = await generateScheme(seed)
  const high: GeneratedScheme = await generateScheme(seed, { contrast: 1 })
  return {
    standard: ratio(standard.light.primary!, standard.light['on-primary']!),
    high: ratio(high.light.primary!, high.light['on-primary']!),
  }
}
```

### Scenario: company brand scheme as CSS, generated on the server

Generate the CSS once when the company brand colour changes, store it, and serve it as a `<style>`. `schemeToCss` output is what the library itself injects for a seed palette (source: pkg:src/composables/useColorPalette.ts:196-201).

```ts
import { generateScheme, schemeToCss } from '@m3ui-vue/m3ui-vue'

export async function brandCss(seed: string) {
  const scheme = await generateScheme(seed, { variant: 'tonal-spot' })
  return schemeToCss(scheme, 'brand')
}
```

## Pitfalls

- The seed must be `#rrggbb`; it is read with `argbFromHex` (source: pkg:src/composables/dynamicColor.ts:75).
- Do not call it on every render or keystroke: it is async and allocates a full scheme. `useColorPalette` guards against stale results with a generation counter; a custom caller should ignore results that are no longer current (source: pkg:src/composables/useColorPalette.ts:193-201).
- Generated schemes cover the 48 roles in `schemeRoles` plus the eight `success*` / `warning*` roles; other app-specific roles (an `info` colour, a brand accent) are not generated (source: pkg:src/composables/dynamicColor.ts:36-56; pkg:src/composables/dynamicColor.ts:89-101).

## Demo

- Docs: https://m3ui.dev/styles/palettes.md
- Source: docs@e5c48b9:src/pages/PalettesPage.vue
