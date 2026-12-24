---
name: MDeviceTile
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDeviceTile }
related: []
keywords: [device, tile, inputs, smart-home, light, plug, lock, thermostat, camera, whole, "off", switch]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDeviceTile.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MDeviceTile.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A smart-home device tile (a light, a plug, a lock, a thermostat, a camera…): the whole tile is an on/off switch, with the device's icon, name and status. Not an M3 component (a plus), built from M3 pieces: off it sits on surface-container-high, on it fills with the color's container, and the tile's corners and the shape behind the icon morph on the Expressive fast spatial spring (reduced motion jumps). Two sizes: `small` (a row, 72dp tall) and `large` (a card, with room for a level slider such as brightness and for extra content). No width of its own: it fills its grid cell or flex item.

## Examples

### Small tiles in a grid

```vue
<script setup lang="ts">
import { reactive } from 'vue'
import { MDeviceTile } from '@m3ui-vue/m3ui-vue'

const home = reactive({ lamp: true, plug: false, door: true, camera: true, fan: false, tv: false })
</script>

<template>
  <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
    <MDeviceTile v-model="home.lamp" type="light" label="Desk lamp" />
    <MDeviceTile v-model="home.plug" type="plug" label="Kettle" />
    <MDeviceTile v-model="home.door" type="lock" label="Front door" />
    <MDeviceTile v-model="home.camera" type="camera" label="Garden" :status="home.camera ? 'Recording' : 'Paused'" />
    <MDeviceTile v-model="home.fan" type="fan" label="Bedroom fan" color="tertiary" />
    <MDeviceTile v-model="home.tv" type="tv" label="Living room TV" color="secondary" />
  </div>
</template>
```

### Large tiles with a level

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDeviceTile } from '@m3ui-vue/m3ui-vue'

const ceiling = ref(true)
const ceilingLevel = ref(70)
const speaker = ref(false)
const volume = ref(35)
const blinds = ref(true)
</script>

<template>
  <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3">
    <MDeviceTile v-model="ceiling" v-model:level="ceilingLevel" type="light" label="Ceiling light" size="large" />
    <MDeviceTile v-model="speaker" v-model:level="volume" type="speaker" label="Kitchen speaker" size="large" color="tertiary" />
    <MDeviceTile v-model="blinds" type="blinds" label="Blinds" size="large" :status="blinds ? 'Closed' : 'Open'">
      <span class="text-body-small opacity-80">Opens at 7:30 AM</span>
    </MDeviceTile>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MDeviceTile.vue and https://m3ui.dev/components/inputs/mdevicetile
