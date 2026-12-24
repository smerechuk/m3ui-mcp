---
name: MBudgetBar
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBudgetBar }
related: [MButton, MCard]
keywords: [budget, bar, data, display, spending, against, banking, budgeting, app, filled, what, been]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MBudgetBar.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MBudgetBar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Spending against a budget, as in a banking or budgeting app: a bar filled up to what's been spent, optionally split into categories, with "spent of budget" above and what's left below. Nearing the budget (`warnAt`) the fill turns to the warning color; past it the bar fills completely, a tick marks where the budget ended, the overspent stretch is hatched and the text says how far over it went, in the error color. Amounts are formatted with Intl for `currency`. Not an M3 component: built on M3's linear progress geometry (rounded track, 4dp gaps between the parts and before the track, secondary-container track) like MMeterGroup.

## Examples

### Monthly budgets

```vue
<script setup lang="ts">
import { MBudgetBar, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCard variant="filled" class="flex w-full max-w-md flex-col gap-6 p-5">
    <MBudgetBar label="Groceries" :budget="500" :spent="212.4" />
    <MBudgetBar label="Dining out" :budget="200" :spent="174" />
    <MBudgetBar label="Shopping" :budget="300" :spent="386.9" />
  </MCard>
</template>
```

### Split by category

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MBudgetBar, MButton } from '@m3ui-vue/m3ui-vue'
import type { BudgetSegment } from '@m3ui-vue/m3ui-vue'

const initial: BudgetSegment[] = [
  { label: 'Flights', value: 640, icon: 'flight' },
  { label: 'Hotels', value: 520, icon: 'hotel' },
  { label: 'Food', value: 210, icon: 'restaurant' },
]
const trip = ref(initial)
function spend() {
  const i = Math.floor(Math.random() * trip.value.length)
  trip.value = trip.value.map((s, k) => (k === i ? { ...s, value: s.value + 120 } : s))
}
function reset() {
  trip.value = initial
}
const picked = ref('')
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <MBudgetBar label="Japan trip" :budget="2000" :segments="trip" currency="EUR" size="lg" @select="(s) => (picked = s.label)" />
    <div class="flex gap-2">
      <MButton variant="tonal" icon="add" @click="spend">Spend €120</MButton>
      <MButton variant="text" @click="reset">Reset</MButton>
    </div>
  </div>
</template>
```

### Thin bars and other units

```vue
<script setup lang="ts">
import { MBudgetBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-5">
    <MBudgetBar label="Screen time" :budget="14" :spent="9.5" size="sm" :warn-at="0.6" :format="(h) => `${h} h`" />
    <MBudgetBar label="Cloud credits" :budget="100" :spent="37" size="sm" color="tertiary" :format="(n) => `${n} credits`" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MBudgetBar.vue and https://m3ui.dev/components/data-display/mbudgetbar
