---
name: MDateRangePickerInline
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDateRangePickerInline }
related: []
keywords: [date, range, picker, inline, inputs, laid, out, page, compose, daterangepicker, header, title]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDateRangePickerInline.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDateRangePickerInline.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The date range picker laid out in the page, Compose's `DateRangePicker`: a header with the title, the range as the headline and a toggle to typing the two dates (`displayMode` `picker` / `input`, Compose's DateRangeInput), over the month grid. A click starts a range and the next one ends it (an earlier day starts it again); the value changes at each step, with `end` null while it's half picked. For a field that opens it, use MDateRangePicker; for a dialog with Cancel / OK, MDateRangePicker with `mode="modal"` (both share this picker's insides).

## Examples

### Date Range Picker

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePickerInline, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <MDateRangePickerInline v-model="range" class="rounded-[28px]" />
    <span class="text-body-medium text-on-surface-variant">{{ range.start ?? '…' }} → {{ range.end ?? '…' }}</span>
  </div>
</template>
```

### Date Range Input

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePickerInline, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <MDateRangePickerInline v-model="range" display-mode="input" class="rounded-[28px]" />
    <span class="text-body-medium text-on-surface-variant">{{ range.start ?? '…' }} → {{ range.end ?? '…' }}</span>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDateRangePickerInline.vue and https://m3ui.dev/components/inputs/mdaterangepickerinline
