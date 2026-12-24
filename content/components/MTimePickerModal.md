---
name: MTimePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimePickerModal }
related: [MTimePicker, MTimeScroll, MDatePickerModal, MDialog]
keywords: [time picker modal, clock dial, scroll time picker, keyboard time input, am pm]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTimePickerModal.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MTimePickerModal.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

**Deprecated since 2.0.0: use MTimePicker with `mode="modal"`, or MTimePickerInline inside an MDialog. Kept working until it is removed in a later major.** A modal, centered time picker with a clock dial (or, with `mode="scroll"`, M3 Expressive's scroll wheels from MTimeScroll) and a keyboard input mode. Supports AM/PM toggle and 24h format. Its content is shared with MTimePicker's dropdown panel (_MTimePickerContent). Like Compose's TimePickerDialog it can open straight on the keyboard input (`displayMode="input"`), and lays the dial beside the time fields (`layout="horizontal"`, or `"auto"` on a landscape viewport).

## Examples

### Time Picker Modal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>(null)
const show24 = ref(false)
const time24 = ref<string | null>(null)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-4">
      <MButton @click="show = true">Pick time (12h)</MButton>
      <span v-if="time" class="text-body-medium text-on-surface-variant">{{ time }}</span>
    </div>
    <div class="flex items-center gap-4">
      <MButton @click="show24 = true">Pick time (24h)</MButton>
      <span v-if="time24" class="text-body-medium text-on-surface-variant">{{ time24 }}</span>
    </div>
  </div>
  <MTimePickerModal v-model="time" v-model:show="show" />
  <MTimePickerModal v-model="time24" v-model:show="show24" use24h />
</template>
```

### Scroll mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('07:30')
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Pick time (scroll)</MButton>
    <span v-if="time" class="text-body-medium text-on-surface-variant">{{ time }}</span>
  </div>
  <MTimePickerModal v-model="time" v-model:show="show" mode="scroll" />
</template>
```

### Vibrant

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('18:45')
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton @click="show = true">Pick time (vibrant)</MButton>
    <span v-if="time" class="text-body-medium text-on-surface-variant">{{ time }}</span>
  </div>
  <MTimePickerModal v-model="time" v-model:show="show" vibrant />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MTimePickerModal.vue and https://m3ui.dev/components/inputs/mtimepickermodal
