---
name: MScheme
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Dynamic color"
  url: "https://m3.material.io/styles/color/dynamic-color/overview"
  expressive: false
since: "1.1.3"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MScheme }
related: [useTheme, useColorPalette, generateScheme, seedFromImage, schemeRoles, MCard]
keywords: [scheme, dynamic color, content color, seed color, palette preview, theme scope]
sources:
  - "pkg:src/components/MScheme.vue:1-162"
  - "pkg:src/composables/dynamicColor.ts:1-170"
  - "pkg:src/composables/useColorPalette.ts:7-75"
  - "pkg:src/__tests__/MScheme.test.ts:36-107"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:602"
  - "docs@a6729cf:src/pages/components/utility/MScheme.vue"
  - "https://m3.material.io/styles/color/dynamic-color/overview"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MScheme` scopes a Material 3 color scheme to a subtree of the page—generated from a hex `seed`, extracted from the dominant color of an `image` URL, or applied from a built-in/custom `palette`—so every M3 token utility and nested component inside it adopts that scheme in light or dark mode without altering the rest of the app (source: pkg:src/components/MScheme.vue:29-38; pkg:src/components/MScheme.vue:142-152).

## Usage

### When to use

- Material You content-based theming where a card, hero section, or detail page adapts to an album cover, product photo, or item color (`image` or `seed`) (source: pkg:src/components/MScheme.vue:29-31; https://m3.material.io/styles/color/dynamic-color/overview).
- Theme picker previews rendering swatches or mini UI cards for every built-in or custom palette (`palette`) in standard contrast (source: pkg:src/components/MScheme.vue:31; pkg:src/components/MScheme.vue:53-56).
- Preserving a section's scoped scheme across an `MContainerTransform` transition (its cloned ghost copies `--*` custom properties from the origin) (source: lib@ed784d6:CHANGELOG.md:577).

### When not to use

- Changing the global app palette or seed color: use `useColorPalette()` instead.
- Recoloring a single `MButton`: use `MButton.color` or `MButton.contentColor`.

## Anatomy and variants

- Root element: polymorphic via `as` (default `"div"`), carrying class `m3-scheme`, optional `dark` class when a CSS `data-palette` is active in dark mode, `data-palette` attribute (when CSS-backed palette applies), and inline `--color-*` custom properties (when generated from `seed`, `image`, or seed-only `palette`) (source: pkg:src/components/MScheme.vue:62-64; pkg:src/components/MScheme.vue:133-152).
- Source precedence: `seed` wins over `image`, and both `seed` and `image` win over `palette` (source: pkg:src/components/MScheme.vue:49-56; pkg:src/components/MScheme.vue:84-86).
- `variant` (`SchemeVariant`, default `"tonal-spot"`): accepts `"tonal-spot"`, `"expressive"`, `"vibrant"`, `"fidelity"`, `"content"`, `"neutral"`, `"monochrome"`, `"rainbow"`, or `"fruit-salad"`; `"content"` and `"fidelity"` keep the seed hue closest to the original color (source: pkg:src/components/MScheme.vue:57-58; pkg:src/composables/dynamicColor.ts:6-16).
- `contrast` (default `0`): passed to `generateScheme` (`0` standard, `0.5` medium, `1` high, `-1` reduced) (source: pkg:src/components/MScheme.vue:59-60; pkg:src/composables/dynamicColor.ts:17-22).

## Behavior

- Light/dark synchronization: shares a single `MutationObserver` across all mounted `MScheme` instances watching `<html class="dark">`, switching between light and dark scheme tokens automatically (source: pkg:src/components/MScheme.vue:5-21; pkg:src/components/MScheme.vue:130-139; pkg:src/__tests__/MScheme.test.ts:44-53).
- Image color extraction: `image` triggers `seedFromImage()` (with `crossOrigin = "anonymous"`), caches promises by URL, emits `@seed` once resolved, and falls back silently to the app's outer theme if loading or CORS reading fails (source: pkg:src/components/MScheme.vue:88-109; pkg:src/composables/dynamicColor.ts:139-170).
- Palette resolution: palettes with `[data-palette="<id>"]` CSS rules (from `palettes.css`) set `data-palette` directly; `"purple"` (which targets the document root selector) and custom palettes without CSS rules fall back to generating a scheme from `palette.seed` via `generateScheme()`, cached by `${seed}|${variant}|${contrast}` (source: pkg:src/components/MScheme.vue:72-84; pkg:src/components/MScheme.vue:111-128; pkg:src/__tests__/MScheme.test.ts:70-106).
- Default slot scope: receives `{ seed, ready }` where `seed` is the active seed color (if any) and `ready` is `true` once inline variables or `data-palette` are active (source: pkg:src/components/MScheme.vue:35-36; pkg:src/components/MScheme.vue:150; pkg:src/__tests__/MScheme.test.ts:55-68).

## Styling

- `.m3-scheme` sets `color: var(--color-on-surface)` inside `@layer base` so plain text adopts the scoped scheme while explicit `text-*` utilities on `<MScheme>` still override it; it sets **no background** by default (add `bg-surface` or `bg-surface-container` when needed) (source: pkg:src/components/MScheme.vue:33; pkg:src/components/MScheme.vue:154-161).
- Generated schemes overwrite all 48 M3 roles in `schemeRoles` and, since 1.11.0, the `success*` and `warning*` roles too, harmonized with the subtree's seed (source: pkg:src/composables/dynamicColor.ts:30-50; pkg:src/composables/dynamicColor.ts:82-92; pkg:src/components/MScheme.vue:137).

## Accessibility

- Renders semantic elements via `as` (e.g. `"section"`, `"article"`, `"div"`); generated schemes respect the requested `contrast` level (`0.5` or `1` for higher contrast) when driven by `seed`, `image`, or seed-backed palettes (source: pkg:src/components/MScheme.vue:60-63; pkg:src/components/MScheme.vue:113-125).
- For CSS-backed built-in `palette`s (except `"purple"`), `MScheme` applies `[data-palette]` in standard contrast only (source: pkg:src/components/MScheme.vue:53-55; pkg:src/components/MScheme.vue:72-84).

## SSR / Nuxt

- `ssr: caveats`: `seedFromImage()` and `generateScheme()` run asynchronously on the client (`typeof window === 'undefined'` guards prevent server extraction), so `ready` starts `false` and inline `--color-*` variables are not present in initial SSR HTML (source: pkg:src/components/MScheme.vue:88-128).
- Because `hasPaletteCss()` is skipped when `typeof document === 'undefined'`, `palette="purple"` emits `data-palette="purple"` on SSR before switching to generated inline `--color-*` variables after mount (inferred from source: pkg:src/components/MScheme.vue:79-84; pkg:src/__tests__/MScheme.test.ts:88-94).
- Auto-imported in Nuxt as `<MScheme>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScheme, MButton, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScheme seed="#006b5f">
    <MCard class="p-4">
      <p class="mb-3 text-body-medium">Scoped teal scheme</p>
      <MButton>Action</MButton>
    </MCard>
  </MScheme>
