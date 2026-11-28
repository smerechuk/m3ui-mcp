---
name: MContainer
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MContainer }
related: [MAppLayout, MSection, MBox, MGrid, MResponsive]
keywords: [container, max-width, responsive, layout, centered, fluid, padding, breakpoint, kontener, szerokość, wyśrodkowany, układ]
sources:
  - "pkg:src/components/MContainer.vue"
  - "pkg:src/styles/theme.css"
  - "pkg:dist/api.json"
  - "docs@51b7fdc:src/pages/components/layout/MContainer.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MContainer` constrains page or section content width with `w-full`, a `maxWidth` breakpoint class (default `lg`), optional horizontal centering (`centered`, default `true`), and responsive horizontal padding (`padding`, default `true`) (source: pkg:src/components/MContainer.vue:2-45).

## Usage

### When to use

- Bounding main page body content (forms, settings, dashboard sections) to a readable maximum width with consistent side gutters (source: pkg:src/components/MContainer.vue:3; docs@51b7fdc:src/pages/components/layout/MContainer.vue:23-37).
- Full-width sections that still keep responsive horizontal gutters (`fluid` with `padding` true) (source: pkg:src/components/MContainer.vue:33-38).

### When not to use

- Full application shell with navigation bar/rail/drawer: use `MAppLayout` or `MNavigationSuite`.
- Card-like surfaces with background, elevation, or border: use `MBox` or `MCard`.
- Adaptive multi-pane desktop/tablet layouts: use `MListDetail` or `MSupportingPane`.

## Anatomy and variants

- Single `<div>` wrapping the default slot with computed utility classes (source: pkg:src/components/MContainer.vue:33-44).
- `maxWidth`: `'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'` (default `'lg'`), mapped to `max-w-screen-xs` through `max-w-screen-2xl` and `max-w-full` (source: pkg:src/components/MContainer.vue:12; pkg:src/components/MContainer.vue:20-31).
- `fluid`: boolean (default `false`); overrides `maxWidth` with `'max-w-full'` (source: pkg:src/components/MContainer.vue:14; pkg:src/components/MContainer.vue:20; pkg:src/components/MContainer.vue:35).
- `centered`: boolean (default `true`); adds `'mx-auto'` (source: pkg:src/components/MContainer.vue:16; pkg:src/components/MContainer.vue:20; pkg:src/components/MContainer.vue:36).
- `padding`: boolean (default `true`); adds `'px-4 sm:px-6 lg:px-8'` (source: pkg:src/components/MContainer.vue:18; pkg:src/components/MContainer.vue:20; pkg:src/components/MContainer.vue:37).

## Behavior

- Always emits `'w-full'` so the container spans the full available width up to its max-width cap (source: pkg:src/components/MContainer.vue:34-35).
- When `fluid` is `true`, `maxWidth` is ignored and `'max-w-full'` is applied instead (source: pkg:src/components/MContainer.vue:35).
- Single-root component: `class`, `style`, and attributes fall through to the `<div>` (inferred from source: pkg:src/components/MContainer.vue:41-45).

## Styling

- Horizontal padding uses Tailwind responsive breakpoints `px-4 sm:px-6 lg:px-8` (16px, 24px, 32px) (source: pkg:src/components/MContainer.vue:37).
- `MContainer` sets no vertical padding, background, or border; add `class="py-6"` or place `MSection` / `MBox` inside it as needed.

## Accessibility

- Plain `<div>` with no landmark role; place `<main>` or `<section>` inside it (or wrap `MContainer` inside `<main>`) for landmark navigation (source: pkg:src/components/MContainer.vue:41-45).

## SSR / Nuxt

- Pure computed class list with no client-only globals; SSR-safe (source: pkg:src/components/MContainer.vue:33-45).
- Auto-imported in Nuxt as `<MContainer>` (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MContainer } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContainer>
    <h1>Panel magazynu</h1>
  </MContainer>
</template>
```

### Typical: narrow form column vs fluid table header

```vue
<script setup lang="ts">
import { MBox, MContainer, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContainer fluid class="py-4">
    <MBox surface="container-low" padding="md" rounded="lg">
      <MText variant="title-medium">Szeroka tabela zamówień</MText>
    </MBox>
  </MContainer>

  <MContainer max-width="md" class="py-6">
    <MBox surface="container" padding="lg" rounded="xl" border>
      <MText variant="title-medium">Ustawienia drukarki etykiet</MText>
    </MBox>
  </MContainer>
</template>
```

### Advanced: Packio desktop settings wrapper without outer padding on phone

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  compact: boolean
  title: string
}>()
</script>

<template>
  <MContainer
    :max-width="props.compact ? 'full' : 'xl'"
    :centered="!props.compact"
    :padding="!props.compact"
    class="space-y-4 py-4"
  >
    <MText variant="headline-small">{{ props.title }}</MText>
    <MBox surface="container-low" padding="lg" rounded="lg" border>
      <slot />
    </MBox>
  </MContainer>
</template>
```

## Pitfalls

- `maxWidth` emits `max-w-screen-*` classes (`max-w-screen-xs`, `max-w-screen-sm`, …), and the library's `theme.css` does not define `--breakpoint-xs` (source: pkg:src/components/MContainer.vue:23-31; pkg:src/styles/theme.css:10-224). Unless your project defines `--breakpoint-xs`, `max-width="xs"` has no max-width constraint in Tailwind v4 — use `sm` or a `max-w-*` utility in `class` if you need an extra-narrow container.
- `centered` and `padding` both default to `true`, so nesting two `<MContainer>` components doubles horizontal padding (`px-4 sm:px-6 lg:px-8`); pass `:padding="false"` on inner containers (source: pkg:src/components/MContainer.vue:20; pkg:src/components/MContainer.vue:37).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MContainer.vue; site: https://m3ui.dev/components/layout/mcontainer.
- Example apps: none in `m3ui-vue-docs`.
