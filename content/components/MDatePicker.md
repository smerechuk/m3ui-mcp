---
name: MDatePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDatePicker }
related: [MDatePickerModal, MDateRangePicker, MDateRangePickerModal, MTimePicker, MCalendar]
keywords: [date picker, calendar, date input, dropdown calendar, min max date, year picker, data]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDatePicker.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDatePicker.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An inline, dropdown-anchored calendar date picker with locale support and min/max range clamping.

## Examples

### Date Picker

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MDatePicker v-model="date" label="Date" />
    <MDatePicker v-model="date" label="Date (en)" locale="en-US" />
  </div>
</template>
```

### Variants & Label Position

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
    <MDatePicker v-model="date" label="Filled" variant="filled" />
    <MDatePicker v-model="date" label="Filled tonal" variant="filled" tonal />
    <MDatePicker v-model="date" label="Outlined tonal" tonal />
    <MDatePicker v-model="date" label="Above" label-position="above" />
    <MDatePicker v-model="date" label="Centered" label-alignment="center" />
  </div>
</template>
```

### Min/Max range

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <div class="w-full sm:w-80">
    <MDatePicker v-model="date" label="Appointment" min="2026-01-01" max="2026-12-31" hint="Only 2026 dates are selectable" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDatePicker.vue and https://m3ui.dev/components/inputs/mdatepicker
