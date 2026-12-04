---
name: MGrid
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGrid }
related: [MFlex, MStack, MMasonry, MContainer, MBox]
keywords: [grid, css grid, columns, responsive grid, breakpoints, layout, gap, siatka, kolumny, układ siatki, responsywna siatka, punkty przerwania, karty]
sources:
  - "pkg:src/components/MGrid.vue:1-111"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "docs@a6d865f:src/pages/components/layout/MGrid.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MGrid` is a responsive CSS Grid container wrapping a single `<div>` with discrete column counts (`1`–`6` or `12`) at the base size and at Tailwind breakpoints `sm`, `md`, `lg` and `xl`, plus `gap` and `alignItems` (source: pkg:src/components/MGrid.vue:1-111).

## Usage

### When to use

- Equal-width card grids, dashboard KPI tiles, warehouse station lists or form field layouts that scale from 1 column on phones to 2–4+ columns on wide screens (inferred from source: pkg:src/components/MGrid.vue:9-27).
- 12-column grids (`:cols="12"`) where children span columns with Tailwind `col-span-*` classes (inferred from source: pkg:src/components/MGrid.vue:29-77).

### When not to use

- Uneven-height cards that should pack tightly without row gaps: use `MMasonry`.
- Single-axis rows or columns with `justify-between` or `inline-flex`: use `MFlex` or `MStack`.
- Container-width-based column switching (inside a narrow drawer or split pane): `MGrid` uses viewport breakpoints (`sm`–`xl`), not CSS container queries (source: pkg:src/components/MGrid.vue:39-77).

## Anatomy and variants

- Root element: a single `<div>` with class `grid` and the `default` slot (source: pkg:src/components/MGrid.vue:95-110).
- `cols`: default column count (`1 | 2 | 3 | 4 | 5 | 6 | 12`, default `1`) mapping to `grid-cols-*` (source: pkg:src/components/MGrid.vue:12; pkg:src/components/MGrid.vue:26-37).
- `sm`, `md`, `lg`, `xl`: optional column counts (`1 | 2 | 3 | 4 | 5 | 6 | 12`) mapping to `sm:grid-cols-*`, `md:grid-cols-*`, `lg:grid-cols-*` and `xl:grid-cols-*` (source: pkg:src/components/MGrid.vue:14-20; pkg:src/components/MGrid.vue:39-77).
- `gap`: `none` (`gap-0`), `xs` (`gap-1`), `sm` (`gap-2`), `md` (`gap-4`, default), `lg` (`gap-6`), `xl` (`gap-8`) (source: pkg:src/components/MGrid.vue:22; pkg:src/components/MGrid.vue:26; pkg:src/components/MGrid.vue:79-86).
- `alignItems`: `start` (`items-start`), `center` (`items-center`), `end` (`items-end`), `stretch` (`items-stretch`, default) (source: pkg:src/components/MGrid.vue:24-26; pkg:src/components/MGrid.vue:88-93).

## Behavior

- Purely declarative computed Tailwind class array; no JavaScript resize observer, no state, no events and no exposed members (source: pkg:src/components/MGrid.vue:7-105; pkg:dist/api.json).
- Breakpoint classes rely on Tailwind's standard viewport breakpoints (`sm`, `md`, `lg`, `xl`), not Material 3 window size classes (`useWindowSizeClass`) (inferred from source: pkg:src/components/MGrid.vue:39-77).
- Single-root element: `class`, `style`, `id`, `aria-*` and listeners fall through to the root `<div>` (inferred from source: pkg:src/components/MGrid.vue:107-110).

## Styling

- Only `grid`, column count, `gap-*` and `items-*` classes are generated; add `w-full`, padding, or row alignment (`content-*`) via `class` on `<MGrid>` and `col-span-*` or `min-w-0` on direct children (inferred from source: pkg:src/components/MGrid.vue:95-110).
- `gap` defaults to `'md'` (`gap-4`, 16px) — unlike `MFlex` which defaults to `'none'` (source: pkg:src/components/MGrid.vue:26).

## Accessibility

- Renders a plain `<div>` with CSS Grid layout, so DOM order and keyboard focus order match the slot order (source: pkg:src/components/MGrid.vue:107-110).
- Avoid reordering grid items visually with CSS `order-*` classes when keyboard navigation matters.

## SSR / Nuxt

- Auto-imported as `<MGrid>` in Nuxt. Pure CSS grid classes with no DOM or `window` access; renders identically on server and client with zero hydration layout jump (source: pkg:src/components/MGrid.vue:95-110; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MGrid, MBox } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MGrid :cols="2" gap="md">
    <MBox surface="container" padding="md" rounded="md">Pozycja 1</MBox>
    <MBox surface="container" padding="md" rounded="md">Pozycja 2</MBox>
  </MGrid>
</template>
```

### Typical: responsive warehouse stat cards

```vue
<script setup lang="ts">
import { MGrid, MCard } from '@m3ui-vue/m3ui-vue'

const stats = [
  { label: 'Do zebrania', value: 42 },
  { label: 'W pakowaniu', value: 18 },
  { label: 'Spakowane dziś', value: 129 },
  { label: 'Wstrzymane', value: 3 },
]
</script>

<template>
  <MGrid :cols="1" :sm="2" :lg="4" gap="md" class="w-full">
    <MCard v-for="stat in stats" :key="stat.label" variant="outlined" class="p-4">
      <p class="text-label-medium text-on-surface-variant">{{ stat.label }}</p>
      <p class="mt-1 text-headline-medium text-on-surface">{{ stat.value }}</p>
    </MCard>
  </MGrid>
</template>
```

### Advanced: 12-column form layout with spanned fields and vertical alignment

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGrid, MTextField, MButton } from '@m3ui-vue/m3ui-vue'

const sku = ref('')
const qty = ref('1')
const note = ref('')
</script>

<template>
  <form class="w-full" @submit.prevent>
    <MGrid :cols="1" :md="12" gap="md" align-items="center">
      <MTextField v-model="sku" label="Kod SKU" class="md:col-span-6" />
      <MTextField v-model="qty" label="Ilość" class="md:col-span-3" />
      <div class="md:col-span-3">
        <MButton type="submit" class="w-full">Dodaj pozycję</MButton>
      </div>
      <MTextField v-model="note" label="Uwagi dla magazynu" class="md:col-span-12" />
    </MGrid>
  </form>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MGrid :cols="1" :sm="2" :xl="3" gap="lg">
    <MBox v-for="n in 6" :key="n" surface="container-low" padding="md" rounded="lg">
      Strefa {{ n }}
    </MBox>
  </MGrid>
</template>
```

## Pitfalls

- Only `1`, `2`, `3`, `4`, `5`, `6` and `12` are mapped in the internal lookup tables for `cols`, `sm`, `md`, `lg` and `xl`; passing `7`–`11` produces `undefined` and omits the grid-column class (source: pkg:src/components/MGrid.vue:29-77).
- `alignItems` is camelCase in script (`align-items` in templates), whereas `MFlex` and `MStack` use `align` (source: pkg:src/components/MGrid.vue:24).
- `MGrid` has no `auto-fit`/`auto-fill` minimum-track-width mode and no separate row or column gap props; for intrinsic min-width wrapping cards use Tailwind `grid-cols-[repeat(auto-fill,minmax(...))]` on a `<div>` (inferred from source: pkg:src/components/MGrid.vue:9-27).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MGrid.vue and https://m3ui.dev/components/layout/mgrid
