---
name: MEditorTabs
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MEditorTabs }
related: [MButton]
keywords: [editor, tabs, devtools, ide, per, open, file, dot, unsaved, changes, turns, close]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MEditorTabs.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MEditorTabs.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Tabs for an editor or IDE: one per open file, with a dot for unsaved changes that turns into the close button on hover, pinned tabs kept compact at the start, drag to reorder (a long press first on touch; pinned tabs stay among pinned ones), middle-click to close, a context menu (close, close others, close to the right, close saved, pin) and a ⋮ menu listing every tab when they overflow the row, which scrolls sideways (the wheel scrolls it too) and keeps the active tab in view. With `detachable`, dragging a tab out of the row emits `tabDragOut` (MDockLayout docks it elsewhere). Closing only emits `close`: remove the tab yourself (ask to save first if it's dirty). Not an M3 component. Keyboard: the row is a tablist; ←/→, Home/End move between tabs, Enter or Space opens one, Delete closes it, Ctrl+Shift+←/→ moves it; Ctrl+Tab / Ctrl+Shift+Tab and Ctrl+Page Down/Up cycle the active tab from anywhere inside the component (browsers keep Ctrl+Tab for themselves, desktop shells like Electron don't; the exposed `next()` and `prev()` let you bind your own keys).

## Examples

### A small editor

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MEditorTabs, fileTypeIcon, useConfirm } from '@m3ui-vue/m3ui-vue'
import type { EditorTab } from '@m3ui-vue/m3ui-vue'

const tab = (label: string, extra = {}): EditorTab => {
  const { icon, color } = fileTypeIcon(label)
  return { id: label, label, icon, iconColor: color, ...extra }
}
const tabs = ref([tab('README.md', { pinned: true }), tab('App.vue'), tab('NoteList.vue'), tab('store.ts')])
const active = ref('NoteList.vue')
const { confirm } = useConfirm()

async function close(t: EditorTab) {
  if (t.dirty && !(await confirm({ title: `Close ${t.label}?`, message: 'Unsaved changes will be lost.', danger: true }))) return
  const i = tabs.value.indexOf(t)
  tabs.value = tabs.value.filter((x) => x !== t)
  if (active.value === t.id) active.value = tabs.value[Math.min(i, tabs.value.length - 1)]?.id
}
</script>

<template>
  <MEditorTabs v-model="active" v-model:tabs="tabs" addable @close="close" @add="add" />
  <textarea :value="text[active]" @input="edit(active, $event.target.value)" />
</template>
```

### Twenty files in a narrow window

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MButton, MEditorTabs } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MEditorTabs ref="editorTabs" v-model="active" v-model:tabs="many" @close="(t) => (many = many.filter((x) => x !== t))" />
  <MButton icon="chevron_left" @click="editorTabs.prev()">Previous</MButton>
  <MButton icon="chevron_right" @click="editorTabs.next()">Next</MButton>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MEditorTabs.vue and https://m3ui.dev/components/devtools/meditortabs
