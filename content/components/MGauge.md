---
name: MGauge
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGauge }
related: [MButton]
keywords: [gauge, data, display, value, scale, dashboards, engineering, uis, arc, default, semicircle, speedometer]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MGauge.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MGauge.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A value on a scale, for dashboards and engineering UIs: an arc (240° by default), a semicircle speedometer, a full ring, a horizontal or vertical bar (a thermometer with `bulb`), or signal-strength bars. Not an M3 spec component (a plus): it's built from M3's progress indicators, so the indicator, the tonal track, the 4dp gap between them, the round caps and the stop indicator match `MCircleProgressBar` / `MProgressBar`, and colors are M3 roles. Colored `ranges` either tint the indicator by the range the value is in, or split the track into colored segments. Optional needle, major/minor ticks with labels, a formatted value (Intl, the app's language) in the center, and the library's spring (DefaultSpatial of the app's motion scheme) when the value changes; reduced motion jumps. Arcs and needles stay physical in right-to-left pages (like charts); a horizontal bar fills from the start side. Assistive technology gets `role="meter"` with the value, its bounds and a text (value, unit, range label).

## Examples

### Arc with thresholds

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGauge, MButton } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const temps: GaugeRange[] = [
  { to: 60, color: 'success', label: 'Normal' },
  { to: 85, color: 'warning', label: 'Hot' },
  { color: 'error', label: 'Critical' },
]
const cpu = ref(48)
</script>

<template>
  <div class="flex flex-wrap items-center gap-8">
    <MGauge :value="cpu" :ranges="temps" :ticks="5" :minor-ticks="3" unit="°C" label="CPU" />
    <MGauge :value="cpu" :ranges="temps" rangeDisplay="track" :size="160" unit="°C" label="CPU" />
    <MButton variant="tonal" icon="local_fire_department" @click="cpu = Math.round(20 + Math.random() * 80)">New reading</MButton>
  </div>
</template>
```

### Speedometer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGauge, MButton } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const speed = ref(72)
const zones: GaugeRange[] = [{ to: 120, color: 'primary' }, { to: 180, color: 'warning' }, { color: 'error' }]
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <MGauge
      :value="speed" :max="240" variant="semicircle" indicator="needle"
      :ranges="zones" rangeDisplay="track" :ticks="8" :minor-ticks="1"
      unit="km/h" label="Speed" :size="260" motionScheme="expressive"
    />
    <div class="flex gap-2">
      <MButton variant="tonal" icon="remove" @click="speed = Math.max(0, speed - 40)">Brake</MButton>
      <MButton icon="add" @click="speed = Math.min(240, speed + 40)">Accelerate</MButton>
    </div>
  </div>
</template>
```

### Shapes

```vue
<script setup lang="ts">
import { MGauge } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex flex-wrap items-end justify-center gap-10">
    <MGauge :value="64" indicator="both" :ticks="4" label="Arc + needle" :size="180" />
    <MGauge :value="30" variant="semicircle" unit="%" label="Battery" color="tertiary" :size="180" />
    <MGauge :value="7400" :max="10000" variant="full" label="Steps" :size="160" />
    <MGauge :value="62" variant="arc" :start-angle="-135" :sweep="270" wavy label="Wavy" :size="160" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MGauge.vue and https://m3ui.dev/components/data-display/mgauge
