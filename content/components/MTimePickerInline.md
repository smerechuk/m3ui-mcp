---
name: MTimePickerInline
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimePickerInline }
related: [MCard]
keywords: [time, picker, inline, inputs, page, compose, timepicker, clock, dial, timeinput, typed, hour]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTimePickerInline.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MTimePickerInline.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

M3's time picker inline, on the page: Compose's `TimePicker` (the clock dial), `TimeInput` (typed hour and minute) and `TimeScroll` (wheels) as composables, without a dialog, a headline or OK / Cancel. The value follows every change (v-model, HH:MM 24-hour), as Compose's TimePickerState. MTimePicker (docked or `mode="modal"`) shows the same picker in a dialog or a dropdown. `toggle` adds the keyboard toggle: with `mode="scroll"` it's Compose's uncontained form (`TimeScroll(toggle = …)` and `TimeInput(toggle = …)`, taller fields and a side column with AM / PM and the toggle); with the dial it sits under the dial.

## Examples

### Clock dial

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('09:30')
const time24 = ref<string | null>('18:45')
</script>

<template>
  <div class="flex flex-wrap justify-center gap-6">
    <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
      <MTimePickerInline v-model="time" />
      <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time }}</strong></p>
    </MCard>
    <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
      <MTimePickerInline v-model="time24" use24h />
      <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time24 }}</strong></p>
    </MCard>
  </div>
</template>
```

### Keyboard input

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('07:15')
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <MTimePickerInline v-model="time" display-mode="input" />
    <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time }}</strong></p>
  </div>
</template>
```

### Uncontained scroll with a toggle

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('06:30')
const display = ref<'picker' | 'input'>('picker')
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <MTimePickerInline v-model="time" v-model:display-mode="display" mode="scroll" toggle vibrant />
    <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time }}</strong> ({{ display }})</p>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MTimePickerInline.vue and https://m3ui.dev/components/inputs/mtimepickerinline
