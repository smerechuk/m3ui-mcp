---
name: MConnectionPort
category: flow
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MConnectionPort }
related: [MCard, MConnectionLayer, MIcon]
keywords: [connection, port, undocumented, point, wires, connect, anywhere, inside, mconnectionlayer, card, end, list]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MConnectionPort.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A point wires connect to, anywhere inside an MConnectionLayer: on a card, at the end of a list row, on a patch bay. Drag from it to a compatible port to draw a wire, or tap/press Enter on it and then on the other end. Sits centered on a side of its nearest positioned ancestor (`position`), or in the text flow with `inline`. MFlowHandle is the same port for MFlow nodes.

## Examples

### Rules and events

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const locked = ['Published-in']
const steps = ref<PortConnection[]>([{ source: 'Draft-out', target: 'Review-in' }])
const log = ref<string[]>([])
const notLocked = (c: PortConnection) => !locked.includes(c.target)
</script>

<template>
  <div class="w-full">
    <MConnectionLayer
      v-model="steps"
      route="step"
      :is-valid-connection="notLocked"
      class="grid grid-cols-2 gap-x-12 gap-y-6 rounded-3xl bg-surface-container p-6 sm:flex sm:gap-12 sm:p-8"
      @connect="(c) => log.unshift(`Connected ${c.source} → ${c.target}`)"
      @disconnect="(c) => log.unshift(`Removed ${c.source} → ${c.target}`)"
    >
      <div v-for="s in ['Draft', 'Review', 'Approved', 'Published']" :key="s" class="relative flex items-center gap-1 rounded-2xl bg-surface px-5 py-3 text-label-large">
        <MConnectionPort :id="`${s}-in`" type="target" :label="`${s} in`" :max="1" />
        {{ s }}
        <MIcon v-if="locked.includes(`${s}-in`)" name="lock" :size="18" class="text-on-surface-variant" />
        <MConnectionPort :id="`${s}-out`" type="source" :label="`${s} out`" :max="1" />
      </div>
    </MConnectionLayer>
    <ul class="mt-4 text-body-small text-on-surface-variant">
      <li v-for="(l, i) in log.slice(0, 4)" :key="i">{{ l }}</li>
    </ul>
  </div>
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

## Demo

- No docs page of its own.
