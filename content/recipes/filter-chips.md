---
id: filter-chips
title: "Filter bar with M3 chips"
titlePl: "Filtry z chipami"
devices: [phone, tablet, desktop]
components: [MChip, MSearchBar, MButton, MList, MListItem, MEmptyState]
composables: []
guidelines: [interaction-states, accessibility, layout-adaptive]
packio: true
keywords: [filter, chips, filter chip, toggle, search, tag filter, reset filters, filtry, chipy, wyszukiwanie, status, etykiety]
sources:
  - "https://m3.material.io/components/chips/overview"
  - "https://m3.material.io/components/chips/guidelines"
  - "pkg:src/components/MChip.vue:1-70"
  - "pkg:src/components/MChip.vue:72-190"
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-28"
  method: source-read
---

## When

Use it above order queues, picking lists, or inventory logs when users toggle a small set of independent status, priority, or zone filters with immediate feedback (source: https://m3.material.io/components/chips/guidelines).

Do not use filter chips for mutually exclusive 2–5 option view switchers (use `MSegmentedButton`) or dozens of dynamic values (use `MAutocomplete` or `MMultiSelect`).

## Components

- `MChip` with `type="filter"` and `v-model:selected`: renders an interactive `<button>` that shows a check icon when selected and morphs its corner radius (source: pkg:src/components/MChip.vue:24-48).
- `MChip` with `type="input"` and `removable`: shows active filter tokens (for example a chosen picker or zone) that users can clear with `@remove` (source: pkg:src/components/MChip.vue:44-48).
- `MButton` (`variant="text"`): resets all active filters in one tap when any chip is selected.
- `MList`, `MListItem`, `MEmptyState`: renders filtered items and a clear recovery action when zero items match.

## M3 guideline

Filter chips represent selectable attributes on a collection and visibly show a leading checkmark and tonal container fill when active (source: https://m3.material.io/components/chips/overview). Keep chip labels short (1–2 words) and allow wrapping or horizontal scrolling on narrow viewports (source: https://m3.material.io/components/chips/guidelines). M3UI enforces the M3 chip variants via `type="filter"` (`v-model:selected`) and ignores `tone` whenever `type` is set (source: pkg:src/components/MChip.vue:2-6; pkg:src/components/MChip.vue:40-48).

## Code

### Packio order queue filters with multi-select filter chips (Nuxt)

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
- Without a `type` or `clickable` prop, `MChip` renders a non-interactive `<span>` and ignores `v-model:selected` clicks (source: pkg:src/components/MChip.vue:32-48).
