---
id: filter-chips
title: "Filter bar with M3 chips"
titlePl: "Filtry z chipami"
devices: [phone, tablet, desktop]
components: [MChip, MSearchBar, MButton, MList, MListItem, MEmptyState]
composables: []
guidelines: [interaction-states, accessibility, layout-adaptive]
keywords: [filter, chips, filter chip, toggle, search, tag filter, reset filters, filtry, chipy, wyszukiwanie, status, etykiety]
sources:
  - "https://m3.material.io/components/chips/overview"
  - "https://m3.material.io/components/chips/guidelines"
  - "pkg:src/components/MChip.vue:1-71"
  - "pkg:src/components/MChip.vue:73-191"
  - "pkg:dist/api.json"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it above order queues, task lists, or activity logs when users toggle a small set of independent status, priority, or category filters with immediate feedback (source: https://m3.material.io/components/chips/guidelines).

Do not use filter chips for mutually exclusive 2–5 option view switchers (use `MSegmentedButton`) or dozens of dynamic values (use `MAutocomplete` or `MMultiSelect`).

## Components

- `MChip` with `type="filter"` and `v-model:selected`: renders an interactive `<button>` that shows a check icon when selected and morphs its corner radius (source: pkg:src/components/MChip.vue:23-50).
- `MChip` with `type="input"` and `removable`: shows active filter tokens (for example a chosen picker or zone) that users can clear with `@remove` (source: pkg:src/components/MChip.vue:45-49).
- `MButton` (`variant="text"`): resets all active filters in one tap when any chip is selected.
- `MList`, `MListItem`, `MEmptyState`: renders filtered items and a clear recovery action when zero items match.

## M3 guideline

Filter chips represent selectable attributes on a collection and visibly show a leading checkmark and tonal container fill when active (source: https://m3.material.io/components/chips/overview). Keep chip labels short (1–2 words) and allow wrapping or horizontal scrolling on narrow viewports (source: https://m3.material.io/components/chips/guidelines). M3UI enforces the M3 chip variants via `type="filter"` (`v-model:selected`) and ignores `tone` whenever `type` is set (source: pkg:src/components/MChip.vue:2-6; pkg:src/components/MChip.vue:40-49).

## Code

### Scenario: order queue filters with multi-select filter chips (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface OrderRow {
  id: string
  number: string
  zone: string
  urgent: boolean
  unassigned: boolean
  problem: boolean
}

const props = defineProps<{ orders: OrderRow[] }>()

const filters = reactive({
  urgent: false,
  unassigned: false,
  problem: false,
})

const hasActiveFilter = computed(() => filters.urgent || filters.unassigned || filters.problem)

const filtered = computed(() =>
  props.orders.filter((o) => {
    if (filters.urgent && !o.urgent) return false
    if (filters.unassigned && !o.unassigned) return false
    if (filters.problem && !o.problem) return false
    return true
  }),
)

function clearAll() {
  filters.urgent = false
  filters.unassigned = false
  filters.problem = false
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filtry zamówień">
      <MChip v-model:selected="filters.urgent" type="filter">Pilne</MChip>
      <MChip v-model:selected="filters.unassigned" type="filter">Nieprzypisane</MChip>
      <MChip v-model:selected="filters.problem" type="filter">Z uwagami</MChip>
      <MButton v-if="hasActiveFilter" variant="text" size="sm" @click="clearAll">Wyczyść</MButton>
    </div>

    <MList v-if="filtered.length" :dividers="true">
      <MListItem
        v-for="order in filtered"
        :key="order.id"
        :title="order.number"
        :subtitle="order.zone"
      />
    </MList>

    <MEmptyState
      v-else
      icon="filter_alt_off"
      title="Brak pasujących zamówień"
      description="Zmień lub wyczyść aktywne filtry."
    >
      <template #actions>
        <MButton variant="tonal" @click="clearAll">Resetuj filtry</MButton>
      </template>
    </MEmptyState>
  </div>
</template>
```

## Phone

Use `flex-wrap` or a single horizontally scrollable strip (`overflow-x-auto flex-nowrap`) so filter chips stay compact above the first list row; keep each label concise so two to three chips fit per row.

## Wide window

Place filter chips inline next to `MSearchBar` or inside the `#toolbar` slot of `MDataTable` so table columns stay aligned directly beneath.

## Pitfalls

- Setting `type="filter"` overrides `tone`: M3UI typed chips always follow M3 tonal styling rather than custom `tone` colors (source: pkg:src/components/MChip.vue:4-6).
- `MChip` has no `size` prop and does not automatically group into a `role="group"` container: wrap the filter strip in `role="group"` with an `aria-label` (source: pkg:dist/api.json).
- Without a `type` or `clickable` prop, `MChip` renders a non-interactive `<span>` and ignores `v-model:selected` clicks (source: pkg:src/components/MChip.vue:239-254).
- `removable` on an untyped chip (`clickable` + `removable`) puts the remove `<button>` inside the chip's own `<button>`: nested buttons are invalid HTML and the inner click is handled by `@click.stop`. For tokens that users can clear, use `type="input"` with `removable`, where the remove button is a sibling of the main button (source: pkg:src/components/MChip.vue:226-236; pkg:src/components/MChip.vue:257-266).
- Typed chips give the main button `aria-pressed` for `filter` and `input`, so screen readers announce the state; the `role="group"` wrapper with a label stays your job. A chip label is `whitespace-nowrap` in a fixed `h-8` chip, so long labels widen the chip instead of wrapping: keep them short or let the strip scroll (source: pkg:src/components/MChip.vue:197; pkg:src/components/MChip.vue:208; pkg:src/components/MChip.vue:223).
- In dark and light themes the selected typed chip uses `secondary-container`; there is no per-chip colour or `warning` tone (`tone` accepts `neutral`, `primary`, `secondary`, `tertiary`, `success`, `error` or a CSS colour, and only on untyped chips) (source: pkg:src/components/MChip.vue:20-21; pkg:src/components/MChip.vue:134).
