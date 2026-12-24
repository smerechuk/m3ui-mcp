---
name: MThermostatDial
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MThermostatDial }
related: [MButtonGroup]
keywords: [thermostat, dial, inputs, smart, drag, around, ring, turn, wheel, arrow, keys, set]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MThermostatDial.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MThermostatDial.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A smart thermostat's dial: drag around the ring, turn the wheel over it or use the arrow keys to set the target temperature; the current temperature sits on the ring as a dot and under the target. Not an M3 component (a plus), built from M3 pieces: the ring is a circular slider with M3 Expressive's wavy active track, the slider's narrow handle and the 6dp gaps around it, and an `MShape` behind the number that morphs with the mode (heat, cool, auto, off), each with its own color role. Values snap to `step`; the shown position springs to it (FastSpatial of the app's motion scheme; reduced motion jumps). Numbers and the unit are formatted with Intl in the app's language. The dial is physical in right-to-left pages (clockwise is warmer, like a real knob).

## Examples

### Heat, cool, auto, off

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MThermostatDial, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, ThermostatMode } from '@m3ui-vue/m3ui-vue'

const target = ref(22)
const mode = ref<ThermostatMode>('heat')
const modes: ButtonGroupOption<ThermostatMode>[] = [
  { value: 'heat', label: 'Heat', icon: 'local_fire_department' },
  { value: 'cool', label: 'Cool', icon: 'ac_unit' },
  { value: 'auto', label: 'Auto', icon: 'hdr_auto' },
  { value: 'off', label: 'Off', icon: 'power_settings_new' },
]
// change fires once a drag ends (or after a key / wheel step): save there
function saved(v: number) { /* PUT /api/thermostat */ }
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <MThermostatDial v-model="target" :current="19.5" :mode="mode" @change="saved" />
    <MButtonGroup v-model="mode" :options="modes" variant="connected" aria-label="Mode" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MThermostatDial.vue and https://m3ui.dev/components/inputs/mthermostatdial
