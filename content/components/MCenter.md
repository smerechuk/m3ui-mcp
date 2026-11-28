---
name: MCenter
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCenter }
related: [MFlex, MBox, MOverlay, MSpinner, MEmptyState]
keywords: [center, align, flexbox, inline-flex, vertical center, horizontal center, wyśrodkowanie, środek, układ]
sources:
  - "pkg:src/components/MCenter.vue"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/layout/MCenter.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MCenter` centers its default slot both horizontally and vertically inside a `<div>` using `flex items-center justify-center` (or `inline-flex` when `inline` is `true`) (source: pkg:src/components/MCenter.vue:2-27).

## Usage

### When to use

- Centering a single loading `MSpinner`, `MEmptyState`, or icon inside a bounded container or full-screen `MOverlay` (source: docs@51b7fdc:src/pages/components/layout/MCenter.vue:20-34).
- Centering an inline badge, icon, or status dot inside a button-sized or fixed-width chip using `inline` (source: pkg:src/components/MCenter.vue:12-19).

### When not to use

- Multi-item toolbars, vertical stacks, or spaced rows needing gap or wrap control: use `MFlex` or `MStack`.
- Centering a page column horizontally at a max width: use `MContainer`.

## Anatomy and variants

- Single `<div>` with `items-center justify-center` and either `flex` (default) or `inline-flex` when `inline` is `true` (source: pkg:src/components/MCenter.vue:17-26).

## Behavior

- Renders a flex container with `align-items: center` and `justify-content: center` (`flex-direction: row` by default); multiple children sit side-by-side unless `flex-col` is passed via `class` (inferred from source: pkg:src/components/MCenter.vue:17-26).
- Single-root component: `class`, `style`, and DOM attributes fall through to the `<div>` (inferred from source: pkg:src/components/MCenter.vue:23-27).

## Styling

- `MCenter` adds no width or height of its own: pass `class="h-40"`, `class="h-full"`, or `class="min-h-64"` when vertical centering needs explicit height (source: docs@51b7fdc:src/pages/components/layout/MCenter.vue:24).
- When centering stacked elements vertically (for example an icon above a label), add `class="flex-col gap-2"`.

## Accessibility

- Plain `<div>` with no ARIA role or landmark (source: pkg:src/components/MCenter.vue:23-27).

## SSR / Nuxt

- Pure computed classes with no browser dependencies; SSR-safe (source: pkg:src/components/MCenter.vue:17-27).
- Auto-imported in Nuxt as `<MCenter>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCenter, MSpinner } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCenter class="h-40">
    <MSpinner />
  </MCenter>
</template>
```

### Typical: inline icon circle and vertical empty state

```vue
<script setup lang="ts">
import { MCenter, MIcon, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-4">
    <MCenter inline class="size-10 rounded-full bg-primary-container text-on-primary-container">
      <MIcon name="inventory_2" :size="20" />
    </MCenter>
    <MText variant="body-medium">Strefa buforowa</MText>
  </div>

  <MCenter class="mt-4 h-48 flex-col gap-2 rounded-xl border border-outline-variant">
    <MIcon name="inbox" :size="36" class="text-on-surface-variant" />
    <MText variant="body-medium" color="on-surface-variant">Brak pozycji na liście</MText>
  </MCenter>
</template>
```

### Advanced: Packio scanner idle screen

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  loading: boolean
  orderNumber: string | null
}>()
</script>

<template>
  <MBox surface="container-low" rounded="xl" border class="h-72">
    <MCenter v-if="props.loading" class="h-full flex-col gap-3">
      <MSpinner :size="36" />
      <MText variant="body-medium" color="on-surface-variant">Wczytywanie zlecenia…</MText>
    </MCenter>
    <MCenter v-else-if="!props.orderNumber" class="h-full flex-col gap-2 px-6 text-center">
      <MIcon name="qr_code_scanner" :size="48" class="text-primary" />
      <MText variant="title-medium">Zeskanuj kod koszyka</MText>
      <MText variant="body-small" color="on-surface-variant">
        Użyj czytnika lub wpisz numer ręcznie
      </MText>
    </MCenter>
    <div v-else class="p-6">
      <MText variant="title-large">Zlecenie {{ props.orderNumber }}</MText>
    </div>
  </MBox>
</template>
```

## Pitfalls

- Placing `<MCenter>` inside an unsized container without a height class (`h-full`, `h-48`, `min-h-screen`) collapses it to the child's intrinsic height, so vertical centering is invisible (inferred from source: pkg:src/components/MCenter.vue:17-26).
- With multiple direct children, `MCenter` arranges them horizontally (`flex-row`) because it only adds `flex items-center justify-center` without `flex-col`; pass `class="flex-col"` or wrap children in a single container when stacking vertically (inferred from source: pkg:src/components/MCenter.vue:17-20).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MCenter.vue; site: https://m3ui.dev/components/layout/mcenter.
- Example apps: none in `m3ui-vue-docs`.
