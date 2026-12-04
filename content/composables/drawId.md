---
name: drawId
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [eraseAt, MDrawCanvas, useDrawing, strokePath]
keywords: [id, unique id, item id, generate id, stroke id, drawing item, identifier, identyfikator, unikalny id, nowy element, id rysunku, generator identyfikatorów, rysowanie]
sources:
  - "pkg:src/composables/drawGeometry.ts:10-24"
  - "pkg:src/composables/drawGeometry.ts:52-53"
  - "pkg:src/composables/drawGeometry.ts:305"
  - "pkg:src/components/MDrawCanvas.vue:414"
  - "pkg:src/components/MDrawCanvas.vue:566"
  - "lib@63e26b0:CHANGELOG.md:417"
  - "docs@a6d865f:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Returns a short unique-enough id (`d` + time in base 36 + a counter) for a new drawing item. The canvas uses it for every stroke, shape and text it creates, and `eraseAt` for the pieces of a cut stroke (source: pkg:src/composables/drawGeometry.ts:52-53; pkg:src/components/MDrawCanvas.vue:414; pkg:src/composables/drawGeometry.ts:305).

## Usage

- Use it whenever you build `DrawItem` objects yourself (imports, templates, tests, stamps), so ids look like and do not clash with canvas-made ones. Every `DrawItem` needs an `id` (source: pkg:src/composables/drawGeometry.ts:10-12).
- It takes no arguments and returns a `string`.
- Ids only need to be unique inside one drawing: the selection is a list of ids, and `undo` drops from it the ids that no longer exist (the history itself keeps whole snapshots of `items`, not ids) (source: pkg:src/components/MDrawCanvas.vue:135-150).
- It is not a database key: for rows in Supabase generate your own UUID for the document and keep `drawId` values inside its JSON.

## Returns

A string like `dm3x9k2a0`: the letter `d`, `Date.now().toString(36)`, then a module-level counter in base 36 (source: pkg:src/composables/drawGeometry.ts:52-53).

## Lifecycle and SSR

Pure apart from a module-level counter, no DOM. Safe on the server, but the counter is per module instance: separate server and browser bundles, or several tabs, do not share it (inferred from source: pkg:src/composables/drawGeometry.ts:52). Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: nuxt:dist/module.mjs:63-70).

## Behavior

- Unique inside one JS runtime: the counter grows with each call, so two calls in the same millisecond differ (source: pkg:src/composables/drawGeometry.ts:53).
- Across runtimes (two tabs, a server and a browser) collisions are possible only when both generate the same time and counter value; unlikely, but not impossible (inferred from source: pkg:src/composables/drawGeometry.ts:53).
- Ids are not ordered strictly by creation across runtimes, and they leak the creation time in base 36.
- The first piece of an erased stroke keeps the original id; the other pieces call `drawId()` (source: pkg:src/composables/drawGeometry.ts:305).
- Ids from imported drawings are kept as they are; the function never checks for duplicates (inferred from source: pkg:src/composables/drawGeometry.ts:53).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { drawId } from '@m3ui-vue/m3ui-vue/draw'

const id = drawId()
</script>

<template>
  <code>{{ id }}</code>
</template>
```

### Typical: add a text label to a drawing

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { drawId, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })

function addLabel() {
  items.value = [...items.value, { id: drawId(), type: 'text', at: [40, 40], text: 'Uszkodzenie', size: 20, color: '#b3261e' }]
}
</script>

<template>
  <MButton variant="tonal" icon="title" @click="addLabel">Dodaj opis</MButton>
</template>
```

### Advanced: duplicate the selection with fresh ids

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { drawId, transformItem, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })
const selection = defineModel<string[]>('selection', { default: () => [] })

function duplicate() {
  const picked = new Set(selection.value)
  // a copy offset by 16 units; a new id for each so the history and the selection stay consistent
  const copies = items.value.filter((i) => picked.has(i.id)).map((i) => ({ ...transformItem(i, { dx: 16, dy: 16 }), id: drawId() }))
  items.value = [...items.value, ...copies]
  selection.value = copies.map((c) => c.id)
}
</script>

<template>
  <MButton variant="text" icon="content_copy" :disabled="!selection.length" @click="duplicate">Duplikuj</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { drawId } from '@m3ui-vue/m3ui-vue/draw'

// create ids in handlers, not during render, so server and client markup stay equal
const ids = ref<string[]>([])
function more() {
  ids.value.push(drawId())
}
</script>

<template>
  <button type="button" @click="more">{{ ids.length }}</button>
</template>
```

## Pitfalls

- Do not call it while rendering on the server and again on the client for the same element: the values differ and cause a hydration mismatch. Create ids in event handlers or after mount.
- Two items with the same `id` break selection, moving, scaling and deleting the selection (they go by id); when you merge drawings from different sources, re-id on import.
- It is not a UUID and carries no secrecy: do not use it as an access token or a database primary key.
- `eraseAt` also creates ids: after erasing, the count of items can grow and the new ids are not known in advance (source: pkg:src/composables/drawGeometry.ts:305).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@63e26b0:CHANGELOG.md:417).
