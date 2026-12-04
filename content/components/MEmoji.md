---
name: MEmoji
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.10"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MEmoji }
related: [MEmojiButton, MEmojiSelector, MIcon]
keywords: [emoji, icon, emoticon, unicode, symbol, inline emoji, emotikona, reakcja, znak]
sources:
  - "pkg:src/components/MEmoji.vue"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:1421"
  - "docs@a6d865f:src/pages/components/data-display/MEmoji.vue"
  - "pkg:src/index.ts:242"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MEmoji` displays a single emoji character inside a square inline-flex `<span>` sized in pixels (`size`, default `24`), optionally exposing `role="img"` and `aria-label` when `label` is provided (source: pkg:src/components/MEmoji.vue:2-24).

## Usage

### When to use

- Rendering a standalone emoji at a consistent square pixel size across cards, badges, or chat reactions (source: pkg:src/components/MEmoji.vue:9-24).
- Giving a meaningful emoji an accessible `role="img"` and `aria-label` via `label` (source: pkg:src/components/MEmoji.vue:11-23).

### When not to use

- Interactive button that picks or triggers an emoji: use `MEmojiButton` or `MEmojiSelector`.
- UI navigation or status icons from Material Symbols: use `MIcon`.

## Anatomy and variants

- **Root element**: a single `<span>` with `inline-flex items-center justify-center leading-none` and inline `fontSize`, `width`, and `height` all set to `${size}px` (source: pkg:src/components/MEmoji.vue:19-24).
- **No variants or slots**: renders only the `emoji` string prop (source: pkg:src/components/MEmoji.vue:5-15; pkg:dist/api.json).

## Behavior

- **Static display**: declares no events, slots, or exposed methods; DOM attributes such as `class` or `title` fall through to the root `<span>` (source: pkg:src/components/MEmoji.vue:5-24; pkg:dist/api.json).

## Styling

- **Pixel sizing**: `size` sets `font-size`, `width`, and `height` inline (`24px` by default), ensuring consistent alignment next to text or icons (source: pkg:src/components/MEmoji.vue:21).
- **Platform rendering**: relies on the operating system's native emoji font rather than custom image sprites (inferred from source: pkg:src/components/MEmoji.vue:19-24).

## Accessibility

- **Decorative vs informative**: when `label` is omitted, no `role` or `aria-label` is added; pass `label` whenever the emoji conveys meaning not already in surrounding text, which sets `role="img"` and `aria-label` (source: pkg:src/components/MEmoji.vue:22-23).
- **No `aria-hidden` by default**: if the emoji is purely decorative alongside visible text (e.g. `"📦 Zamówienie"`), add `aria-hidden="true"` via attribute fallthrough so screen readers do not announce it redundantly (inferred from source: pkg:src/components/MEmoji.vue:19-24).

## SSR / Nuxt

- **SSR safe**: pure template with no browser APIs or lifecycle hooks (source: pkg:src/components/MEmoji.vue:1-25; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MEmoji>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MEmoji } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MEmoji emoji="📦" />
</template>
```

### Typical: accessible status emoji with custom size

```vue
<script setup lang="ts">
import { MEmoji } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-2">
    <MEmoji emoji="✅" :size="20" label="Spakowano" />
    <span class="text-body-medium text-on-surface">Paczka gotowa do wydania</span>
  </div>
</template>
```

### Advanced: decorative list of priority markers using helper composables

```vue
<!-- nuxt -->
<script setup lang="ts">
import { flagEmoji } from '@m3ui-vue/m3ui-vue'

const shipments = [
  { id: 'SH-101', country: 'PL', label: 'Polska' },
  { id: 'SH-102', country: 'DE', label: 'Niemcy' },
  { id: 'SH-103', country: 'CZ', label: 'Czechy' },
]
</script>

<template>
  <ul class="space-y-1.5">
    <li v-for="s in shipments" :key="s.id" class="flex items-center gap-2 text-body-medium">
      <MEmoji :emoji="flagEmoji(s.country)" :size="20" aria-hidden="true" />
      <span>{{ s.id }} — {{ s.label }}</span>
    </li>
  </ul>
</template>
```

## Pitfalls

- **`emoji` prop is required**: passing no `emoji` fails type checking; if you need a default `"😀"` button, use `MEmojiButton` (source: pkg:src/components/MEmoji.vue:8; pkg:dist/api.json).
- **Size is inline and wins over classes**: `font-size`, `width` and `height` are written as inline style from `size`, so `text-xl`, `w-10` or `h-10` on the component have no effect; change `size` instead. The span has no `overflow-hidden`, so a wide ZWJ sequence or flag can spill outside the square (source: pkg:src/components/MEmoji.vue:19-24).
- **`flagEmoji` is not a composable**: the helper used in the Advanced example is a plain function exported from `@m3ui-vue/m3ui-vue` (phone-number module), not auto-imported by Nuxt; import it as shown (source: pkg:src/index.ts:242).
- **Large `size` clipping or OS glyph differences**: `width` and `height` equal `fontSize` with `leading-none`, and native emoji metrics vary slightly across Windows, macOS, Android, and Linux (inferred from source: pkg:src/components/MEmoji.vue:20-21).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MEmoji.vue and https://m3ui.dev/components/data-display/memoji
- Used by example apps: none listed in the docs examples.
