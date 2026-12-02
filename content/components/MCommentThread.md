---
name: MCommentThread
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.10.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCommentThread }
related: [MReactions, MAvatarGroup, MChatBubble, MMentionField, MAvatar]
keywords: [comments, comment thread, replies, discussion, mentions, reactions, komentarze, odpowiedzi, dyskusja, wątek, wzmianki]
sources:
  - "pkg:src/components/MCommentThread.vue"
  - "pkg:src/components/_commentThread.ts"
  - "pkg:src/components/MReactions.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/backlogComponents.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:28"
  - "docs@b784151:src/pages/components/data-display/MCommentThread.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCommentThread` renders a comment section: comments with nested replies along a thread line, a box for a new comment, Reply, emoji reactions (`MReactions`) and, on your own comments, Edit and Delete. It does not change your data: it emits what the user did and you update `comments`. It is not an M3 spec component. (source: pkg:src/components/MCommentThread.vue:2-14; lib@5999b7c:CHANGELOG.md:28)

## Usage

### When to use

- Discussion under an order, a ticket or a document, with replies, edits and reactions. (source: pkg:src/components/MCommentThread.vue:2-8)
- Mentions (typed with `@`) in the boxes through `mentionSources` (see `MMentionField`); mentions stand out in the text. (source: pkg:src/components/MCommentThread.vue:5-7; pkg:src/components/MCommentThread.vue:36-37; pkg:src/__tests__/backlogComponents.test.ts:141)

### When not to use

- Two-party chat with delivery status: use `MChatBubble`.
- A flat list of events without replying: use `MTimeline` or `MList`.

## Anatomy and variants

- **Data**: `comments` is an array of `CommentItem`, oldest first, each with `id`, `author` (`CommentAuthor`: `name`, optional `avatar` photo URL), `text`, `createdAt` (Date, ISO string or timestamp), optional `edited`, `replies`, `reactions` and `mine`. (source: pkg:src/components/_commentThread.ts:7-27; pkg:src/components/MCommentThread.vue:24-25)
- **Composer position (`composer`)**: `'top'` (default), `'bottom'` or `false` for none. (source: pkg:src/components/MCommentThread.vue:26-27; pkg:src/components/MCommentThread.vue:40; pkg:src/components/MCommentThread.vue:90-106)
- **Reply nesting**: `maxDepth` (default 3) levels indent, deeper ones stay at the last level; `repliesShown` (default 2) replies show without asking, more collapse behind "View N replies". (source: pkg:src/components/MCommentThread.vue:28-31; pkg:src/components/MCommentThread.vue:40)
- **Toggles**: `replies` (Reply button) and `reactions` (emoji reactions) are on by default. (source: pkg:src/components/MCommentThread.vue:32-35; pkg:src/components/MCommentThread.vue:40)

## Behavior

- **Events**: `comment(text)`, `reply(comment, text)`, `edit(comment, text)`, `delete(comment)` and `react(comment, reactions)`; the last carries the comment's new reactions to store. (source: pkg:src/components/MCommentThread.vue:9-13; pkg:src/components/MCommentThread.vue:42-48)
- **Who may edit and delete**: comments marked `mine`, unless `canEdit(comment)` is given. (source: pkg:src/components/MCommentThread.vue:38-39; pkg:src/components/MCommentThread.vue:77)
- **Relative time**: times show as "3 minutes ago" or "yesterday" in the app's language through `Intl.RelativeTimeFormat`; past a week a date is shown. (source: pkg:src/components/MCommentThread.vue:54-66)
- **Reply and edit boxes**: one reply box and one edit box are open at a time (`replyTo`, `editing` state). (source: pkg:src/components/MCommentThread.vue:51-52; pkg:src/components/MCommentThread.vue:75-76)
- **Keyboard**: Ctrl+Enter in the composer sends the comment. (source: pkg:src/__tests__/backlogComponents.test.ts:157-162)

## Accessibility

- **Texts come from locale keys** `commentPlaceholder`, `commentReplyTo` (`{name}`), `commentReply`, `commentEdit`, `commentDelete`, `commentSave`, `commentSend`, `commentEdited`, `commentActions`, `commentShowReply`, `commentShowReplies` (`{count}`) and `commentHideReplies`, so they follow the app's language. (source: pkg:src/composables/useLocale.ts:354-368; pkg:src/composables/useLocale.ts:1214-1225)
- **Reactions** inside comments come from `MReactions`, with the labels `reactionAdd` and `reactionCount`. (source: pkg:src/composables/useLocale.ts:369-371; pkg:src/composables/useLocale.ts:1226-1227)

