---
name: fileTypeIcon
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [file, type, icon, color, name, folder, open]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/fileIcons.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The icon and color for a file name, or for a folder (`folder`, open or not)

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
