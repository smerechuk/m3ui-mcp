---
name: MCascader
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCascader }
related: []
keywords: [cascader, inputs, cascading, select, nested, options, picked, level, column, per, side, country]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCascader.vue"
  - "docs@e5c48b9:src/pages/components/inputs/MCascader.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A cascading select: nested options picked level by level, one column per level side by side (country, then province, then city), like Ant Design's or Element's Cascader. Not an M3 component (M3 has no cascader): a plus built from M3 pieces, the select family's field, menu look and modal list, with M3's shared-axis slide between levels where they're shown one at a time. v-model is the path of values (`['ar', 'caba', 'palermo']`), or only the last one with `emit-path="false"` (then values should be unique across the tree: the first option with the value wins). With `multiple` it's an array of those, by `checkStrategy`. The docked list shows the levels as columns: the open option of each column (the active path) is highlighted, and an option with children has a chevron toward its column. Where the columns don't fit (a compact window, under 600px; see `levels`) and in `mode="modal"`, it shows one level at a time with a back row, sliding between levels as MMenu's push submenus do (swipe right to go back on touch). Your `class`, `style` and `data-*` go on the field's box; every other attribute (`id`, `aria-*`, native listeners like `@keydown`) goes on the trigger. Keyboard (a combobox whose popup is one listbox per level, the focus staying on the field with aria-activedescendant): Up/Down move in the column and show the active option's children in the next one, Right (Enter on a branch) opens the next column and moves into it (loading it first with `loadOptions`), Left goes back to the parent column; right to left the columns and the arrows are mirrored. Home/End, PageUp/PageDown, typing jumps to an option, Enter picks a leaf (with `changeOnSelect` also a branch), Space checks in a multiple choice, Escape closes. With a search box, the arrows move through the matching paths. Why listboxes and not a tree: on screen every level is its own list, and a WAI-ARIA tree reads its children right after their parent, which the columns don't do (the children of "Argentina" sit in another column after every country). Each column is a `listbox` named after the option it opened, and each option says whether it's selected (single: the active path; multiple: `aria-checked`, `mixed` for a partly checked branch).

## Examples

### Path

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const basic = ref<CascaderModel>(['ar', 'caba', 'palermo'])
const places: CascaderOption[] = [
  {
    value: 'ar', label: 'Argentina', icon: 'flag', children: [
      { value: 'caba', label: 'CABA', children: [{ value: 'palermo', label: 'Palermo' }, { value: 'recoleta', label: 'Recoleta' }, { value: 'belgrano', label: 'Belgrano' }] },
      { value: 'cba', label: 'Córdoba', children: [{ value: 'capital', label: 'Capital' }, { value: 'carlos-paz', label: 'Villa Carlos Paz' }] },
      { value: 'mza', label: 'Mendoza', disabled: true, children: [{ value: 'godoy', label: 'Godoy Cruz' }] },
    ],
  },
  {
    value: 'uy', label: 'Uruguay', icon: 'flag', children: [
      { value: 'mvd', label: 'Montevideo', children: [{ value: 'pocitos', label: 'Pocitos' }, { value: 'carrasco', label: 'Carrasco' }] },
      { value: 'pde', label: 'Punta del Este' },
    ],
  },
  { value: 'cl', label: 'Chile', icon: 'flag', children: [{ value: 'scl', label: 'Santiago' }, { value: 'vap', label: 'Valparaíso' }] },
]
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <MCascader v-model="basic" :options="places" label="Neighborhood" leading-icon="location_on" clearable />
    <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(basic) }}</code>
  </div>
</template>
```

### emitPath and changeOnSelect

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const lastOnly = ref<CascaderModel>(null)
const anyLevel = ref<CascaderModel>('uy')
const places: CascaderOption[] = [
  {
    value: 'ar', label: 'Argentina', icon: 'flag', children: [
      { value: 'caba', label: 'CABA', children: [{ value: 'palermo', label: 'Palermo' }, { value: 'recoleta', label: 'Recoleta' }, { value: 'belgrano', label: 'Belgrano' }] },
      { value: 'cba', label: 'Córdoba', children: [{ value: 'capital', label: 'Capital' }, { value: 'carlos-paz', label: 'Villa Carlos Paz' }] },
      { value: 'mza', label: 'Mendoza', disabled: true, children: [{ value: 'godoy', label: 'Godoy Cruz' }] },
    ],
  },
  {
    value: 'uy', label: 'Uruguay', icon: 'flag', children: [
      { value: 'mvd', label: 'Montevideo', children: [{ value: 'pocitos', label: 'Pocitos' }, { value: 'carrasco', label: 'Carrasco' }] },
      { value: 'pde', label: 'Punta del Este' },
    ],
  },
  { value: 'cl', label: 'Chile', icon: 'flag', children: [{ value: 'scl', label: 'Santiago' }, { value: 'vap', label: 'Valparaíso' }] },
]
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <MCascader v-model="lastOnly" :options="places" label="City (value only)" :emit-path="false" :show-all-levels="false" />
      <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(lastOnly) }}</code>
    </div>
    <div class="flex flex-col gap-2">
      <MCascader v-model="anyLevel" :options="places" label="Region (any level)" variant="outlined" :emit-path="false" change-on-select separator=" › " />
      <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(anyLevel) }}</code>
    </div>
  </div>
</template>
```

### Hover to open

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const hovered = ref<CascaderModel>(null)
const places: CascaderOption[] = [
  {
    value: 'ar', label: 'Argentina', icon: 'flag', children: [
      { value: 'caba', label: 'CABA', children: [{ value: 'palermo', label: 'Palermo' }, { value: 'recoleta', label: 'Recoleta' }, { value: 'belgrano', label: 'Belgrano' }] },
      { value: 'cba', label: 'Córdoba', children: [{ value: 'capital', label: 'Capital' }, { value: 'carlos-paz', label: 'Villa Carlos Paz' }] },
      { value: 'mza', label: 'Mendoza', disabled: true, children: [{ value: 'godoy', label: 'Godoy Cruz' }] },
    ],
  },
  {
    value: 'uy', label: 'Uruguay', icon: 'flag', children: [
      { value: 'mvd', label: 'Montevideo', children: [{ value: 'pocitos', label: 'Pocitos' }, { value: 'carrasco', label: 'Carrasco' }] },
      { value: 'pde', label: 'Punta del Este' },
    ],
  },
  { value: 'cl', label: 'Chile', icon: 'flag', children: [{ value: 'scl', label: 'Santiago' }, { value: 'vap', label: 'Valparaíso' }] },
]
</script>

<template>
  <MCascader v-model="hovered" :options="places" label="Hover to open" expand-trigger="hover" class="w-full max-w-md" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MCascader.vue and https://m3ui.dev/components/inputs/mcascader
