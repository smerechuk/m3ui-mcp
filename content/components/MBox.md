---
name: MBox
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBox }
related: [MCard, MSection, MCenter, MRelative, MShape]
keywords: [box, surface, container, padding, radius, elevation, shadow, border, polymorphic, pudełko, powierzchnia, obramowanie, cień, zaokrąglenie]
sources:
  - "pkg:src/components/MBox.vue"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/layout/MBox.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MBox` is a polymorphic surface building block (`tag`, default `div`) that maps M3 `surface` color pairs, `padding` steps (`none` to `xl`), `rounded` tokens (`none` to `full`), `elevation` shadows (`0` to `5`), and optional `border` onto utility classes (source: pkg:src/components/MBox.vue:2-80).

## Usage

### When to use

- Ad-hoc panels, banners, inline status pills, or summary strips that need M3 surface/on-surface color pairing without `MCard` header/media structure (source: pkg:src/components/MBox.vue:3-4; pkg:src/components/MBox.vue:28-38).
- Semantic block wrappers (`tag="section"`, `tag="aside"`, `tag="article"`) with consistent M3 spacing, border, and elevation (source: pkg:src/components/MBox.vue:23; pkg:src/components/MBox.vue:77).

### When not to use

- Content cards with title, subtitle, media, clickable state, or action rows: use `MCard`.
- Titled page sections with subtitle and divider: use `MSection`.
- Arbitrary M3 expressive shapes (polygons, pills, scallops): use `MShape`.

## Anatomy and variants

- Dynamic root `<component :is="tag">` (default `'div'`) wrapping the default slot (source: pkg:src/components/MBox.vue:25; pkg:src/components/MBox.vue:77-79).
- `surface` (optional, unset by default): pairs background and foreground text classes — `default` (`bg-surface text-on-surface`), `container`, `container-low`, `container-high`, `container-highest` (`text-on-surface`), `primary-container`, `secondary-container`, `tertiary-container`, and `inverse` (`bg-inverse-surface text-inverse-on-surface`) (source: pkg:src/components/MBox.vue:28-38).
- `padding`: `none` (default, `''`), `xs` (`p-1`), `sm` (`p-2`), `md` (`p-4`), `lg` (`p-6`), `xl` (`p-8`) (source: pkg:src/components/MBox.vue:40-47).
- `rounded`: `none` (default, `''`), `sm` (`rounded-sm`), `md` (`rounded-md`), `lg` (`rounded-lg`), `xl` (`rounded-xl`), `full` (`rounded-full`) (source: pkg:src/components/MBox.vue:49-56).
- `elevation`: `0` (default, `''`) through `5` (`shadow-elevation-1` to `shadow-elevation-5`) (source: pkg:src/components/MBox.vue:58-65; lib@9a05736:CHANGELOG.md:552).
- `border`: boolean (default `false`); when `true`, adds `border border-outline-variant` (source: pkg:src/components/MBox.vue:21-25; pkg:src/components/MBox.vue:72).

## Behavior

- Computes an array of Tailwind utility classes from the five visual props and binds it to `:class` on the rendered element (source: pkg:src/components/MBox.vue:67-73).
- When `surface` is omitted, no `bg-*` or `text-*` class is emitted, leaving background and text color inherited or controlled by consumer `class` (source: pkg:src/components/MBox.vue:68).
- Single-root component: `class`, `style`, `id`, `aria-*`, and DOM listeners fall through to the `<component :is="tag">` root (inferred from source: pkg:src/components/MBox.vue:77-79).

## Styling

- Every prop emits a single-level utility class (`bg-*`, `text-*`, `p-*`, `rounded-*`, `shadow-elevation-*`, `border-outline-variant`) derived from the library theme tokens, so switching palette or dark mode updates colors automatically (source: pkg:src/components/MBox.vue:28-73).
- Avoid mixing conflicting utility classes (such as `p-*` or `bg-*`) with the corresponding prop in `class`, because Tailwind cascade order depends on stylesheet order rather than attribute order.

## Accessibility

- Defaults to a neutral `<div>`; pass `tag="section"`, `tag="aside"`, `tag="header"`, or `role` / `aria-label` when the box represents a semantic landmark (source: pkg:src/components/MBox.vue:23-25; pkg:src/components/MBox.vue:77).

## SSR / Nuxt

- Pure computed classes with no DOM or browser globals; SSR-safe (source: pkg:src/components/MBox.vue:67-79).
- Auto-imported in Nuxt as `<MBox>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBox surface="container" padding="md" rounded="lg">
    Informacja o lokalizacji
  </MBox>
</template>
```

### Typical: surface hierarchy, elevation, and semantic tag

```vue
<script setup lang="ts">
import { MBox, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBox tag="section" surface="container-low" padding="lg" rounded="xl" border>
    <MText variant="title-medium">Podsumowanie zmiany</MText>
    <MBox surface="primary-container" padding="md" rounded="md" :elevation="1" class="mt-3">
      <MText variant="body-medium">142 paczki gotowe do załadunku</MText>
    </MBox>
  </MBox>
</template>
```

### Advanced: Packio packing station surface tiers

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  station: string
  basketCode: string
  warningCount: number
}>()
</script>

<template>
  <MBox tag="article" surface="container" padding="lg" rounded="xl" border class="space-y-4">
    <div class="flex items-center justify-between gap-3">
      <MText variant="title-large">{{ props.station }}</MText>
      <MBox surface="inverse" padding="xs" rounded="full" class="px-3">
        <span class="font-mono text-label-medium">{{ props.basketCode }}</span>
      </MBox>
    </div>

    <MBox surface="default" padding="md" rounded="lg" :elevation="1">
      <MText variant="body-medium">Aktywne stanowisko pakowania</MText>
    </MBox>

    <MBox v-if="props.warningCount > 0" surface="tertiary-container" padding="sm" rounded="md" border>
      <MText variant="label-medium">Rozbieżności do weryfikacji: {{ props.warningCount }}</MText>
    </MBox>
  </MBox>
</template>
```

## Pitfalls

- `rounded` on `MBox` does not support `xs`, `lg-increased`, `xl-increased`, or `xxl` (unlike M3's full radius scale in `theme.css`); it only accepts `none`, `sm`, `md`, `lg`, `xl`, and `full` (source: pkg:src/components/MBox.vue:17; pkg:src/components/MBox.vue:49-56).
- `padding` defaults to `'none'` and `rounded` defaults to `'none'`, so `<MBox surface="container">` without `padding` or `rounded` renders unpadded sharp edges (source: pkg:src/components/MBox.vue:25).
- `MBox` has no `overflow-hidden`; if children clip against `rounded` corners, add `class="overflow-hidden"`.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MBox.vue; site: https://m3ui.dev/components/layout/mbox.
- Example apps: none in `m3ui-vue-docs`.
