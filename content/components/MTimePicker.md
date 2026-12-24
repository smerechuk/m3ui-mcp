---
name: MTimePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimePicker }
related: [MTimePickerModal, MTimeScroll, MDatePicker, MScrollField]
keywords: [time picker, hour minute, clock input, dropdown time, schedule]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTimePicker.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MTimePicker.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A time field whose picker opens under it: M3's time picker (clock dial, with a keyboard toggle to typed hour and minute; or scroll wheels with `picker="scroll"`), the same content as MTimePickerModal, which `mode="modal"` opens instead.

## Examples

### Time Picker

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MTimePicker v-model="time" label="Time (24h)" />
    <MTimePicker v-model="time" label="Time (12h)" :use24h="false" />
  </div>
</template>
```

### Variants & Label Position

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)
</script>

<template>
  <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
    <MTimePicker v-model="time" label="Filled" variant="filled" />
    <MTimePicker v-model="time" label="Filled tonal" variant="filled" tonal />
    <MTimePicker v-model="time" label="Outlined tonal" tonal />
    <MTimePicker v-model="time" label="Above" label-position="above" />
    <MTimePicker v-model="time" label="Centered" label-alignment="center" />
  </div>
</template>
```

### Tonal (Expressive)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string | null>(null)
</script>

<template>
  <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
    <MTimePicker v-model="tonalSel" label="Label" tonal />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MTimePicker.vue and https://m3ui.dev/components/inputs/mtimepicker
