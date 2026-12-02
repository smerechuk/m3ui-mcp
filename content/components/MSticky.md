---
name: MSticky
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSticky }
related: [MScrollable, MFixed, MRelative, MBox, MSection]
keywords: [sticky, header, scroll, pinned, top, section header, przyklejony, nagłówek, przewijanie, lista]
sources:
  - "pkg:src/components/MSticky.vue"
  - "pkg:src/components/MOverlay.vue"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/layout/MSticky.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSticky` wraps its default slot in a `<div>` with `position: sticky`, pinning content to `top` (default `0`) inside its scroll container at `zIndex` (default `40`) (source: pkg:src/components/MSticky.vue:2-34).

## Usage

### When to use

- Group or section headers inside a scrolling list (`MScrollable` or page scroll) that should remain visible while scrolling past their items (source: docs@b784151:src/pages/components/layout/MSticky.vue:21-51).
- Filter bars or summary strips that start in normal document flow and stick below a top app bar (`top` set to the bar height) once scrolled (source: pkg:src/components/MSticky.vue:11-27).

### When not to use

- Always-visible viewport chrome independent of a scroll section: use `MFixed`.
- Sticky table headers in `MDataTable`: `MDataTable` has its own `stickyHeader` prop.
- Full app top bars with scroll-collapse behavior: use `MTopAppBar` with `scrollBehavior`.

## Anatomy and variants

- Single `<div>` with inline `style` setting `position: 'sticky'`, `top`, and `zIndex`, rendering the default slot (source: pkg:src/components/MSticky.vue:23-33).

## Behavior

- `top` defaults to `0` and accepts a number (converted to `${v}px`) or any CSS length string such as `'4rem'` (source: pkg:src/components/MSticky.vue:12-25).
- `zIndex` defaults to `40`, placing sticky content below `MFixed` and `MOverlay` (`50`) by default (source: pkg:src/components/MSticky.vue:14-16; pkg:src/components/MOverlay.vue:35).
- Single-root component: `class`, `style`, and DOM listeners fall through to the `<div>` (inferred from source: pkg:src/components/MSticky.vue:30-34).

## Styling

- `MSticky` renders a transparent `<div>` with no background or border; apply surface and border tokens (for example via `class="bg-surface border-b border-outline-variant"` or a nested `MBox`) so scrolled items do not bleed through behind it (inferred from source: pkg:src/components/MSticky.vue:30-34).

## Accessibility

- Plain `<div>` with no semantic role; place heading tags (`<h2>`, `<h3>`) or landmarks inside the slot as needed (source: pkg:src/components/MSticky.vue:30-34).

## SSR / Nuxt

- Pure computed inline style with no browser API usage; renders identically on server and client (source: pkg:src/components/MSticky.vue:23-34).
- Auto-imported in Nuxt as `<MSticky>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBox, MScrollable, MSticky } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScrollable max-height="240px">
    <MSticky>
      <MBox surface="container-high" padding="sm" border>
        Sekcja A
      </MBox>
    </MSticky>
    <div class="space-y-2 p-4">
      <p v-for="i in 20" :key="i">Pozycja {{ i }}</p>
    </div>
  </MScrollable>
</template>
```

### Typical: offset below a top bar with custom z-index

```vue
<script setup lang="ts">
import { MBox, MSticky, MText } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{
  sections: { id: string; title: string; items: string[] }[]
}>()
</script>

<template>
  <div class="space-y-4">
    <section v-for="sec in props.sections" :key="sec.id">
      <MSticky top="4rem" :z-index="20">
        <MBox surface="container" padding="sm" border>
          <MText variant="title-small" weight="medium">{{ sec.title }}</MText>
        </MBox>
      </MSticky>
      <ul class="divide-y divide-outline-variant px-4">
        <li v-for="item in sec.items" :key="item" class="py-3 text-body-medium">
          {{ item }}
        </li>
      </ul>
    </section>
  </div>
</template>
```

### Advanced: wave picking zone headers inside scrollable queue

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  zones: { zone: string; count: number; bins: { code: string; sku: string; qty: number }[] }[]
}>()
</script>

<template>
  <MScrollable max-height="70vh" scrollbar="indicator" class="rounded-xl border border-outline-variant">
    <div v-for="group in props.zones" :key="group.zone">
      <MSticky :top="0" :z-index="10">
        <MBox surface="container-high" padding="sm" class="flex items-center justify-between border-b border-outline-variant">
          <MText variant="title-small" weight="medium">Alejka {{ group.zone }}</MText>
          <MText variant="label-medium" color="on-surface-variant">{{ group.count }} lokalizacji</MText>
        </MBox>
      </MSticky>
      <div class="divide-y divide-outline-variant">
        <div v-for="bin in group.bins" :key="bin.code" class="flex items-center justify-between px-4 py-3">
          <span class="font-mono text-body-medium">{{ bin.code }}</span>
          <span class="text-body-medium">{{ bin.sku }} × {{ bin.qty }}</span>
        </div>
      </div>
    </div>
  </MScrollable>
</template>
```

## Pitfalls

- If any ancestor between `MSticky` and the scrolling viewport sets `overflow: hidden`, `overflow: clip`, or `overflow-x: auto`, CSS `position: sticky` stops sticking (standard CSS constraint; applies whenever wrapping `MSticky` in an `overflow-hidden` card).
- Inside `MScrollable` or nested scroll boxes, `zIndex` defaults to `40`, which can paint above page-level overlays at lower z-index values; lower `:z-index="10"` for local scroll panels (source: pkg:src/components/MSticky.vue:16; docs@b784151:src/pages/components/layout/MSticky.vue:38).
- Without a solid surface background, scrolled rows remain visible behind the sticky element (inferred from source: pkg:src/components/MSticky.vue:30-34).
- `position`, `top` and `z-index` are inline styles, so `class="top-4"`, `z-10` or `static` on `<MSticky>` loses to them: use the `top` (a number is px, a string is any CSS length) and `zIndex` props. Sticky also fails when an ancestor between the element and its scroller has `overflow: hidden/auto/clip` without being the scroller itself, or when the parent is only as tall as the sticky element (source: pkg:src/components/MSticky.vue:19-34).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MSticky.vue; site: https://m3ui.dev/components/layout/msticky.
- Example apps: none in `m3ui-vue-docs`.
