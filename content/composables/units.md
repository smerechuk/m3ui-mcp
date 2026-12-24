---
name: units
kind: constant
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.1.3"
related: []
keywords: [units, math, every, unit]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every unit, by id.

## Examples

### Units

```vue
<script setup lang="ts">
import { MCountdown } from '@m3ui-vue/m3ui-vue'

const hold = new Date(Date.now() + 52 * 3_600_000 + 15 * 60_000)
</script>

<template>
  <MCountdown :to="hold" :units="['hours', 'minutes']" size="lg" />
</template>
```

### Daily ranges on one scale

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MWeatherStrip, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { WeatherDay } from '@m3ui-vue/m3ui-vue'

const days: WeatherDay[] = [
  { date: new Date('2026-12-12'), icon: 'partly_cloudy_day', condition: 'Partly cloudy', min: 12, max: 24, precip: 20 },
  { date: new Date('2026-12-13'), icon: 'rainy', condition: 'Rain', min: 14, max: 19, precip: 80 },
  // …
]
// Temperatures are given in °C (unit) and shown in °F on demand
const unit = ref<'celsius' | 'fahrenheit'>('celsius')
const units = [{ value: 'celsius', label: '°C' }, { value: 'fahrenheit', label: '°F' }]
</script>

<template>
  <MButtonGroup v-model="unit" :options="units" variant="connected" size="xs" aria-label="Units" />
  <MWeatherStrip :days="days" :current="17" :display-unit="unit" />
</template>
```
