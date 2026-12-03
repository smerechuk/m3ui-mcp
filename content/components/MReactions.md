---
name: MReactions
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.10.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MReactions }
related: [MCommentThread, MChatBubble, MChip, MEmojiSelector, MMenu]
keywords: [reactions, emoji reactions, likes, chips, emoji picker, reakcje, emoji, polubienia, reakcja]
sources:
  - "pkg:src/components/MReactions.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/backlogComponents.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:29"
  - "docs@b784151:src/pages/components/data-display/MReactions.vue"
  - "pkg:src/components/MEmojiSelector.vue:94-110"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MReactions` shows emoji reactions under a message, comment or post: a chip per emoji with its count, filled while you are one of the reactors, and a button opening quick reactions plus the full `MEmojiSelector`. Pressing a chip or picking an emoji toggles your reaction. Use `v-model` and it counts for you, or listen to `react` and update your own data. (source: pkg:src/components/MReactions.vue:2-10; lib@5999b7c:CHANGELOG.md:29)

## Usage

### When to use

- Reactions on comments (`MCommentThread` uses it), posts and chat messages. (source: pkg:src/components/MReactions.vue:3-4)
- `size="small"` (24px chips) for tight places such as chat bubbles; `medium` is 32px. (source: pkg:src/components/MReactions.vue:37-38; pkg:src/components/MReactions.vue:93)

### When not to use

- A single like/unlike toggle: use `MToggleButton`.

## Anatomy and variants

- **`Reaction`**: `emoji`, `count`, optional `reacted` (the current user reacted) and `label` (who reacted, shown as the chip's tooltip). (source: pkg:src/components/MReactions.vue:19-26)
- **Props**: `modelValue` (default `[]`), `addable` (default `true`), `quick` (one-tap emoji at the top of the picker; six by default), `readonly` (default `false`) and `size`. (source: pkg:src/components/MReactions.vue:28-45)
- **Add button**: opens an `MMenu` with the quick row and an `MEmojiSelector`; hidden with `addable="false"` or `readonly`. (source: pkg:src/components/MReactions.vue:109-137)

## Behavior

- **Toggling**: a chip toggles `reacted` and changes `count` by one; a new emoji is added with count 1; chips whose count reaches 0 are removed from the emitted value. (source: pkg:src/components/MReactions.vue:57-72; pkg:src/__tests__/backlogComponents.test.ts:102-115)
- **Events**: `update:modelValue` with the new list and `react(emoji, reacted)` with whether you now react with it. (source: pkg:src/components/MReactions.vue:8-9; pkg:src/components/MReactions.vue:47-50)
- **Picker never removes**: picking an emoji you already reacted with keeps the reaction; remove it by pressing its chip. (source: pkg:src/components/MReactions.vue:73-78)
- **Read-only**: chips are disabled and still show counts; the add button is gone. (source: pkg:src/components/MReactions.vue:35-36; pkg:src/components/MReactions.vue:58; pkg:src/__tests__/backlogComponents.test.ts:117-121)

## Accessibility

- Each chip is a button with `aria-pressed` (not set when read-only) and an `aria-label` built from the locale key `reactionCount` (`{emoji}: {count}`); the add button is labelled with `reactionAdd`. (source: pkg:src/components/MReactions.vue:79; pkg:src/components/MReactions.vue:99-100; pkg:src/components/MReactions.vue:117; pkg:src/composables/useLocale.ts:1226-1227)
- The group has `role="group"`, and keyboard focus shows a ring. (source: pkg:src/components/MReactions.vue:83; pkg:src/components/MReactions.vue:91)

## SSR / Nuxt

- Auto-imported as `<MReactions>` in Nuxt. (source: nuxt:dist/module.mjs)
- The emoji picker lives in a closed `MMenu`, so nothing browser-specific renders on the server (inferred from source: pkg:src/components/MReactions.vue:109-137).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MReactions } from '@m3ui-vue/m3ui-vue'
import type { Reaction } from '@m3ui-vue/m3ui-vue'

const reactions = ref<Reaction[]>([{ emoji: '👍', count: 3 }])
</script>

<template>
  <MReactions v-model="reactions" />
</template>
```

### Typical: tooltip labels and sending the toggle to a server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MReactions } from '@m3ui-vue/m3ui-vue'
import type { Reaction } from '@m3ui-vue/m3ui-vue'

const reactions = ref<Reaction[]>([
  { emoji: '👍', count: 12, label: 'Anna, Marek i 10 innych' },
  { emoji: '🎉', count: 1, reacted: true, label: 'Ty' },
])

async function onReact(emoji: string, reacted: boolean) {
  await fetch('/api/reactions', { method: 'POST', body: JSON.stringify({ emoji, reacted }) })
}
</script>

<template>
  <MReactions v-model="reactions" :quick="['👍', '❤️', '🎉']" @react="onReact" />
</template>
```

### Advanced: read-only small chips

```vue
<script setup lang="ts">
import { MReactions } from '@m3ui-vue/m3ui-vue'
import type { Reaction } from '@m3ui-vue/m3ui-vue'

const archived: Reaction[] = [
  { emoji: '👍', count: 4 },
  { emoji: '😂', count: 2 },
]
</script>

<template>
  <MReactions :model-value="archived" readonly size="small" />
</template>
```

## Pitfalls

- **Without `v-model` nothing changes**: the component emits a new list; with only `:model-value` the chips will not update until you store it. (source: pkg:src/components/MReactions.vue:54-72)
- **`readonly` renders disabled buttons**: every chip gets `disabled`, so it is not focusable and not reachable by keyboard, and `aria-pressed` is dropped; the chip still has its `aria-label` (locale key `reactionCount`, which carries the emoji and count). The `label` prop (who reacted) appears only in the tooltip, never in the accessible name (source: pkg:src/components/MReactions.vue:79; pkg:src/components/MReactions.vue:99-101).
- **The picker never removes a reaction**: choosing an emoji you already reacted with (from the quick row or `MEmojiSelector`) closes the menu and does nothing; only pressing the chip toggles it off (source: pkg:src/components/MReactions.vue:73-78).
- **`MEmojiSelector` inside the menu keeps its own recent emoji and skin tone** in `localStorage`, shared with any other picker on the page; it is mounted only while the menu is open, so it does not affect SSR (source: pkg:src/components/MReactions.vue:122-135; pkg:src/components/MEmojiSelector.vue:94-110).
- **Zero counts are hidden**: reactions with `count` 0 are not drawn and are dropped from the next emitted list. (source: pkg:src/components/MReactions.vue:55; pkg:src/components/MReactions.vue:71)

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MReactions.vue and https://m3ui.dev/components/data-display/mreactions
