---
name: MTreeSelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTreeSelect }
related: [MButton]
keywords: [tree, select, inputs, field, whose, options, pick, node, check, several, tri-state, parents]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTreeSelect.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MTreeSelect.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A select field whose options are a tree: pick one node, or check several with tri-state parents. Not an M3 component (M3 has no tree select): a plus built from M3 pieces, the select family's field and dropdown (the Expressive menu look, the modal list) with MTree's expand/collapse motion inside. Your `class`, `style` and `data-*` go on the field's box; every other attribute (`id`, `aria-*`, native listeners like `@keydown`) goes on the trigger. Keyboard (WAI-ARIA tree inside a combobox): Up/Down move, Right expands a closed branch or goes to its first child, Left collapses an open branch or goes to the parent, Home/End, typing jumps to a node, Enter (Space without a search box) selects the node or checks it. With a search box, Left/Right move its caret until an arrow has made a node active.

## Examples

### Single choice

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const single = ref<string | number | null>('frontend')
const leafOnly = ref<string | number | null>(null)
const departments: TreeSelectItem[] = [
  {
    value: 'eng', label: 'Engineering', icon: 'code', children: [
      { value: 'web', label: 'Web', children: [{ value: 'frontend', label: 'Frontend' }, { value: 'backend', label: 'Backend' }] },
      { value: 'mobile', label: 'Mobile', children: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }] },
      { value: 'infra', label: 'Infrastructure', disabled: true },
    ],
  },
  {
    value: 'design', label: 'Design', icon: 'palette', children: [
      { value: 'product', label: 'Product design' },
      { value: 'brand', label: 'Brand' },
    ],
  },
  {
    value: 'ops', label: 'Operations', icon: 'settings', children: [
      { value: 'finance', label: 'Finance' },
      { value: 'legal', label: 'Legal' },
      { value: 'people', label: 'People' },
    ],
  },
]
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MTreeSelect v-model="single" :items="departments" label="Team" leading-icon="groups" clearable />
    <MTreeSelect v-model="leafOnly" :items="departments" label="Team (leaves only)" variant="outlined" leaf-only />
  </div>
</template>
```

### Multiple + checkStrategy

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTreeSelect, MButton, type TreeSelectItem, type TreeSelectCheckStrategy } from '@m3ui-vue/m3ui-vue'

const strategy = ref<TreeSelectCheckStrategy>('child')
const strategies: TreeSelectCheckStrategy[] = ['child', 'parent', 'all']
const team = ref<(string | number)[]>(['frontend', 'backend', 'brand'])
const departments: TreeSelectItem[] = [
  {
    value: 'eng', label: 'Engineering', icon: 'code', children: [
      { value: 'web', label: 'Web', children: [{ value: 'frontend', label: 'Frontend' }, { value: 'backend', label: 'Backend' }] },
      { value: 'mobile', label: 'Mobile', children: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }] },
      { value: 'infra', label: 'Infrastructure', disabled: true },
    ],
  },
  {
    value: 'design', label: 'Design', icon: 'palette', children: [
      { value: 'product', label: 'Product design' },
      { value: 'brand', label: 'Brand' },
    ],
  },
  {
    value: 'ops', label: 'Operations', icon: 'settings', children: [
      { value: 'finance', label: 'Finance' },
      { value: 'legal', label: 'Legal' },
      { value: 'people', label: 'People' },
    ],
  },
]
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap gap-2">
      <MButton v-for="s in strategies" :key="s" :variant="strategy === s ? 'filled' : 'outlined'" size="sm" @click="strategy = s">{{ s }}</MButton>
    </div>
    <MTreeSelect v-model="team" :items="departments" :check-strategy="strategy" label="Teams" multiple clearable default-expand-all />
    <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(team) }}</code>
  </div>
</template>
```

### Searchable

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const searched = ref<(string | number)[]>([])
const expanded = ref<(string | number)[]>([])
const departments: TreeSelectItem[] = [
  {
    value: 'eng', label: 'Engineering', icon: 'code', children: [
      { value: 'web', label: 'Web', children: [{ value: 'frontend', label: 'Frontend' }, { value: 'backend', label: 'Backend' }] },
      { value: 'mobile', label: 'Mobile', children: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }] },
      { value: 'infra', label: 'Infrastructure', disabled: true },
    ],
  },
  {
    value: 'design', label: 'Design', icon: 'palette', children: [
      { value: 'product', label: 'Product design' },
      { value: 'brand', label: 'Brand' },
    ],
  },
  {
    value: 'ops', label: 'Operations', icon: 'settings', children: [
      { value: 'finance', label: 'Finance' },
      { value: 'legal', label: 'Legal' },
      { value: 'people', label: 'People' },
    ],
  },
]
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MTreeSelect v-model="searched" v-model:expanded="expanded" :items="departments" label="Search teams" multiple searchable />
    <p class="text-body-small text-on-surface-variant">Expanded: {{ JSON.stringify(expanded) }}</p>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MTreeSelect.vue and https://m3ui.dev/components/inputs/mtreeselect
