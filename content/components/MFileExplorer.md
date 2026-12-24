---
name: MFileExplorer
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFileExplorer }
related: []
keywords: [file, explorer, devtools, manager, view, folder, tree, beside, open, content, list, name]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFileExplorer.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MFileExplorer.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A file manager view: a folder tree beside the open folder's content as a list (name, modified, size, kind; sortable columns) or a grid of tiles, breadcrumbs and an up button above, file-type icons and colors from the extension (`fileTypeIcon()`), multi-select (Ctrl/⌘-click, Shift-click, Shift+arrows, Ctrl+A), rename in place, a context menu (open, rename, delete, new folder and your own `actions`) and dragging items onto a folder (in the content, the tree or the breadcrumbs) to move them; with a mouse or pen, touch long-presses open the menu. The tree hides and columns drop out as the component narrows. It changes nothing by itself: renames, moves, deletes and new folders are events, so update `files` (and call `rename(id)` to start naming a folder you just added). Not an M3 component. Keyboard: in the content, arrows move (in two dimensions in the grid), Shift extends the selection, Ctrl+Space toggles, typing a letter jumps to the next name starting with it, Enter opens, Backspace or Alt+↑ goes up, F2 renames, Delete deletes.

## Examples

### A project

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { MFileExplorer } from '@m3ui-vue/m3ui-vue'
import type { FileEntry } from '@m3ui-vue/m3ui-vue'

const files = ref<FileEntry[]>(await api.get('/files'))
const explorer = ref()

async function onCreateFolder(parent) {
  const folder = await api.post('/folders', { parent, name: 'New folder' })
  files.value = insert(files.value, parent, [folder]) // your tree update
  await nextTick()
  explorer.value.rename(folder.id) // start naming it in place
}
</script>

<template>
  <MFileExplorer
    ref="explorer"
    v-model:path="path"
    v-model:view="view"
    v-model:selected="selected"
    :files="files"
    root-label="pocket"
    class="h-[520px]"
    @rename="onRename"
    @move="onMove"
    @delete="onDelete"
    @create-folder="onCreateFolder"
  />
</template>
```

### Photos as a grid, read only

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MFileExplorer } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MFileExplorer v-model:selected="selected" :files="photos" view="grid" :tree="false" :editable="false" root-label="Trip 2026" class="h-96" @open="(f) => (opened = f.name)" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MFileExplorer.vue and https://m3ui.dev/components/devtools/mfileexplorer
