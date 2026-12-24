---
name: swipe
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.6.1"
related: []
keywords: [swipe, testing, quick, flick, touch, default, distance, duration]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A quick flick (touch by default): `distance` px (default 120) in `duration` ms (default 80). Use `drag()` with a large `stepMs` for a slow drag that shouldn't count as a fling.

## Examples

### Swipe Disabled

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const selected = ref<string | number>('inbox')
const open = ref(false)
const sections: DrawerSection[] = [
  {
    title: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', selectedIcon: 'move_to_inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
      { value: 'trash', label: 'Trash', icon: 'delete' },
    ],
  },
]
</script>

<template>
  <div class="flex items-center gap-4">
    <MButton icon="menu" @click="open = true">Open Drawer</MButton>
    <span class="text-body-medium text-on-surface-variant">Selected: {{ selected }}</span>
  </div>
  <MNavigationDrawer
    v-model="open"
    :sections="sections"
    :selected="selected"
    :swipe-enabled="false"
    title="No swipe"
    @select="selected = $event"
  />
</template>
```

### Group and disabled

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction } from '@m3ui-vue/m3ui-vue'

const grouped = ref(true)
const disabled = ref(false)
const notes = ['Grocery list', 'Ideas for the talk', 'Book recommendations']
const noteActions: SwipeAction[] = [
  { label: 'Pin', icon: 'push_pin', color: 'secondary', side: 'start' },
  { label: 'Share', icon: 'share', color: 'primary' },
]
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <div class="flex flex-wrap gap-6">
      <MSwitch v-model="grouped" label="One open at a time" />
      <MSwitch v-model="disabled" label="Disabled" />
    </div>
    <div class="overflow-hidden rounded-xl border border-outline-variant" style="--m3-swipe-actions-content-bg: var(--color-surface-container-low)">
      <MList class="bg-surface-container-low py-0!">
        <MSwipeActions v-for="n in notes" :key="n" :actions="noteActions" :group="grouped ? 'notes' : false" :disabled="disabled">
          <MListItem :title="n" icon="description" />
        </MSwipeActions>
      </MList>
    </div>
  </div>
</template>
```
