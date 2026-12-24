---
name: MDatePickerInline
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDatePickerInline }
related: []
keywords: [date, picker, inline, inputs, laid, out, page, compose, datepicker, header, title, picked]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDatePickerInline.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDatePickerInline.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The date picker laid out in the page, Compose's `DatePicker`: a header with the title, the picked date as the headline and a toggle to typing it (`displayMode` `picker` / `input`, Compose's DateInput), over the month grid. The value changes as soon as a day is picked or a whole valid date is typed; no OK button. For a field that opens it, use MDatePicker; for a dialog with Cancel / OK, MDatePicker with `mode="modal"` (both share this picker's insides).

## Examples

### Date Picker

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePickerInline } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <MDatePickerInline v-model="date" class="rounded-[28px]" />
    <span class="text-body-medium text-on-surface-variant">{{ date ?? 'no selection' }}</span>
  </div>
</template>
```

### Date Input

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePickerInline } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <MDatePickerInline v-model="date" display-mode="input" class="rounded-[28px]" />
    <span class="text-body-medium text-on-surface-variant">{{ date ?? 'no input' }}</span>
  </div>
</template>
```

### Selectable dates

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePickerInline } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends, and years from 2023
const noWeekends = (iso: string) => ![0, 6].includes(new Date(`${iso}T00:00:00`).getDay())
const from2023 = (year: number) => year > 2022
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <MDatePickerInline v-model="date" :selectable-dates="noWeekends" :selectable-years="from2023" class="rounded-[28px]" />
    <span class="text-body-medium text-on-surface-variant">{{ date ?? 'no selection' }}</span>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDatePickerInline.vue and https://m3ui.dev/components/inputs/mdatepickerinline
