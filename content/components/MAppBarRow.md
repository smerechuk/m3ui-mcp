---
name: MAppBarRow
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAppBarRow }
related: [MIconButton, MToolbar, MTopAppBar]
keywords: [app, bar, row, navigation, actions, collapses, what, doesn, fit, overflow, menu, expressive]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAppBarRow.vue"
  - "docs@e5c48b9:src/pages/components/navigation/MAppBarRow.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A row of app bar actions that collapses what doesn't fit into a ⋮ overflow menu (M3 Expressive `AppBarRow`). Put it in an app bar's or toolbar's actions slot. Items show in order as icon buttons with a tooltip while they fit (and up to `maxItemCount`); the rest go into the menu, by label. Its width is what the bar leaves it: inside a box that sizes to its content (a floating toolbar), give that box a width or a max-width.

## Examples

### Adaptive actions

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTopAppBar, MIconButton, MAppBarRow, type AppBarRowItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const starred = ref(false)
const pinned = ref(true)
const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach', onClick: () => toast.show('Attach') },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'push_pin', label: 'Pin', checked: pinned.value, onCheckedChange: (v) => (pinned.value = v) },
  { icon: 'archive', label: 'Archive', onClick: () => toast.show('Archive') },
  { icon: 'mark_email_unread', label: 'Mark as unread', onClick: () => toast.show('Mark as unread') },
  { icon: 'delete', label: 'Delete', onClick: () => toast.show('Delete') },
])
</script>

<template>
  <div class="w-full">
    <div class="overflow-hidden rounded-xl border border-outline-variant" style="resize: horizontal; width: 520px; min-width: 220px; max-width: 100%">
      <MTopAppBar title="Inbox">
        <template #navigation><MIconButton icon="arrow_back" label="Back" /></template>
        <template #actions><MAppBarRow :items="actions" /></template>
      </MTopAppBar>
    </div>
    <p class="mt-2 text-body-small text-on-surface-variant">Drag the frame's bottom-right corner to resize it.</p>
  </div>
</template>
```

### Max item count

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTopAppBar, MAppBarRow, type AppBarRowItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const starred = ref(false)
const pinned = ref(true)
const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach', onClick: () => toast.show('Attach') },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'push_pin', label: 'Pin', checked: pinned.value, onCheckedChange: (v) => (pinned.value = v) },
  { icon: 'archive', label: 'Archive', onClick: () => toast.show('Archive') },
  { icon: 'mark_email_unread', label: 'Mark as unread', onClick: () => toast.show('Mark as unread') },
  { icon: 'delete', label: 'Delete', onClick: () => toast.show('Delete') },
])
</script>

<template>
  <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
    <MTopAppBar title="Inbox">
      <template #actions><MAppBarRow :items="actions" :max-item-count="3" /></template>
    </MTopAppBar>
  </div>
</template>
```

### In a floating toolbar

```vue
<script setup lang="ts">
import { MToolbar, MAppBarRow, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const formatting: AppBarRowItem[] = [
  { icon: 'format_bold', label: 'Bold' },
  { icon: 'format_italic', label: 'Italic' },
  { icon: 'format_underlined', label: 'Underline' },
  { icon: 'format_list_bulleted', label: 'Bulleted list' },
  { icon: 'link', label: 'Insert link' },
  { icon: 'image', label: 'Insert image' },
]
</script>

<template>
  <MToolbar variant="floating">
    <MAppBarRow :items="formatting" style="max-width: 200px" />
  </MToolbar>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MAppBarRow.vue and https://m3ui.dev/components/navigation/mappbarrow
