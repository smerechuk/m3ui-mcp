---
name: MFlex
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlex }
related: [MStack, MGrid, MBox, MSpacer, MContainer]
keywords: [flex, flexbox, layout, row, column, alignment, justify, gap, wrap, inline-flex, układ elastyczny, wiersz, kolumna, wyrównanie, odstęp, zawijanie]
sources:
  - "pkg:src/components/MFlex.vue:1-74"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "docs@51b7fdc:src/pages/components/layout/MFlex.vue"
verified: { by: "B3", at: "2026-11-27", method: "source-read" }
---

## Summary

`MFlex` is a prop-driven wrapper around a single `<div>` with Tailwind CSS flexbox utilities for `direction`, cross-axis `align`, main-axis `justify`, `gap`, `wrap` and `inline` (source: pkg:src/components/MFlex.vue:1-74).

## Usage

### When to use

- Horizontal button bars, toolbar clusters, icon-and-label rows or wrapping tag/chip groups that need flex alignment without repeating utility strings (inferred from source: pkg:src/components/MFlex.vue:10-25).
- Quick row or column containers where you want explicit control over `row-reverse` or `column-reverse` (source: pkg:src/components/MFlex.vue:27-32).

### When not to use

- Lists or rows that need automatic 1px hairline dividers between children: use `MStack` with `divider`.
- Multi-column responsive grids with per-breakpoint column counts: use `MGrid`.
- Pinterest-style uneven-height columns: use `MMasonry`.
- Simple page centering or single-child max-width framing: use `MCenter` or `MContainer`.

## Anatomy and variants

- Root element: a single `<div>` rendering the `default` slot, with `:class` bound to an array of computed Tailwind classes (source: pkg:src/components/MFlex.vue:60-74).
- Display: `flex` by default, or `inline-flex` when `inline` is `true` (source: pkg:src/components/MFlex.vue:61).
- `direction`: `row` (`flex-row`, default), `column` (`flex-col`), `row-reverse` (`flex-row-reverse`), `column-reverse` (`flex-col-reverse`) (source: pkg:src/components/MFlex.vue:24-32).
- `align` (`align-items`): `stretch` (`items-stretch`, default), `start` (`items-start`), `center` (`items-center`), `end` (`items-end`), `baseline` (`items-baseline`) (source: pkg:src/components/MFlex.vue:24-40).
- `justify` (`justify-content`): `start` (`justify-start`, default), `center` (`justify-center`), `end` (`justify-end`), `between` (`justify-between`), `around` (`justify-around`), `evenly` (`justify-evenly`) (source: pkg:src/components/MFlex.vue:24-49).
- `gap`: `none` (`gap-0`, default), `xs` (`gap-1`, 4px), `sm` (`gap-2`, 8px), `md` (`gap-4`, 16px), `lg` (`gap-6`, 24px), `xl` (`gap-8`, 32px) (source: pkg:src/components/MFlex.vue:24-58).
- `wrap`: adds `flex-wrap` when `true` (default `false`) (source: pkg:src/components/MFlex.vue:24; pkg:src/components/MFlex.vue:66).

## Behavior

- Purely declarative computed class list: no internal state, no resize listeners, no emits and no exposed members (source: pkg:src/components/MFlex.vue:7-68; pkg:dist/api.json).
- Single-root component: `class`, `style`, `id`, `role`, `aria-*` and DOM event listeners fall through to the root `<div>` (inferred from source: pkg:src/components/MFlex.vue:70-74).

## Styling

- `MFlex` adds only layout classes (`flex`/`inline-flex`, direction, alignment, justification, gap, wrap); background, padding, borders and width come from your `class` attribute or child components (source: pkg:src/components/MFlex.vue:60-74).
- Do not pass conflicting display or flex-direction Tailwind utilities in `class` (`block`, `grid`, `flex-col` on a row `MFlex`), as class merge order decides which wins (inferred from source: pkg:src/components/MFlex.vue:60-71).

## Accessibility

- Renders a generic `<div>` with no semantic role or landmark (source: pkg:src/components/MFlex.vue:70-74).
- When `direction` is `row-reverse` or `column-reverse`, visual order reverses while DOM and keyboard Tab order remain the slot order (inferred from source: pkg:src/components/MFlex.vue:27-32).

## SSR / Nuxt

- Auto-imported as `<MFlex>` in Nuxt. Pure static markup and CSS classes with no browser APIs; renders identically on server and client (source: pkg:src/components/MFlex.vue:60-74; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MFlex, MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFlex gap="sm" align="center">
    <MButton>Zapisz</MButton>
    <MButton variant="outlined">Anuluj</MButton>
  </MFlex>
</template>
```

### Typical: header bar with space-between and inline badge row

```vue
<script setup lang="ts">
import { MFlex, MButton, MChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFlex justify="between" align="center" gap="md" class="w-full rounded-lg bg-surface-container p-4">
    <MFlex align="center" gap="sm" wrap>
      <span class="text-title-medium text-on-surface">Zamówienia do spakowania</span>
      <MChip type="assist">Priorytet</MChip>
    </MFlex>
    <MFlex gap="sm" inline>
      <MButton variant="tonal">Odśwież</MButton>
      <MButton icon="add">Nowe</MButton>
    </MFlex>
  </MFlex>
</template>
```

### Advanced: Packio packing station toolbar with wrapping chips and action alignment

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlex, MButton, MChip, MSpacer } from '@m3ui-vue/m3ui-vue'

const zones = ['Strefa A', 'Strefa B', 'Chłodnia', 'Palety']
const activeZone = ref('Strefa A')
</script>

<template>
  <MFlex direction="column" gap="md" class="rounded-xl bg-surface-container-low p-4">
    <MFlex align="center" gap="xs" wrap>
      <MChip
        v-for="zone in zones"
        :key="zone"
        type="filter"
        :selected="activeZone === zone"
        @click="activeZone = zone"
      >
        {{ zone }}
      </MChip>
      <MSpacer />
      <span class="text-label-medium text-on-surface-variant">Aktywna: {{ activeZone }}</span>
    </MFlex>

    <MFlex justify="end" align="center" gap="sm">
      <MButton variant="text">Pomiń</MButton>
      <MButton icon="inventory_2">Rozpocznij kompletację</MButton>
    </MFlex>
  </MFlex>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MFlex justify="between" align="center" gap="md" wrap>
    <span class="text-title-small">Stanowisko #04</span>
    <MButton size="sm" variant="tonal">Zmień</MButton>
  </MFlex>
</template>
```

## Pitfalls

- `gap` defaults to `'none'` (`gap-0`), unlike `MStack` and `MGrid` where `gap` defaults to `'md'` (`gap-4`); pass `gap="sm"` or `gap="md"` explicitly when spacing is wanted (source: pkg:src/components/MFlex.vue:24).
- `MFlex` has no responsive breakpoint props (`sm`, `md`, `lg`): to switch from column on phones to row on desktop, use Tailwind classes directly (`class="flex-col md:flex-row"`) or `MGrid` (inferred from source: pkg:src/components/MFlex.vue:10-23).
- When `wrap` is `true`, `align` controls `align-items` (alignment inside each line), not `align-content` (spacing between wrapped lines) (source: pkg:src/components/MFlex.vue:13-14; pkg:src/components/MFlex.vue:34-40).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MFlex.vue and https://m3ui.dev/components/layout/mflex
