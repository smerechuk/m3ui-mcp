---
name: MSwipeActions
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSwipeActions }
related: [MButton, MIcon, MList, MListItem, MSwitch]
keywords: [swipe, actions, utility, row, content, reveals, swiped, sideways, archive, delete, buttons, behind]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSwipeActions.vue"
  - "docs@e5c48b9:src/pages/components/utility/MSwipeActions.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A row (or any content) that reveals actions when swiped sideways, like the archive / delete buttons behind a message in Gmail or iOS Mail. The row snaps open to show the actions of the side it was swiped from; with `fullSwipe`, dragging further commits the first action of that side (it stretches to fill the row first). Only one row of a `group` is open at a time; an open row closes on a tap outside it or when its scroll container scrolls. Not an M3 component: M3 lists don't define swipe actions (the nearest, Compose's `SwipeToDismissBox`, is `MSwipeToDismiss`). This is a plus built from M3 pieces: role container colors, `label-medium` type, the Standard `DefaultSpatial` spring (carrying the finger's velocity), AnchoredDraggable's settling rules (the closest anchor, or the next one for a fling over 125px/s) and state layers. Keyboard and assistive tech: the action buttons are real buttons after the content in the tab and reading order, so nothing needs a swipe. Focusing one opens its side; Escape closes the row and returns focus to the content.

## Examples

### Both sides, several actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MIcon, MButton } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction, SwipeActionsSide } from '@m3ui-vue/m3ui-vue'

interface Thread { id: number; from: string; subject: string; unread: boolean; flagged: boolean }
const threads = ref<Thread[]>([/* … */])
const openRow = ref<SwipeActionsSide | null>(null)
const log = ref('')

// Listed from the outer edge inward: Trash sits at the row's end edge
function threadActions(t: Thread): SwipeAction[] {
  return [
    { label: t.unread ? 'Read' : 'Unread', icon: t.unread ? 'drafts' : 'mark_email_unread', color: 'primary', side: 'start', onClick: () => { t.unread = !t.unread } },
    { label: 'Trash', icon: 'delete', color: 'error', onClick: () => { log.value = `Trash “${t.subject}”` } },
    { label: t.flagged ? 'Unflag' : 'Flag', icon: 'flag', color: 'warning', onClick: () => { t.flagged = !t.flagged } },
    { label: 'More', icon: 'more_horiz', color: 'surface-container-highest', onClick: () => { log.value = `More on “${t.subject}”` } },
  ]
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div class="overflow-hidden rounded-xl border border-outline-variant">
      <MList class="py-0!">
        <MSwipeActions
          v-for="(t, i) in threads"
          :key="t.id"
          :actions="threadActions(t)"
          v-bind="i === 0 ? { open: openRow, 'onUpdate:open': (v) => (openRow = v) } : {}"
        >
          <MListItem
            :title="t.from"
            :subtitle="t.subject"
            :avatar-name="t.from"
            :class="t.unread ? 'font-semibold' : ''"
          >
            <template #trailing>
              <MIcon v-if="t.flagged" name="flag" class="text-warning" />
            </template>
          </MListItem>
        </MSwipeActions>
      </MList>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-body-medium text-on-surface-variant">First row (v-model:open = {{ openRow ?? 'null' }}):</span>
      <MButton variant="tonal" @click="openRow = 'start'">Open start</MButton>
      <MButton variant="tonal" @click="openRow = 'end'">Open end</MButton>
      <MButton variant="text" @click="openRow = null">Close</MButton>
    </div>
    <p class="text-body-small text-on-surface-variant">{{ log }}</p>
  </div>
</template>
```

### Custom slot content

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeActions, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

interface Song { id: number; title: string; artist: string; liked: boolean }
const songs = ref<Song[]>([/* … */])
const queued = ref<string[]>([])
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div class="overflow-hidden rounded-xl border border-outline-variant">
      <MSwipeActions v-for="s in songs" :key="s.id" full-swipe="start" @full-swipe="queued.unshift(s.title)">
        <template #start-actions="{ progress, armed }">
          <div
            class="flex items-center gap-2 px-5 text-label-large transition-colors"
            :class="armed ? 'bg-primary text-on-primary' : 'bg-primary-container text-on-primary-container'"
          >
            <MIcon name="queue_music" :style="{ transform: `scale(${0.6 + Math.min(progress, 1) * 0.4})` }" />
            {{ armed ? 'Release to queue' : 'Queue' }}
          </div>
        </template>
        <template #end-actions="{ close }">
          <div class="flex items-center gap-1 bg-surface-container-highest px-2">
            <MButton variant="text" :icon="s.liked ? 'favorite' : 'favorite_border'" @click="s.liked = !s.liked; close()">
              {{ s.liked ? 'Liked' : 'Like' }}
            </MButton>
          </div>
        </template>
        <div class="flex items-center gap-4 px-4 py-3">
          <div class="grid size-10 place-items-center rounded-md bg-tertiary-container text-on-tertiary-container">
            <MIcon name="music_note" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-body-large">{{ s.title }}</p>
            <p class="truncate text-body-medium text-on-surface-variant">{{ s.artist }}</p>
          </div>
          <MIcon v-if="s.liked" name="favorite" filled class="text-error" />
        </div>
      </MSwipeActions>
    </div>
    <p class="text-body-small text-on-surface-variant">Queue: {{ queued.join(', ') || 'empty' }}</p>
  </div>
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

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MSwipeActions.vue and https://m3ui.dev/components/utility/mswipeactions
