---
name: MWeatherStrip
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MWeatherStrip }
related: [MButtonGroup]
keywords: [weather, strip, data, display, forecast, apps, hourly, scrolls, sideways, time, icon, temperature]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MWeatherStrip.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MWeatherStrip.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A forecast as weather apps show it: an hourly strip that scrolls sideways (time, icon, temperature, chance of precipitation) and a daily list whose low–high bars share one scale across the days, so a warm day sits to the end of a cold one (the colors follow the temperature, not each bar). Not an M3 component (a plus): M3 roles, type scale and shapes. Give `hours`, `days` or both. Times, weekdays and numbers are formatted with Intl in the app's language; `displayUnit` converts between °C and °F. With `selectable`, the hours are a listbox: tapping one (or the arrow keys) picks it (v-model:selected), for apps that show the picked hour elsewhere.

## Examples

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

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MWeatherStrip.vue and https://m3ui.dev/components/data-display/mweatherstrip
