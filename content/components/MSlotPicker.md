---
name: MSlotPicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSlotPicker }
related: []
keywords: [slot, picker, inputs, appointment, manner, calendly, clinic, booking, page, calendar, month, strip]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSlotPicker.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MSlotPicker.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An appointment picker in the manner of Calendly or a clinic's booking page: a calendar (a month, or a strip of days) and the free times of the chosen day as a grid of buttons, with the slot length and the time zone the times are in. Slots come from `availability`: a record by date, or a function of the date that can return a promise (a loading state shows while it resolves; `loading` forces it). Booked slots stay visible struck through; past times of today are left out. With a record, days without a free slot can't be picked; with a function, use `selectableDates` for that. Below about 42rem of its own width (container query) the times stack under the calendar, so it fits a phone or a narrow column. Not an M3 component: built from M3's date picker grid, toggle-button shapes (a picked time squares its corners) and type scale.

## Examples

### Book a meeting

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlotPicker } from '@m3ui-vue/m3ui-vue'
import type { SlotValue, SlotEntry } from '@m3ui-vue/m3ui-vue'

const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// Weekdays for the next six weeks: mornings and afternoons, a few times already booked
const hours: Record<string, SlotEntry[]> = {}
for (let i = 0; i < 42; i++) {
  const d = new Date()
  d.setDate(d.getDate() + i)
  if (d.getDay() === 0 || d.getDay() === 6) continue
  hours[key(d)] = [
    { from: '09:00', to: '12:00' },
    { from: '14:00', to: '17:30' },
    { time: i % 3 ? '10:00' : '15:00', booked: true },
    { time: '11:30', booked: i % 2 === 0 },
  ]
}
const meeting = ref<SlotValue | null>(null)
</script>

<template>
  <MSlotPicker v-model="meeting" :availability="hours" class="w-full" />
  <p>{{ meeting ? `${meeting.date} at ${meeting.time}` : 'Nothing picked yet' }}</p>
</template>
```

### A strip of days, times from an API

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlotPicker } from '@m3ui-vue/m3ui-vue'
import type { SlotValue, SlotEntry } from '@m3ui-vue/m3ui-vue'

// A clinic's API: answers after a moment, fewer times late in the week
function fetchTimes(date: string): Promise<SlotEntry[]> {
  const day = new Date(`${date}T00:00:00`).getDay()
  return new Promise((resolve) => setTimeout(() => {
    if (day === 0) resolve([])
    else resolve(day >= 4 ? ['08:30', '09:15', '16:00'] : [{ from: '08:30', to: '13:00' }])
  }, 700))
}
const visit = ref<SlotValue | null>(null)
</script>

<template>
  <MSlotPicker
    v-model="visit"
    :availability="fetchTimes"
    calendar="strip"
    :duration="45"
    show-end-time
    timezone="Europe/Madrid"
    class="w-full"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MSlotPicker.vue and https://m3ui.dev/components/inputs/mslotpicker
