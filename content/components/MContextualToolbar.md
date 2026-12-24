---
name: MContextualToolbar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MContextualToolbar }
related: [MDivider, MIconButton, MTextField]
keywords: [contextual, toolbar, navigation, floating, appears, next, what, acts, editor, formatting, bubble, text]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MContextualToolbar.vue"
  - "docs@e5c48b9:src/pages/components/navigation/MContextualToolbar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A floating toolbar that appears next to what it acts on, like an editor's formatting bubble: a text selection (`target="selection"`, opening by itself when text is selected inside `container`), an element (a selected card, an image) or a rectangle. It's an MToolbar (floating) teleported above the page, centered on its target and placed above it (`placement`), flipping to the other side when there's no room, and following it as the page scrolls. Clicking its controls doesn't take the text selection or the focus away; the keyboard reaches it with Alt+F10 (`shortcut`), moves through it with the arrow keys, and Escape closes it and gives the focus back. Not an M3 spec component: built from M3's floating toolbar.

## Examples

### Formatting bubble

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MContextualToolbar, MDivider, MIconButton } from '@m3ui-vue/m3ui-vue'

const note = ref<HTMLElement | null>(null)
const open = ref(false)
const format = (command: string) => document.execCommand(command)
</script>

<template>
  <div class="mx-auto w-full max-w-xl rounded-3xl bg-surface-container-low p-6">
    <p class="mb-2 text-label-large text-on-surface-variant">Trip notes · Lisbon</p>
    <div
      ref="note"
      contenteditable="true"
      class="min-h-40 rounded-xl p-3 text-body-large text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      Day one: tram 28 up to Graça before the crowds, then pastéis de nata at the bakery on Rua Augusta.
      Sunset from the Miradouro da Senhora do Monte — bring a jacket, the wind picks up after seven.
    </div>
    <MContextualToolbar v-model:open="open" target="selection" :container="note">
      <MIconButton icon="format_bold" label="Bold" @click="format('bold')" />
      <MIconButton icon="format_italic" label="Italic" @click="format('italic')" />
      <MIconButton icon="format_underlined" label="Underline" @click="format('underline')" />
      <MIconButton icon="strikethrough_s" label="Strikethrough" @click="format('strikeThrough')" />
      <MDivider vertical class="mx-1 h-6" />
      <MIconButton icon="format_clear" label="Clear formatting" @click="format('removeFormat')" />
    </MContextualToolbar>
  </div>
</template>
```

### Actions from a list, with overflow

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MContextualToolbar, MTextField, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const draft = ref('Thanks for the quick turnaround on the Q3 report. Could you double-check the churn numbers in section 2 before Friday?')
const wrap = ref<HTMLElement | null>(null)
const open = ref(false)
const last = ref('')
const actions: AppBarRowItem[] = [
  { icon: 'content_copy', label: 'Copy', onClick: () => (last.value = 'Copy') },
  { icon: 'format_quote', label: 'Quote', onClick: () => (last.value = 'Quote') },
  { icon: 'translate', label: 'Translate', onClick: () => (last.value = 'Translate') },
  { icon: 'auto_awesome', label: 'Rewrite', onClick: () => (last.value = 'Rewrite') },
  { icon: 'travel_explore', label: 'Search the web', onClick: () => (last.value = 'Search the web') },
  { icon: 'flag', label: 'Report', onClick: () => (last.value = 'Report') },
]
</script>

<template>
  <div ref="wrap" class="mx-auto w-full max-w-xl">
    <MTextField v-model="draft" label="Reply" multiline :rows="5" />
    <MContextualToolbar
      v-model:open="open"
      target="selection"
      :container="wrap"
      :items="actions"
      :max-item-count="4"
      color="primary"
    />
    <p class="mt-3 text-body-medium text-on-surface-variant">Last action: {{ last || '—' }}</p>
  </div>
</template>
```

### Over a selected item

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MContextualToolbar, MIconButton } from '@m3ui-vue/m3ui-vue'

const url = (id: string) => `https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop&q=70`
const photos = ref([
  { id: 1, src: url('1506905925346-21bda4d32df4'), alt: 'Mountain lake at dawn' },
  { id: 2, src: url('1507525428034-b723cf961d3e'), alt: 'Beach at sunset' },
  { id: 3, src: url('1519681393784-d120267933ba'), alt: 'Snowy peaks under the stars' },
  { id: 4, src: url('1472214103451-9374bd1c798e'), alt: 'Green valley' },
  { id: 5, src: url('1518791841217-8f162f1e1131'), alt: 'A cat looking up' },
])
const refs = reactive<Record<number, HTMLElement>>({})
const selected = ref<number | null>(null)
const open = ref(false)
const favs = reactive(new Set<number>())

function select(id: number) {
  selected.value = id
  open.value = true
}
function toggleFav(on: boolean) {
  if (selected.value == null) return
  if (on) favs.add(selected.value)
  else favs.delete(selected.value)
}
function remove(close: () => void) {
  photos.value = photos.value.filter((p) => p.id !== selected.value)
  close()
  selected.value = null
}
</script>

<template>
  <div class="grid w-full grid-cols-3 gap-2 sm:grid-cols-5">
    <button
      v-for="photo in photos"
      :key="photo.id"
      :ref="(el) => (refs[photo.id] = el as HTMLElement)"
      class="aspect-square overflow-hidden rounded-2xl outline-3 outline-offset-2"
      :class="open && selected === photo.id ? 'outline-primary' : 'outline-transparent'"
      :aria-pressed="open && selected === photo.id"
      @click="select(photo.id)"
    >
      <img :src="photo.src" :alt="photo.alt" class="size-full object-cover" />
    </button>
  </div>
  <MContextualToolbar v-model:open="open" :target="selected != null ? refs[selected] : null" placement="bottom">
    <template #default="{ close }">
      <MIconButton icon="favorite" label="Favorite" :checked="selected != null && favs.has(selected)" @update:checked="toggleFav" />
      <MIconButton icon="share" label="Share" />
      <MIconButton icon="edit" label="Edit" />
      <MIconButton icon="delete" label="Delete" @click="remove(close)" />
    </template>
  </MContextualToolbar>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MContextualToolbar.vue and https://m3ui.dev/components/navigation/mcontextualtoolbar
