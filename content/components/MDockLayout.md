---
name: MDockLayout
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDockLayout }
related: [MJsonViewer, MTree]
keywords: [dock, layout, devtools, ide-style, workspace, dockable, panels, area, split, side, above, other]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDockLayout.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MDockLayout.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An IDE-style workspace of dockable panels: the area is split side by side or one above the other (any depth, each divider draggable, MSplitter), and each part is a group of tabbed panels (MEditorTabs). Drag a tab out of its row and drop it on a group's left, right, top or bottom half to split that group, on its middle to join its tabs, or along an edge of the whole layout; a preview shows where it lands, springing between targets. Tabs reorder within a row, close (with `beforeClose` to ask first), and a group maximizes from its button, a double click on its row or a tab's menu (which also splits right / down without dragging). The whole layout is a JSON tree (v-model, see `DockNode`): save it and give it back to restore the workspace; `dockMovePanel()` and the other exported functions change it from code. Narrower than `compactWidth`, every panel goes into one tab row. Not an M3 component. Panels moved to another group are mounted again there; switching tabs within a group keeps their state.

## Examples

### A workspace

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MJsonViewer, MTree } from '@m3ui-vue/m3ui-vue'
import { ref } from 'vue'
import { MDockLayout } from '@m3ui-vue/m3ui-vue'
import type { DockNode, DockPanel } from '@m3ui-vue/m3ui-vue'

const panels: DockPanel[] = [
  { id: 'explorer', title: 'Explorer', icon: 'folder_open', closable: false },
  { id: 'app', title: 'App.vue', icon: 'code' },
  { id: 'terminal', title: 'Terminal', icon: 'terminal' },
  { id: 'layout', title: 'Layout JSON', icon: 'data_object' },
]
const layout = ref<DockNode | null>(JSON.parse(localStorage.getItem('layout') ?? 'null') ?? {
  type: 'split', direction: 'horizontal', ratio: 22,
  children: [
    { type: 'group', id: 'side', panels: ['explorer'] },
    { type: 'split', direction: 'vertical', ratio: 68, children: [
      { type: 'group', id: 'editors', panels: ['app', 'layout'] },
      { type: 'group', id: 'bottom', panels: ['terminal'] },
    ] },
  ],
})
const save = () => localStorage.setItem('layout', JSON.stringify(layout.value))
</script>

<template>
  <MDockLayout v-model="layout" v-model:maximized="maximized" :panels="panels" class="h-[600px]">
    <template #explorer><MTree :nodes="tree" /></template>
    <template #app><pre>{{ appCode }}</pre></template>
    <template #terminal><pre>{{ terminal }}</pre></template>
    <template #layout><MJsonViewer :data="layout" /></template>
    <!-- … one slot per panel id, or a default slot with { panel } -->
  </MDockLayout>
</template>
```

### Narrow: one tab row

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MDockLayout } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MDockLayout v-model="layout" :panels="panels" class="h-72">
    <template #default="{ panel }">
      <p class="p-4">{{ panel.title }}</p>
    </template>
  </MDockLayout>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MDockLayout.vue and https://m3ui.dev/components/devtools/mdocklayout