</template>
```

### Typical: palette preview grid

```vue
<script setup lang="ts">
import { MScheme, MButton, palettes } from '@m3ui-vue/m3ui-vue'

const previewPalettes = palettes.slice(0, 6)
</script>

<template>
  <div class="grid grid-cols-3 gap-3">
    <MScheme
      v-for="p in previewPalettes"
      :key="p.id"
      :palette="p.id"
      as="section"
      class="rounded-lg bg-surface-container p-4"
    >
      <p class="mb-2 text-title-small">{{ p.label }}</p>
      <MButton size="sm" variant="tonal">Select</MButton>
    </MScheme>
  </div>
</template>
```

### Advanced: carrier/brand card from image or seed with readiness indicator

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScheme, MCard, MChip, MButton } from '@m3ui-vue/m3ui-vue'

const extractedSeed = ref<string>()
</script>

<template>
  <MScheme
    image="/carrier-banner.png"
    variant="content"
    :contrast="0.5"
    @seed="(color) => (extractedSeed = color)"
  >
    <template #default="{ seed, ready }">
      <MCard class="space-y-3 bg-surface-container-low p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-title-medium">Strefa pakowania VIP</h3>
          <MChip v-if="ready && seed">{{ seed }}</MChip>
        </div>
        <p class="text-body-medium text-on-surface-variant">
          Wykryty kolor przewodni: {{ extractedSeed ?? 'ładowanie...' }}
        </p>
        <MButton icon="local_shipping">Generuj list przewozowy</MButton>
      </MCard>
    </template>
  </MScheme>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MScheme seed="#b82000" variant="vibrant" class="rounded-xl bg-surface-container p-4">
    <MButton icon="priority_high">Pilne wydanie</MButton>
  </MScheme>
</template>
```

## Pitfalls

- `MScheme` sets `color: var(--color-on-surface)` but **no background**; if you render plain content inside `<MScheme seed="...">` without `bg-surface` / `bg-surface-container` or an `MCard`, text adopts the scoped `on-surface` color over the outer page's background, which can break contrast if the outer and inner themes diverge (source: pkg:src/components/MScheme.vue:33; pkg:src/components/MScheme.vue:158-160).
- Cross-origin `image` URLs require CORS headers (`Access-Control-Allow-Origin`), otherwise `seedFromImage()` fails canvas readback and `MScheme` silently keeps the app's outer theme (source: pkg:src/components/MScheme.vue:48-49; pkg:src/components/MScheme.vue:104-106).
- Hydration: for `palette="purple"` or a custom palette without CSS the server renders `data-palette="<id>"` (the watcher returns early without `document`), while the client's first render already resolved the palette seed and omits the attribute. Vue reports an attribute mismatch in development; render those cases inside `<ClientOnly>`, or give a `seed` instead, which renders no scheme attributes on either side (inferred from source: pkg:src/components/MScheme.vue:72-84; pkg:src/components/MScheme.vue:145-148).
- Every `MScheme` with a different `seed|variant|contrast` generates a scheme (cached per key for the page's lifetime); do not feed it a continuously changing seed (a colour slider) without debouncing, or the cache grows and each value waits for an async build (source: pkg:src/components/MScheme.vue:111-128).
- `variant` and `contrast` only take effect when generating a scheme (`seed`, `image`, `"purple"`, or custom CSS-less `palette`); they are ignored when `palette` resolves via CSS `data-palette` (source: pkg:src/components/MScheme.vue:53-55; pkg:src/components/MScheme.vue:84; pkg:src/components/MScheme.vue:133-139).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MScheme.vue; site: https://m3ui.dev/components/utility/mscheme.
- Used by example apps: `recipes` (https://m3ui.dev/examples).
