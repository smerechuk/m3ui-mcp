---
name: MSpacer
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpacer }
related: [MFlex, MStack, MToolbar, MCenter]
keywords: [spacer, flex, grow, gap, alignment, push, odstęp, rozpychacz, układ, pasek narzędzi]
sources:
  - "pkg:src/components/MSpacer.vue"
  - "pkg:dist/api.json"
  - "docs@51b7fdc:src/pages/components/layout/MSpacer.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MSpacer` renders an empty `<div class="flex-1" />` to absorb remaining space inside a flex container (`MFlex`, `MStack`, or any `flex` parent) and push subsequent siblings to the opposite edge (source: pkg:src/components/MSpacer.vue:2-9).

## Usage

### When to use

- Pushing trailing action buttons or status badges to the right side of a horizontal `MFlex` toolbar or card header (source: pkg:src/components/MSpacer.vue:3-4; docs@51b7fdc:src/pages/components/layout/MSpacer.vue:17-24).
- Pushing footer actions to the bottom of a vertical `MFlex` (`MFlex.direction="column"`) or `MStack` container of fixed height.

### When not to use

- Equal spacing around all items or between two edges with no middle slot: `MFlex` with `MFlex.justify="between"` avoids an extra DOM node.
- Spacing items inside CSS Grid (`MGrid`): `flex-1` has no effect on grid items.

## Anatomy and variants

- Empty `<div class="flex-1" />` with no props, events, or slots (source: pkg:src/components/MSpacer.vue:7-9; pkg:dist/api.json).

## Behavior

- Expands along the flex parent's main axis via `flex: 1 1 0%` (`flex-1`), taking up leftover space between neighboring flex items (source: pkg:src/components/MSpacer.vue:8).
- Single-root element: `class` or `style` (for example `min-w-4` or `min-h-4` as a minimum gap) falls through onto the `<div>` (inferred from source: pkg:src/components/MSpacer.vue:7-9).

## Styling

- Inherits parent `gap` on both sides: inside `<MFlex gap="md">`, `MSpacer` gets at least `2 × gap` around itself unless siblings touch it directly (inferred from source: pkg:src/components/MSpacer.vue:8).

## Accessibility

- Empty non-interactive `<div>` with no text or focusable elements; invisible to screen readers and keyboard navigation (source: pkg:src/components/MSpacer.vue:8).

## SSR / Nuxt

- Pure static `<div class="flex-1" />`; zero runtime cost on server or client (source: pkg:src/components/MSpacer.vue:7-9).
- Auto-imported in Nuxt as `<MSpacer>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MFlex, MIconButton, MSpacer, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFlex direction="row" align="center" gap="sm">
    <MText variant="title-medium">Koszyk #12</MText>
    <MSpacer />
    <MIconButton icon="print" label="Drukuj etykietę" />
  </MFlex>
</template>
```

### Typical: multi-group action bar with minimum spacer width

```vue
<script setup lang="ts">
import { MBox, MButton, MFlex, MIconButton, MSpacer, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBox surface="container" padding="sm" rounded="lg">
    <MFlex direction="row" align="center" gap="sm">
      <MIconButton icon="arrow_back" label="Wróć" />
      <MText variant="title-small">Przyjęcie PZ-204</MText>
      <MSpacer class="min-w-4" />
      <MButton variant="outlined" size="sm">Wstrzymaj</MButton>
      <MButton variant="filled" size="sm">Zatwierdź</MButton>
    </MFlex>
  </MBox>
</template>
```

### Advanced: Packio vertical card pinning actions to the bottom

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  orderNo: string
  destination: string
  itemsCount: number
}>()
const emit = defineEmits<{ start: [] }>()
</script>

<template>
  <MBox surface="container-low" padding="lg" rounded="xl" border class="h-64">
    <MFlex direction="column" gap="sm" class="h-full">
      <MText variant="title-medium">{{ props.orderNo }}</MText>
      <MText variant="body-medium" color="on-surface-variant">{{ props.destination }}</MText>
      <MText variant="label-medium">{{ props.itemsCount }} pozycji do pobrania</MText>
      <MSpacer />
      <MFlex direction="row" align="center" gap="sm">
        <MSpacer />
        <MButton icon="play_arrow" @click="emit('start')">Rozpocznij</MButton>
      </MFlex>
    </MFlex>
  </MBox>
</template>
```

## Pitfalls

- `MSpacer` declares no slots (`slots: []`); always write `<MSpacer />` as a self-closing tag — any child content passed inside it is ignored (source: pkg:src/components/MSpacer.vue:7-9; pkg:dist/api.json).
- Outside a flex parent (for instance directly inside `MBox` or `MGrid`), `class="flex-1"` does nothing (source: pkg:src/components/MSpacer.vue:3-4; pkg:src/components/MSpacer.vue:8).
- In a wrapping flex container (`<MFlex wrap>`), `MSpacer` can collapse to `0` width on wrap instead of keeping a gap; add `class="min-w-2"` when a minimum separation is required (inferred from source: pkg:src/components/MSpacer.vue:8).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MSpacer.vue; site: https://m3ui.dev/components/layout/mspacer.
- Example apps: none in `m3ui-vue-docs`.
