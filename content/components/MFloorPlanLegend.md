---
name: MFloorPlanLegend
category: floorplan
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFloorPlanLegend }
related: [MFloorPlan]
keywords: [floor, plan, legend, floorplan, mfloorplan, statuses, color, icon, name, how, many, tables]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFloorPlanLegend.vue"
  - "docs@e5c48b9:src/pages/components/floorplan/MFloorPlanLegend.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The legend of an MFloorPlan's statuses: each one's color, icon and name, how many tables have it, and optionally how many seats are taken. With `interactive`, picking a status highlights its tables on the plan (the rest dim) and picking it again clears it. Inside the plan's `#overlay` slot it finds the plan by itself; anywhere else, pass the plan's template ref as `plan`. Not an M3 spec component.

## Examples

### Statuses, Counts and Seats

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const highlight = ref<(string | number)[] | null>(null)
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 140, y: 140, shape: 'round', seats: 4, status: 'occupied', activeSeats: [1, 2, 3] },
  { id: 2, label: '2', x: 340, y: 140, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 540, y: 140, shape: 'round', seats: 2, status: 'reserved' },
  // …
])
</script>

<template>
  <div class="flex flex-col gap-3 p-4 sm:p-6">
    <MFloorPlanLegend :plan="plan" interactive seats />
    <MFloorPlan ref="plan" v-model:tables="tables" v-model:highlight="highlight" seat-numbers />
  </div>
</template>
```

### Service

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, type FloorMerge, type FloorStatus, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const highlight = ref<(string | number)[] | null>(null)

const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 120, y: 110, shape: 'round', seats: 4, status: 'occupied', badge: '35′' },
  { id: 2, label: '2', x: 300, y: 110, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 480, y: 110, shape: 'round', seats: 2, status: 'reserved' },
  { id: 4, label: '4', x: 140, y: 320, shape: 'rect', seats: 6, status: 'bill', badge: '$84' },
  { id: 5, label: '5', x: 380, y: 320, shape: 'square', seats: 4 },
  { id: 6, label: '6', x: 500, y: 320, shape: 'square', seats: 4, status: 'occupied', badge: '12′' },
  { id: 7, label: 'Bar', x: 800, y: 300, shape: 'rect', width: 260, height: 60, seats: 0 },
  { id: 8, label: '8', x: 760, y: 110, shape: 'square', seats: 2 },
  { id: 9, label: '9', x: 880, y: 110, shape: 'square', seats: 2, status: 'free' },
])
const merges = ref<FloorMerge[]>([{ id: 'm1', tables: [5, 6], label: '5 + 6' }])
const statuses: Record<string, FloorStatus> = {
  free: { label: 'Free', color: 'surface' },
  occupied: { label: 'Seated', color: 'primary', icon: 'restaurant' },
  bill: { label: 'Bill requested', color: 'tertiary', icon: 'receipt_long' },
  reserved: { label: 'Reserved', color: 'secondary', icon: 'event' },
}
const order = ['free', 'occupied', 'bill', 'reserved']
// Service: a tap moves a table to its next status
function open(t: FloorTable) {
  const next = order[(order.indexOf(t.status ?? 'free') + 1) % order.length]!
  tables.value = tables.value.map((x) => (x.id === t.id ? { ...x, status: next, badge: next === 'free' ? undefined : x.badge } : x))
}
</script>

<template>
  <div class="flex flex-col gap-3 p-4 sm:p-6">
    <MFloorPlanLegend :plan="plan" interactive />
    <MFloorPlan ref="plan" v-model:tables="tables" v-model:highlight="highlight" :merges="merges" :statuses="statuses" @table-click="open" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/floorplan/MFloorPlanLegend.vue and https://m3ui.dev/components/floorplan/mfloorplanlegend
