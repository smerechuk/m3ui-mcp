---
name: MTrackingTimeline
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.7.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MTrackingTimeline }
related: [MMapRoute, MTimeline, MCollapse, MProgressBar]
keywords: [tracking, delivery, timeline, order status, shipment, ride, eta, arrival, steps, progress, śledzenie, dostawa, oś czasu, status zamówienia, przesyłka, przyjazd, kroki, postęp]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTrackingTimeline.vue:82-93"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTrackingTimeline` shows an order's journey for deliveries, rides, and shipments. The top area shows the current stage name and arrival time ("12 min · Arrives 3:45 PM", auto-updating). Below it, a row of stage icons joined by legs fills progressively as `stepProgress` advances (e.g. driven by `MMapRoute`'s `progress`). The current stage pulses. `delayed` tints everything amber; `canceled` stops all animation and grays out. A `details` section with each stage and its time opens below the icon row, collapsed by default (`v-model:expanded`). Built from M3 primitives (`MTimeline`, `MCollapse`, progress track). Not an M3 spec component.

## Usage

### When to use

- Above or beside a map showing `MMapRoute` to give a full tracking experience.
- As a standalone order-status page component.
- Ride-hailing, courier, or shipment tracking screens.

### When not to use

- Multi-step forms or wizards: use `MStepper`.
- Generic timeline of past events (not a moving vehicle): use `MTimeline`.

## Behavior
`steps` (required): `TrackingStep[]` — `{ label, icon?, time? }` per stage. `current` (required): 0-based index of the active stage; equals `steps.length` or more when complete. `stepProgress`: 0–1 fill on the current leg. `eta`: string, number (ms timestamp), or `Date` — the expected arrival time; shown as minutes remaining and wall clock time, auto-updating. `status`: `'active'` (default), `'delayed'`, or `'canceled'`. `title`: override the displayed stage name. `message`: subtitle line ("Your courier is nearby"). `details` (default true): show the expandable stage list. `expanded` (v-model:expanded): open/close the details.

Slots: `#title { step, index }` to customize the headline; `#extra` for courier info, map thumbnail, etc.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTrackingTimeline } from '@m3ui-vue/m3ui-vue'
const steps: { label: string; icon?: string; time?: string; description?: string }[] = [
  { label: 'Picked up', icon: 'inventory_2', time: '14:00' },
  { label: 'In transit', icon: 'local_shipping', time: '14:30' },
  { label: 'Out for delivery', icon: 'two_wheeler', time: '15:15' },
  { label: 'Delivered', icon: 'home' },
]
const current = ref(2)
const stepProgress = ref(0.6)
</script>

<template>
  <MTrackingTimeline
    :steps="steps"
    :current="current"
    :step-progress="stepProgress"
    :eta="new Date(Date.now() + 12 * 60 * 1000)"
    status="active"
  />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const steps = ref([
  { id: '1', label: 'Order placed', status: 'done', timestamp: '2026-11-01 10:00' },
  { id: '2', label: 'Packed', status: 'done', timestamp: '2026-11-02 08:00' },
  { id: '3', label: 'In transit', status: 'active', timestamp: '2026-11-03 06:00' },
  { id: '4', label: 'Delivered', status: 'pending' },
])
</script>
<template>
  <MTrackingTimeline :steps="steps" :current="2" />
</template>
```

### Horizontal layout

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTrackingTimeline } from '@m3ui-vue/m3ui-vue'

const steps = ref([
  { id: '1', label: 'Draft', current: false },
  { id: '2', label: 'Review', current: true },
  { id: '3', label: 'Approved', current: false },
])
</script>
<template>
  <MTrackingTimeline :steps="steps" :current="2" />
</template>
```

## Pitfalls
- Drive `stepProgress` from `MMapRoute`'s `progress` event for a live map + tracking timeline pair.
- `eta` can be a `Date`, a Unix timestamp in ms, or an ISO string; the component computes "N min" from `Date.now()` and refreshes every 30 s.
- `status="delayed"` turns the ETA amber and shows a "Delayed" chip; `status="canceled"` stops all animation.
- The expandable details section uses `MCollapse`, so it respects `prefers-reduced-motion`.
- **Hydration mismatch.** Step times, the `etaLine` and the "N min" countdown use `Intl.DateTimeFormat` / `Intl.NumberFormat` and `Date.now()` during render, so a server in another time zone prints different clock times than the browser, and the remaining minutes can differ by one. The 15 s refresh timer starts in `onMounted` only. Render the component inside `<ClientOnly>` when `eta` or step `time` values are shown (source: pkg:src/components/MTrackingTimeline.vue:82-93; pkg:src/components/MTrackingTimeline.vue:96-113).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MTrackingTimeline.vue and https://m3ui.dev/components/data-display/mtrackingtimeline