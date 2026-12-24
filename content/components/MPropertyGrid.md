---
name: MPropertyGrid
category: editors
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPropertyGrid }
related: []
keywords: [property, grid, editors, editor, gets]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPropertyGrid.vue"
  - "docs@e5c48b9:src/pages/components/editors/MPropertyGrid.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The editor a property gets.

## Examples

### Design-tool inspector

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

const defaults = {
  position: { x: 40, y: 30 }, size: { w: 160, h: 100 }, rotation: 0, radius: 12,
  fill: '#6750a4', opacity: 1, stroke: '#1d1b20', strokeWidth: 0, shadow: false, blur: 8,
}
const shape = ref({ ...defaults, position: { x: 60, y: 40 }, rotation: 8, radius: 24, fill: '#7d5260', strokeWidth: 2 })

const schema: PropertyField[] = [
  { key: 'position', label: 'Position', type: 'vector', components: ['x', 'y'], group: 'Layout' },
  { key: 'size', label: 'Size', type: 'vector', components: ['w', 'h'], min: 1, group: 'Layout' },
  { key: 'rotation', label: 'Rotation', type: 'slider', min: -180, max: 180, unit: '°', group: 'Layout' },
  { key: 'radius', label: 'Radius', type: 'number', min: 0, unit: 'px', group: 'Layout' },
  { key: 'fill', label: 'Fill', type: 'color', group: 'Appearance' },
  { key: 'opacity', label: 'Opacity', type: 'slider', min: 0, max: 1, step: 0.05, group: 'Appearance' },
  { key: 'strokeWidth', label: 'Stroke', type: 'number', min: 0, unit: 'px', group: 'Appearance' },
  // Only while there's a stroke
  { key: 'stroke', label: 'Stroke color', type: 'color', group: 'Appearance', hidden: (m) => !m.strokeWidth },
  { key: 'shadow', label: 'Shadow', type: 'boolean', group: 'Effects' },
  { key: 'blur', label: 'Blur', type: 'number', min: 0, unit: 'px', group: 'Effects', disabled: (m) => !m.shadow },
]
</script>

<template>
  <div class="flex w-full flex-wrap items-start gap-4">
    <svg viewBox="0 0 320 220" class="min-w-60 flex-1 rounded-lg bg-surface-container-low">
      <rect
        :x="shape.position.x" :y="shape.position.y"
        :width="shape.size.w" :height="shape.size.h"
        :rx="shape.radius" :fill="shape.fill" :opacity="shape.opacity"
        :stroke="shape.stroke" :stroke-width="shape.strokeWidth"
        :transform="`rotate(${shape.rotation} ${shape.position.x + shape.size.w / 2} ${shape.position.y + shape.size.h / 2})`"
        :style="shape.shadow ? { filter: `drop-shadow(0 4px ${shape.blur}px rgb(0 0 0 / .35))` } : undefined"
      />
    </svg>
    <MPropertyGrid
      v-model="shape"
      :schema="schema"
      :defaults="defaults"
      density="compact"
      :label-width="84"
      class="w-96 max-w-full rounded-lg bg-surface-container p-2"
    />
  </div>
</template>
```

### Inferred from a plain object

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPropertyGrid } from '@m3ui-vue/m3ui-vue'

// No schema: strings, numbers, booleans, #colors, YYYY-MM-DD dates, { width, height } vectors,
// nested objects (collapsible sections) and arrays (add / remove / reorder) are read off the object
const event = ref({
  title: 'Launch party',
  guests: 42,
  outdoor: true,
  accent: '#00677f',
  date: '2026-12-31',
  venue: { name: 'Rooftop', floor: 9, size: { width: 20, height: 12 } },
  tags: ['music', 'food'],
})
</script>

<template>
  <!-- variant / tonal: the fields' look (outlined by default; tonal = M3 Expressive) -->
  <MPropertyGrid v-model="event" variant="outlined" tonal class="w-full max-w-lg" />
  <pre class="...">{{ JSON.stringify(event, null, 2) }}</pre>
</template>
```

### Readonly inspector

```vue
<script setup lang="ts">
import { MPropertyGrid } from '@m3ui-vue/m3ui-vue'

// Readonly: values as text (numbers, booleans, null and colors styled by type), nested data as collapsible sections
const request = {
  id: 'req_8f2a91',
  method: 'POST',
  status: 201,
  ok: true,
  durationMs: 184.6,
  cached: null,
  headers: { 'content-type': 'application/json', 'x-request-id': '8f2a91c4' },
  body: { user: { name: 'Ana Ruiz', roles: ['admin', 'editor'], color: '#386a20' }, retries: 0 },
}
</script>

<template>
  <MPropertyGrid
    :model-value="request"
    readonly
    density="compact"
    :collapsed="['headers']"
    class="w-full max-w-md rounded-lg bg-surface-container-low p-2 font-mono"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/editors/MPropertyGrid.vue and https://m3ui.dev/components/editors/mpropertygrid
