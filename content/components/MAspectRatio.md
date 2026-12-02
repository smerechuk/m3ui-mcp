---
name: MAspectRatio
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAspectRatio }
related: [MRelative, MAbsolute, MCenter, MBox, MVideoPlayer]
keywords: [aspect ratio, media, image, video, container, crop, proportion, proporcje, obraz, wideo, proporcja]
sources:
  - "pkg:src/components/MAspectRatio.vue"
  - "pkg:dist/api.json"
  - "docs@b784151:src/pages/components/layout/MAspectRatio.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MAspectRatio` locks a container's width-to-height proportions by setting CSS `aspect-ratio` via `ratio` (default `'16/9'`) on a `<div class="relative overflow-hidden">` wrapper (source: pkg:src/components/MAspectRatio.vue:2-26).

## Usage

### When to use

- Media previews (product photos, pallet damage snapshots, video streams, camera feeds) that must hold consistent card dimensions before or during image load (source: pkg:src/components/MAspectRatio.vue:3; docs@b784151:src/pages/components/layout/MAspectRatio.vue:20-39).
- Combining a fixed ratio box with `MAbsolute` corner badges or overlays without needing a separate `MRelative` wrapper (since `MAspectRatio` already sets `relative overflow-hidden`) (source: pkg:src/components/MAspectRatio.vue:23).

### When not to use

- Text-heavy cards whose height should grow with content: overflowing text will be clipped by `overflow-hidden`.
- Full-bleed responsive images inside `MCard` where `MCard`'s built-in `image` / `imageHeight` props suffice.

## Anatomy and variants

- Single `<div class="relative overflow-hidden">` with inline `aspectRatio: String(props.ratio)` and the default slot (source: pkg:src/components/MAspectRatio.vue:17-25).
- `ratio` accepts either a string such as `'16/9'`, `'4/3'`, `'1/1'` or a number such as `1` or `1.5`, converted with `String(props.ratio)` (source: pkg:src/components/MAspectRatio.vue:12-19).

## Behavior

- Passes `String(props.ratio)` directly to CSS `aspect-ratio`, defaulting to `'16/9'` (source: pkg:src/components/MAspectRatio.vue:12-19).
- Sets `relative` and `overflow-hidden`, so slotted content larger than the ratio box is clipped and `MAbsolute` children position relative to the ratio box (source: pkg:src/components/MAspectRatio.vue:23).
- Single-root component: `class`, `style`, and DOM listeners fall through to the `<div>` (inferred from source: pkg:src/components/MAspectRatio.vue:22-26).

## Styling

- `MAspectRatio` does not constrain or scale its child element: give slotted `<img>` or `<video>` elements `class="h-full w-full object-cover"` (or `object-contain`) so they fill the box without stretching or overflowing (source: docs@b784151:src/pages/components/layout/MAspectRatio.vue:25).
- Add corner rounding (`class="rounded-xl"`) directly on `MAspectRatio`; `overflow-hidden` clips slotted media to the corners (source: pkg:src/components/MAspectRatio.vue:23; docs@b784151:src/pages/components/layout/MAspectRatio.vue:32).

## Accessibility

- Plain `<div>` with no semantic role; keep `alt` text on slotted images or accessible labels on embedded media players (inferred from source: pkg:src/components/MAspectRatio.vue:22-26).

## SSR / Nuxt

- Pure inline `aspectRatio` style with no client-only globals; SSR-safe and prevents layout shift before images hydrate (source: pkg:src/components/MAspectRatio.vue:17-26).
- Auto-imported in Nuxt as `<MAspectRatio>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAspectRatio } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAspectRatio ratio="16/9" class="rounded-lg bg-surface-container">
    <img src="/pallet-photo.jpg" alt="Zdjęcie palety" class="h-full w-full object-cover" />
  </MAspectRatio>
</template>
```

### Typical: square product thumbnails with corner badge

```vue
<script setup lang="ts">
import { MAbsolute, MAspectRatio, MGrid, MText } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{
  items: { sku: string; image: string; damaged: boolean }[]
}>()
</script>

<template>
  <MGrid :cols="2" :md="4" gap="md">
    <MAspectRatio v-for="item in props.items" :key="item.sku" :ratio="1" class="rounded-xl bg-surface-container">
      <img :src="item.image" :alt="item.sku" class="h-full w-full object-cover" />
      <MAbsolute v-if="item.damaged" placement="top-right" :offset="8">
        <span class="rounded-full bg-error px-2 py-0.5 text-label-small text-on-error">Uszkodzone</span>
      </MAbsolute>
      <MAbsolute placement="bottom-left" :offset="8">
        <MText variant="label-small" class="rounded bg-scrim/70 px-1.5 py-0.5 text-white">
          {{ item.sku }}
        </MText>
      </MAbsolute>
    </MAspectRatio>
  </MGrid>
</template>
```

### Advanced: camera feed vs fallback placeholder

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  streamUrl: string | null
  stationLabel: string
}>()
</script>

<template>
  <MBox surface="container-low" padding="sm" rounded="xl" border>
    <MAspectRatio ratio="4/3" class="rounded-lg bg-surface-container-highest">
      <img
        v-if="props.streamUrl"
        :src="props.streamUrl"
        :alt="props.stationLabel"
        class="h-full w-full object-contain"
      />
      <MCenter v-else class="h-full flex-col gap-2">
        <MIcon name="videocam_off" :size="32" class="text-on-surface-variant" />
        <MText variant="body-small" color="on-surface-variant">Brak obrazu ze stanowiska</MText>
      </MCenter>
      <MAbsolute placement="top-left" :offset="8">
        <MBox surface="inverse" padding="xs" rounded="md" class="px-2 text-label-small">
          {{ props.stationLabel }}
        </MBox>
      </MAbsolute>
    </MAspectRatio>
  </MBox>
</template>
```

## Pitfalls

- Putting an `<img>` inside `MAspectRatio` without `class="h-full w-full object-cover"` (or `object-contain`) renders the image at its intrinsic size and clips or leaves blank gaps (source: pkg:src/components/MAspectRatio.vue:23; docs@b784151:src/pages/components/layout/MAspectRatio.vue:25).
- `MAspectRatio` sets `overflow-hidden`, so tooltips or badges extending outside its bounds will be clipped unless placed outside `MAspectRatio` (source: pkg:src/components/MAspectRatio.vue:23).
- `ratio` is passed unchanged to CSS `aspect-ratio`, so a value that is not valid CSS (`"16:9"` instead of `"16/9"`) is dropped by the browser and the box collapses to its content height. The ratio is also ignored when a class gives the box both a width and a height (source: pkg:src/components/MAspectRatio.vue:17-19; pkg:src/components/MAspectRatio.vue:23).
- Because of `overflow-hidden`, content taller than the ratio box cannot grow it (a plain `aspect-ratio` box would grow to fit its content); it is clipped (source: pkg:src/components/MAspectRatio.vue:23).
- Inside a flex container where width is unconstrained, give `MAspectRatio` an explicit width (such as `class="w-48"` or `class="w-full"`) so CSS `aspect-ratio` can compute height from width.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MAspectRatio.vue; site: https://m3ui.dev/components/layout/maspectratio.
- Used by example apps: `flick` (https://m3ui.dev/examples).
