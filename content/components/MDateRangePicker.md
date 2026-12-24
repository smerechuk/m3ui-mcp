---
name: MDateRangePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDateRangePicker }
related: [MDateRangePickerModal, MDatePicker, MDatePickerModal, MAvailabilityCalendar]
keywords: [date range picker, range calendar, start end date, date filter, period picker]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDateRangePicker.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDateRangePicker.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An inline, dropdown-anchored calendar for selecting a start and end date, with range highlighting.

## Examples

### Date Range

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="w-full max-w-sm">
    <MDateRangePicker v-model="range" label="Period" />
  </div>
  <p v-if="range.start" class="mt-2 text-body-medium text-on-surface-variant">
    {{ range.start }} — {{ range.end ?? '...' }}
  </p>
</template>
```

### Variants & Label Position

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
    <MDateRangePicker v-model="range" label="Filled" variant="filled" />
    <MDateRangePicker v-model="range" label="Filled tonal" variant="filled" tonal />
    <MDateRangePicker v-model="range" label="Outlined tonal" tonal />
    <MDateRangePicker v-model="range" label="Above" label-position="above" />
    <MDateRangePicker v-model="range" label="Centered" label-alignment="center" />
  </div>
</template>
```

### Modal mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="w-full sm:w-80">
    <MDateRangePicker v-model="range" label="Trip" mode="modal" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDateRangePicker.vue and https://m3ui.dev/components/inputs/mdaterangepicker
