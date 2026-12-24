---
name: MDateRangePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDateRangePickerModal }
related: [MDateRangePicker, MDatePickerModal, MDatePicker, MAvailabilityCalendar, MDialog]
keywords: [date range modal, modal range picker, dialog date range, period dialog]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDateRangePickerModal.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDateRangePickerModal.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

**Deprecated since 2.0.0: use MDateRangePicker with `mode="modal"`, or MDateRangePickerInline inside an MDialog. Kept working until it is removed in a later major.** A modal date range picker, Compose's `DateRangePicker` in a dialog as its DateRangePickerSample lays it out: a row with close and Save over the picker (the header leaves its 60dp to that row), then the month grid with the range highlighted or, with the header's toggle (or `displayMode="input"`), the two dates typed in the locale's order. Adaptive by default (`fullscreen="auto"`): full screen on a phone-sized window, as the sample's `fillMaxSize` (M3's full-screen range picker), and a centered dialog 360px wide and at most 568dp tall (DatePickerModalTokens.ContainerHeight) while picking on a wider one. The rule is MDC-Android's MaterialDatePicker (RangeDateSelector.getDefaultThemeResId): full screen while the window's shorter side is at most 480dp (`mtrl_calendar_maximum_default_fullscreen_minor_axis`), switching live as the window is resized. `:fullscreen="true"`/`"false"` force one. For a field that opens it, use MDateRangePicker; for the picker laid out in the page, MDateRangePickerInline (the same insides).

## Examples

### Date Range Picker Modal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDateRangePickerModal, type DateRange } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Pick range</MButton>
    <span v-if="range.start" class="text-body-medium text-on-surface-variant">
      {{ range.start }} → {{ range.end ?? '...' }}
    </span>
  </div>
  <MDateRangePickerModal v-model="range" v-model:show="show" />
</template>
```

### Typing the range

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDateRangePickerModal, type DateRange } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Type a range</MButton>
    <span v-if="range.start" class="text-body-medium text-on-surface-variant">
      {{ range.start }} → {{ range.end ?? '...' }}
    </span>
  </div>
  <MDateRangePickerModal v-model="range" v-model:show="show" display-mode="input" />
</template>
```

### Adding Multi-day Events

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MDateRangePickerModal, MScheduler, MSegmentedButton, MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import type { DateRange, SchedulerEvent } from '@m3ui-vue/m3ui-vue'

// Dates relative to this week, so every demo shows something whenever you open the page.
const pad = (n: number) => String(n).padStart(2, '0')
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const monday = (() => {
  const d = new Date()
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
})()
/** Day `offset` of this week (0 = Monday), as a date or a date-time. */
function day(offset: number, time?: string) {
  const d = new Date(monday)
  d.setDate(d.getDate() + offset)
  return time ? `${iso(d)}T${time}` : iso(d)
}

const events = ref<SchedulerEvent[]>([
  { id: 'trip', title: 'Trip to Lisbon', start: day(4), end: day(8), allDay: true, color: 'tertiary' },
  { id: 'hackathon', title: 'Hackathon', start: day(1, '18:00'), end: day(2, '14:00'), color: 'error' },
])
const title = ref('Conference')
const range = ref<DateRange>({ start: day(2), end: day(4) })
const picking = ref(false)
const kind = ref<'allDay' | 'timed'>('allDay')
const hourOptions = Array.from({ length: 15 }, (_, i) => ({ label: `${pad(i + 7)}:00`, value: i + 7 }))
const from = ref(9)
const to = ref(17)
const date = ref(day(0))
const rangeLabel = computed(() => {
  const f = (d: string | null) => (d ? new Date(`${d}T00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '…')
  return `${f(range.value.start)} – ${f(range.value.end)}`
})
const canAdd = computed(() => !!range.value.start && !!range.value.end)
function add() {
  const { start, end } = range.value
  if (!start || !end) return
  const event: SchedulerEvent =
    kind.value === 'allDay'
      ? { id: `long-${Date.now()}`, title: title.value || 'Untitled', start, end, allDay: true, color: 'secondary' }
      : { id: `long-${Date.now()}`, title: title.value || 'Untitled', start: `${start}T${pad(from.value)}:00`, end: `${end}T${pad(to.value)}:00`, color: 'primary' }
  events.value = [...events.value, event]
  date.value = start
}
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap items-end gap-3">
      <MTextField v-model="title" label="Title" class="w-48" />
      <MButton variant="outlined" icon="date_range" @click="picking = true">{{ rangeLabel }}</MButton>
      <MDateRangePickerModal v-model="range" v-model:show="picking" title="Event dates" />
      <MSegmentedButton v-model="kind" :options="[{ value: 'allDay', label: 'All day' }, { value: 'timed', label: 'Timed' }]" density="compact" />
      <template v-if="kind === 'timed'">
        <MSelect v-model="from" :options="hourOptions" label="Starts" class="w-28" />
        <MSelect v-model="to" :options="hourOptions" label="Ends" class="w-28" />
      </template>
      <MButton icon="add" :disabled="!canAdd" @click="add">Add</MButton>
    </div>
    <MScheduler v-model:date="date" :events="events" :start-hour="8" :end-hour="20" :hour-height="40" class="h-[480px]" @event-click="(e) => (events = events.filter((x) => x.id !== e.id))" />
    <p class="text-body-small text-on-surface-variant">Click an event to remove it.</p>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDateRangePickerModal.vue and https://m3ui.dev/components/inputs/mdaterangepickermodal
