---
name: MRelative
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.9"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRelative }
related: [MAbsolute, MBox, MAspectRatio, MSticky, MFixed]
keywords: [relative, position, container, parent, wrapper, anchor, positioning context, pozycjonowanie, relatywne, kontener, rodzic, otoczka]
sources:
  - "pkg:src/components/MRelative.vue"
  - "pkg:src/components/MAspectRatio.vue"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/layout/MRelative.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MRelative` is a minimal wrapper that renders `<div class="relative">` around its default slot so `MAbsolute` children position relative to it (source: pkg:src/components/MRelative.vue:2-13).

## Usage

### When to use

- Establishing a positioning parent for one or more `MAbsolute` children without writing `class="relative"` manually (source: pkg:src/components/MRelative.vue:3-4).
- Wrapping an `MBox`, card body, or media block that needs corner overlays or full-bleed `inset` layers.

### When not to use

- Media containers that already need an aspect ratio: `MAspectRatio` already sets `class="relative overflow-hidden"` on its root (source: pkg:src/components/MAspectRatio.vue:23).
- Pure inline positioning on an existing single-root component: adding `class="relative"` directly avoids an extra wrapper `<div>`.

## Anatomy and variants

- Single `<div class="relative">` containing the default slot; it defines no props, events, or named slots (source: pkg:src/components/MRelative.vue:9-13; pkg:dist/api.json).

## Behavior

- Acts purely as a CSS positioning block (`position: relative`); it sets no `z-index`, `overflow`, width, or height of its own (source: pkg:src/components/MRelative.vue:10).
- Single-root component: `class`, `style`, `id`, `aria-*`, and DOM listeners fall through to the `<div>` (inferred from source: pkg:src/components/MRelative.vue:9-13).

## Styling

- Because `MRelative` does not add `overflow-hidden` or a `z-index`, badges or floating controls placed near its edges can extend outside its bounds without clipping unless you add `overflow-hidden` or `rounded-*` classes (inferred from source: pkg:src/components/MRelative.vue:10).

## Accessibility

- Plain `<div>` with no semantic role or ARIA attributes (source: pkg:src/components/MRelative.vue:10).

## SSR / Nuxt

- Pure static template with no client-only dependencies; safe in SSR (source: pkg:src/components/MRelative.vue:9-13).
- Auto-imported in Nuxt as `<MRelative>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAbsolute, MBox, MRelative } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MRelative>
    <MBox surface="container" padding="md" rounded="md">Regał B-02</MBox>
    <MAbsolute placement="top-right" :offset="6">
      <span class="rounded bg-error px-1.5 py-0.5 text-label-small text-on-error">Brak</span>
    </MAbsolute>
  </MRelative>
</template>
```

### Typical: card with corner status tag and bottom scrim

```vue
<script setup lang="ts">
import { MAbsolute, MBox, MRelative, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MRelative class="w-64 overflow-hidden rounded-xl border border-outline-variant">
    <MBox surface="container-low" padding="lg" class="h-36">
      <MText variant="title-small">Strefa przyjęć</MText>
    </MBox>
    <MAbsolute placement="top-right" :offset="8">
      <span class="rounded-full bg-primary-container px-2 py-0.5 text-label-small text-on-primary-container">
        Aktywna
      </span>
    </MAbsolute>
    <MAbsolute placement="bottom-left" :offset="12">
      <MText variant="body-small" color="on-surface-variant">12 palet</MText>
    </MAbsolute>
  </MRelative>
</template>
```

### Advanced: Packio workstation tile with quick action

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  stationName: string
  activeOrder: string
}>()
const emit = defineEmits<{ inspect: [] }>()
</script>

<template>
  <MRelative class="w-full max-w-sm">
    <MBox surface="container" padding="lg" rounded="lg" border>
      <MText variant="title-medium">{{ props.stationName }}</MText>
      <MText variant="body-medium" color="on-surface-variant" class="mt-1">
        Zamówienie: {{ props.activeOrder }}
      </MText>
    </MBox>
    <MAbsolute placement="top-right" :offset="8">
      <MIconButton icon="open_in_new" label="Podgląd stanowiska" @click="emit('inspect')" />
    </MAbsolute>
  </MRelative>
</template>
```

## Pitfalls

- `MRelative` does not clip overflowing `MAbsolute` children; if an `inset` overlay or rounded child should follow the parent's corners, pass `overflow-hidden` and matching `rounded-*` classes on `MRelative` (inferred from source: pkg:src/components/MRelative.vue:10).
- Unlike `MBox`, `MRelative` adds no padding, background, or border; wrap an `MBox` or style `MRelative` directly via `class` (source: pkg:src/components/MRelative.vue:10).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MRelative.vue; site: https://m3ui.dev/components/layout/mrelative.
- Example apps: none in `m3ui-vue-docs`.
