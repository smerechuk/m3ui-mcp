---
name: MConnectionLayer
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MConnectionLayer }
related: [MCard, MConnectionPort, MIcon]
keywords: [connection, layer, utility, wires, between, mconnectionports, placed, anywhere, content, cards, rows, two]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MConnectionLayer.vue"
  - "docs@e5c48b9:src/pages/components/utility/MConnectionLayer.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Wires between MConnectionPorts placed anywhere in its content: cards of your own, the rows of two lists (mapping fields), a patch bay. Draws each connection (`v-model`) as an SVG wire that follows its ports when the layout changes (resizes, scrolls, content moving; `live` for ports that move by animation or transform). Drag from a port to draw a new wire: valid targets light up and the wire snaps to the nearest within `connectionRadius`. Or tap a port, or focus it and press Enter, then do the same on the other end; Escape cancels. A wire is selected by clicking or focusing it: Delete/Backspace, or its delete button, removes it (Delete on a port removes all of its wires). Not an M3 spec component; MFlow is the full node editor (zoom, pan, node dragging), built on the same port core.

## Examples

### Mapping fields

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const columns = [
  { id: 'col-name', name: 'full_name', kind: 'text', icon: 'person' },
  { id: 'col-mail', name: 'e-mail', kind: 'text', icon: 'mail' },
  { id: 'col-born', name: 'birthday', kind: 'date', icon: 'cake' },
  { id: 'col-city', name: 'city', kind: 'text', icon: 'location_city' },
]
const fields = [
  { id: 'f-name', name: 'Name', kind: 'text' },
  { id: 'f-email', name: 'Email', kind: 'text' },
  { id: 'f-birth', name: 'Date of birth', kind: 'date' },
]
const mapping = ref<PortConnection[]>([{ source: 'col-name', target: 'f-name', color: 'primary' }])
</script>

<template>
  <div class="w-full">
    <MConnectionLayer v-model="mapping" class="grid grid-cols-[1fr_2.5rem_1fr] rounded-3xl bg-surface-container-low p-4 sm:grid-cols-[1fr_6rem_1fr] sm:p-6">
      <ul class="flex flex-col gap-2">
        <li v-for="c in columns" :key="c.id" class="relative flex items-center gap-3 rounded-xl bg-surface-container-highest px-3 py-3 sm:px-4">
          <MIcon :name="c.icon" class="hidden text-on-surface-variant sm:block" />
          <span class="truncate text-body-large text-on-surface">{{ c.name }}</span>
          <MConnectionPort :id="c.id" type="source" :kind="c.kind" :label="c.name" group="csv" />
        </li>
      </ul>
      <div />
      <ul class="flex flex-col gap-2">
        <li v-for="f in fields" :key="f.id" class="relative flex items-center gap-3 rounded-xl bg-secondary-container px-3 py-3 sm:px-4">
          <MConnectionPort :id="f.id" type="target" :kind="f.kind" :max="1" :label="f.name" group="contact" />
          <span class="truncate text-body-large text-on-secondary-container">{{ f.name }}</span>
          <span class="ms-auto hidden text-label-small text-on-secondary-container/70 sm:inline">{{ f.kind }}</span>
        </li>
      </ul>
    </MConnectionLayer>
    <p class="mt-3 text-body-medium text-on-surface-variant">{{ mapping.length }} of {{ fields.length }} fields mapped</p>
  </div>
</template>
```

### Cards of your own

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const blocks = [
  { id: 'trigger', title: 'New order', text: 'When a customer checks out', icon: 'shopping_bag', in: false, out: true },
  { id: 'filter', title: 'Over $100', text: 'Only big orders go on', icon: 'filter_alt', in: true, out: true },
  { id: 'notify', title: 'Ping #sales', text: 'Post the order to the team', icon: 'campaign', in: true, out: false },
]
const links = ref<PortConnection[]>([{ source: 'trigger:out', target: 'filter:in' }])
</script>

<template>
  <MConnectionLayer v-model="links" route="smoothstep" class="flex flex-wrap items-center justify-center gap-x-16 gap-y-10 rounded-3xl bg-surface-container p-8">
    <!-- overflow-visible!: MCard clips its content, and the ports sit half outside it -->
    <MCard v-for="b in blocks" :key="b.id" variant="elevated" class="relative w-52 overflow-visible! p-4">
      <MConnectionPort v-if="b.in" :id="`${b.id}:in`" type="target" :label="`${b.title} input`" />
      <div class="flex items-center gap-2">
        <MIcon :name="b.icon" class="text-primary" />
        <span class="text-title-medium">{{ b.title }}</span>
      </div>
      <p class="mt-1 text-body-small text-on-surface-variant">{{ b.text }}</p>
      <MConnectionPort v-if="b.out" :id="`${b.id}:out`" type="source" :label="`${b.title} output`" />
    </MCard>
  </MConnectionLayer>
</template>
```

### Drawing wires yourself

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MConnectionLayer, MConnectionPort, type PortConnection } from '@m3ui-vue/m3ui-vue'

const links = ref<PortConnection[]>([
  { source: 'Sensor:out', target: 'Gateway:in', color: 'primary' },
  { source: 'Gateway:out', target: 'Cloud:in', color: 'tertiary' },
])

// In the component's <style scoped>:
// .flowing { animation: flow 1s linear infinite; }
// @keyframes flow { to { stroke-dashoffset: -14; } }
// @media (prefers-reduced-motion: reduce) { .flowing { animation: none; } }
</script>

<template>
  <MConnectionLayer v-model="links" class="flex w-full justify-between gap-4 rounded-3xl bg-surface-container-low p-4 sm:p-10">
    <MCard v-for="n in ['Sensor', 'Gateway', 'Cloud']" :key="n" variant="filled" class="relative overflow-visible! px-3 py-4 sm:px-6">
      <MConnectionPort v-if="n !== 'Sensor'" :id="`${n}:in`" type="target" :label="n" />
      <span class="text-title-medium">{{ n }}</span>
      <MConnectionPort v-if="n !== 'Cloud'" :id="`${n}:out`" type="source" :label="n" />
    </MCard>
    <template #wire="{ path, color, selected }">
      <path :d="path" fill="none" :style="{ stroke: color }" :stroke-width="selected ? 4 : 3" stroke-dasharray="8 6" class="flowing" />
      <circle r="4" class="fill-primary motion-reduce:hidden">
        <animateMotion :path="path" dur="2s" repeatCount="indefinite" />
      </circle>
    </template>
  </MConnectionLayer>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MConnectionLayer.vue and https://m3ui.dev/components/utility/mconnectionlayer
