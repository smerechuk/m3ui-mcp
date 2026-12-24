---
name: MDatePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDatePickerModal }
related: [MDatePicker, MDateRangePickerModal, MTimePickerModal, MDialog]
keywords: [date picker modal, modal calendar, dialog date picker, date input mode, data]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDatePickerModal.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDatePickerModal.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

**Deprecated since 2.0.0: use MDatePicker with `mode="modal"` (a field that opens this dialog), or MDatePickerInline inside an MDialog. Kept working until it is removed in a later major.** A modal, centered date picker, Compose's `DatePickerDialog` around a `DatePicker`: the month grid or, with the header's toggle (or `displayMode="input"`), the date typed in the locale's order, then Cancel / OK. For a field that opens a dropdown calendar, use MDatePicker; for the picker laid out in the page, MDatePickerInline (the same insides).

## Examples

### Date Picker Modal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Pick date</MButton>
    <span v-if="date" class="text-body-medium text-on-surface-variant">{{ date }}</span>
  </div>
  <MDatePickerModal v-model="date" v-model:show="show" />
</template>
```

### Year Selection

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const birth = ref<string | null>('1990-05-14')
const today = new Date().toISOString().slice(0, 10)
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Birth date</MButton>
    <span v-if="birth" class="text-body-medium text-on-surface-variant">{{ birth }}</span>
  </div>
  <MDatePickerModal v-model="birth" v-model:show="show" title="Birth date" :max="today" :year-range="[1920, 2100]" />
</template>
```

### Typing the date

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Type a date</MButton>
    <span v-if="date" class="text-body-medium text-on-surface-variant">{{ date }}</span>
  </div>
  <MDatePickerModal v-model="date" v-model:show="show" display-mode="input" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDatePickerModal.vue and https://m3ui.dev/components/inputs/mdatepickermodal
