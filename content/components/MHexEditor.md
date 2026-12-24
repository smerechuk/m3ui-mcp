---
name: MHexEditor
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MHexEditor }
related: [MButton]
keywords: [hex, editor, devtools, binary, data, offset, gutter, bytes, same, ascii, side, selection]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MHexEditor.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MHexEditor.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A hex editor for binary data: an offset gutter, the bytes in hex and the same bytes as ASCII side by side, with one selection shown in both panes. Type hex digits in the hex pane to overwrite a byte nibble by nibble, or characters in the ASCII pane; edited bytes are marked, and every edit emits a new `Uint8Array` (v-model). Bytes can be grouped (2, 4 or 8 per group), rows hold 16 bytes (or fewer as the component narrows, with `bytes-per-row="auto"`), and only the rows on screen render, so megabytes scroll smoothly. The toolbar jumps to an offset (`0x1F0`, `1F0h` or decimal) and toggles the data inspector, a panel reading the bytes at the cursor as int8 … int64, floats, binary and UTF-8, little or big endian (the exported `inspectBytes()`). Not an M3 component. Keyboard: the grid takes focus; arrows move the cursor (Shift extends the selection), Page Up/Down, Home/End (row), Ctrl+Home/End (whole data), Tab / Shift+Tab switch between the hex and ASCII panes, Ctrl+A selects all, Ctrl+C copies the selection (as hex in the hex pane, as text in the ASCII pane), Ctrl+G goes to the offset field.

## Examples

### Inspecting a PNG

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MHexEditor, MButton } from '@m3ui-vue/m3ui-vue'

const png = ref(new Uint8Array(await (await fetch('/sunset.png')).arrayBuffer()))
const selection = ref({ start: 16, end: 23 })
const edits = ref(0)

function download() {
  const url = URL.createObjectURL(new Blob([png.value], { type: 'image/png' }))
  Object.assign(document.createElement('a'), { href: url, download: 'sunset.png' }).click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MHexEditor
    v-model="png"
    v-model:selection="selection"
    :group="group"
    :readonly="readonly"
    inspector
    class="h-[460px]"
    @edit="edits++"
  >
    <template #toolbar>
      <MButton variant="text" icon="download" @click="download">Save</MButton>
    </template>
  </MHexEditor>
</template>
```

### A megabyte in a narrow column

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MHexEditor } from '@m3ui-vue/m3ui-vue'
const big = ref(new Uint8Array(1 << 20))
</script>

<template>
  <MHexEditor v-model="big" bytes-per-row="auto" offset-format="decimal" :uppercase="false" class="h-96" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MHexEditor.vue and https://m3ui.dev/components/devtools/mhexeditor