## SSR / Nuxt

- Auto-imported as `<MCommentThread>` in Nuxt. (source: nuxt:dist/module.mjs)
- Relative times read `Date.now()` in the component, so a server-rendered time may differ from the client's by the time of hydration (inferred from source: pkg:src/components/MCommentThread.vue:54-66).
- **Hydration mismatch.** Relative labels are computed during render from `Date.now()` and `new Date()` with `Intl` in the host time zone, and the file has no timer: labels change only when the thread re-renders. A server render and the first client render can differ across a minute or hour boundary, or when the server time zone differs from the browser's (labels older than a week use `toLocaleDateString`) (source: pkg:src/components/MCommentThread.vue:54-66).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCommentThread } from '@m3ui-vue/m3ui-vue'
import type { CommentItem } from '@m3ui-vue/m3ui-vue'

const comments = ref<CommentItem[]>([
  { id: 1, author: { name: 'Anna Kowalska' }, text: 'Paleta 12 jest gotowa do wysyłki.', createdAt: new Date(Date.now() - 5 * 60_000) },
])
</script>

<template>
  <MCommentThread :comments="comments" />
</template>
```

### Typical: you own the data, the thread emits what happened

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCommentThread } from '@m3ui-vue/m3ui-vue'
import type { CommentItem } from '@m3ui-vue/m3ui-vue'

const me = { name: 'Marek Nowak' }
const comments = ref<CommentItem[]>([
  {
    id: 1,
    author: { name: 'Anna Kowalska' },
    text: 'Sprawdź proszę komplet etykiet.',
    createdAt: new Date(Date.now() - 3_600_000),
    replies: [{ id: 2, author: me, text: 'Sprawdzone.', createdAt: new Date(), mine: true }],
  },
])
let nextId = 3

function add(text: string) {
  comments.value.push({ id: nextId++, author: me, text, createdAt: new Date(), mine: true })
}
function reply(parent: CommentItem, text: string) {
  parent.replies = [...(parent.replies ?? []), { id: nextId++, author: me, text, createdAt: new Date(), mine: true }]
}
function edit(comment: CommentItem, text: string) {
  comment.text = text
  comment.edited = true
}
function remove(comment: CommentItem) {
  comments.value = comments.value.filter((c) => c.id !== comment.id)
}
</script>

<template>
  <MCommentThread
    :comments="comments"
    composer="bottom"
    @comment="add"
    @reply="reply"
    @edit="edit"
    @delete="remove"
  />
</template>
```

### Advanced: store reactions, custom edit rights and mentions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCommentThread } from '@m3ui-vue/m3ui-vue'
import type { CommentItem, Reaction } from '@m3ui-vue/m3ui-vue'

const isAdmin = ref(true)
const comments = ref<CommentItem[]>([
  {
    id: 'c1',
    author: { name: 'Anna Kowalska' },
    text: 'Dzięki @Marek, mamy komplet.',
    createdAt: new Date(Date.now() - 86_400_000),
    reactions: [{ emoji: '👍', count: 2, reacted: true }],
  },
])

function onReact(comment: CommentItem, reactions: Reaction[]) {
  comment.reactions = reactions
}
</script>

<template>
  <MCommentThread
    :comments="comments"
    :max-depth="2"
    :replies-shown="1"
    :can-edit="() => isAdmin"
    :mention-sources="[{ trigger: '@', items: [{ id: 'marek', label: 'Marek' }] }]"
    @react="onReact"
  />
</template>
```

## Pitfalls

- **Nothing changes by itself**: a new comment, edit, delete or reaction only shows once you update `comments`. (source: pkg:src/components/MCommentThread.vue:6-8; pkg:src/components/MCommentThread.vue:95-106)
- **Edit and Delete only on `mine`**: set `mine: true` on the current user's comments or pass `canEdit`. (source: pkg:src/components/_commentThread.ts:25-26; pkg:src/components/MCommentThread.vue:77)
- **`comments` order**: pass them oldest first; the thread does not sort. (source: pkg:src/components/MCommentThread.vue:24-25; pkg:src/components/MCommentThread.vue:97-99)

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MCommentThread.vue and https://m3ui.dev/components/data-display/mcommentthread
