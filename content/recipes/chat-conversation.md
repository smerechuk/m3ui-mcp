---
id: chat-conversation
title: "Chat conversation: message bubbles, relative time, composer with emoji"
devices: [phone, tablet, desktop]
components: [MChatBubble, MRelativeTime, MTextField, MIconButton, MEmojiSelector, MTopAppBar]
composables: []
guidelines: [accessibility, layout-adaptive]
keywords: [chat, messages, messenger, conversation, chat bubble, composer, send message, emoji, relative time, typing indicator, scroll to bottom, support chat]
sources:
  - "pkg:src/components/MChatBubble.vue:1-8"
  - "pkg:src/components/MChatBubble.vue:14-40"
  - "pkg:src/components/MRelativeTime.vue:1-6"
  - "pkg:src/components/MRelativeTime.vue:24"
  - "pkg:src/components/MRelativeTime.vue:73"
  - "pkg:src/components/MEmojiSelector.vue:117"
  - "pkg:src/components/MTextField.vue:19-67"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a conversation between people (support chat, a message thread on an order, a team chat): messages in bubbles, mine on the right, a composer at the bottom, the newest message always in view.

Do not use it for a log of system events (use a list or `MTimeline`) or for comments under a document, where a flat list with names reads better.

## Components

- `MChatBubble`: one message. `text` or the default slot for custom content, `side` (`left` received, `right` sent), `sender` and `avatar` (initials, left side only), `time` (a plain string such as "10:32"), `status` (`sent`, `delivered`, `read`; right side only), `tail`, `color`, `maxWidth`, and `typing` (`text` or `audio`) for the "is typing" bubble (source: pkg:src/components/MChatBubble.vue:14-40).
- `MRelativeTime`: a `<time>` element with "5 minut temu" that updates itself, formatted by `Intl.RelativeTimeFormat` in the app's language or `locale`; hovering shows the full date (source: pkg:src/components/MRelativeTime.vue:1-6; pkg:src/components/MRelativeTime.vue:73). Use it for the separators between groups of messages; the bubble's own `time` stays a short clock time.
- `MTextField` with `multiline`, `autoGrow`, `rows: 1` and `maxRows` as the composer; it exposes `inputEl`, `focus` and `setSelectionRange`, which inserting an emoji at the caret needs (source: pkg:src/components/MTextField.vue:19-67).
- `MEmojiSelector` emits `select` with the emoji; it renders inline, so open it in a panel above the composer (source: pkg:src/components/MEmojiSelector.vue:117).
- `MIconButton` for the emoji and send buttons, `MTopAppBar` for the other person's name.

## M3 guideline

Keep the composer fixed at the bottom and the list scrolling above it; the newest message is at the bottom and stays in view when a message arrives or is sent. Every icon-only button needs a `label` (its accessible name). Group consecutive messages from the same person: one avatar and one tail per group, not per bubble.

## Code

### Conversation with time separators, emoji and Enter to send

```vue
<script setup lang="ts">
import { nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { MChatBubble, MEmojiSelector, MIconButton, MRelativeTime, MTextField, MTopAppBar } from '@m3ui-vue/m3ui-vue'

interface Message { id: number, mine: boolean, text: string, at: number, status?: 'sent' | 'delivered' | 'read' }

const MIN = 60_000
const start = Date.now()
const messages = ref<Message[]>([
  { id: 1, mine: false, text: 'Paleta 12 czeka na rampie 2.', at: start - 95 * MIN },
  { id: 2, mine: false, text: 'Dasz radę ją przyjąć przed 14:00?', at: start - 94 * MIN },
  { id: 3, mine: true, text: 'Tak, już jadę.', at: start - 90 * MIN, status: 'read' },
  { id: 4, mine: false, text: 'Dzięki! Karton 4 ma uszkodzony róg.', at: start - 3 * MIN },
])

const draft = ref('')
const emojiOpen = ref(false)
const list = useTemplateRef<HTMLElement>('list')
const composer = useTemplateRef<InstanceType<typeof MTextField>>('composer')
const clock = new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' })

// A separator with the relative time before the first message and after a pause of 10 minutes or more
const startsGroup = (i: number) => i === 0 || messages.value[i]!.at - messages.value[i - 1]!.at >= 10 * MIN
// One tail (and avatar) per run of messages from the same side
const endsRun = (i: number) => messages.value[i + 1]?.mine !== messages.value[i]!.mine || startsGroup(i + 1)

function scrollToLatest(smooth = true) {
  nextTick(() => list.value?.scrollTo({ top: list.value.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }))
}

function send() {
  const text = draft.value.trim()
  if (!text) return
  messages.value.push({ id: Date.now(), mine: true, text, at: Date.now(), status: 'sent' })
  draft.value = ''
  emojiOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  // Enter sends, Shift+Enter makes a new line; skip while an IME is composing
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    send()
  }
}

function insertEmoji(emoji: string) {
  const el = composer.value?.inputEl
  const from = el?.selectionStart ?? draft.value.length
  const to = el?.selectionEnd ?? draft.value.length
  draft.value = draft.value.slice(0, from) + emoji + draft.value.slice(to)
  nextTick(() => {
    composer.value?.focus()
    composer.value?.setSelectionRange(from + emoji.length, from + emoji.length)
  })
}

watch(() => messages.value.length, () => scrollToLatest())
onMounted(() => scrollToLatest(false))
</script>

<template>
  <div class="flex h-dvh flex-col bg-surface">
    <MTopAppBar title="Anna Kowalska" navigation-icon="arrow_back" navigation-label="Wróć" />

    <div ref="list" class="flex-1 overflow-y-auto px-3 py-4" role="log" aria-label="Wiadomości">
      <template v-for="(m, i) in messages" :key="m.id">
        <p v-if="startsGroup(i)" class="my-3 text-center text-label-medium text-on-surface-variant">
          <MRelativeTime :value="m.at" />
        </p>
        <MChatBubble
          :text="m.text"
          :side="m.mine ? 'right' : 'left'"
          :avatar="!m.mine && endsRun(i) ? 'Anna Kowalska' : undefined"
          :time="clock.format(m.at)"
          :status="m.status"
          :tail="endsRun(i)"
          max-width="min(80%, 28rem)"
          :class="endsRun(i) ? 'mb-3' : 'mb-1'"
        />
      </template>
    </div>

    <div v-if="emojiOpen" class="border-t border-outline-variant">
      <MEmojiSelector height="200px" :preview="false" @select="insertEmoji" />
    </div>

    <div class="flex items-end gap-2 border-t border-outline-variant bg-surface-container p-2">
      <MIconButton
        :icon="emojiOpen ? 'keyboard' : 'mood'"
        :label="emojiOpen ? 'Ukryj emoji' : 'Wstaw emoji'"
        @click="emojiOpen = !emojiOpen"
      />
      <MTextField
        ref="composer"
        v-model="draft"
        label="Wiadomość"
        multiline
        auto-grow
        :rows="1"
        :max-rows="5"
        class="min-w-0 flex-1"
        @keydown="onKeydown"
      />
      <MIconButton icon="send" label="Wyślij" variant="filled" :disabled="!draft.trim()" @click="send" />
    </div>
  </div>
</template>
```

## Phone

Use `h-dvh` for the outer column, not `h-screen`: when the keyboard opens, the dynamic viewport shrinks and the composer stays above the keyboard. The emoji panel replaces the keyboard, so the button toggles between "mood" and "keyboard" icons; keep the panel low with `height="200px"`: `height` sets only the emoji grid, the search field and category bar come on top of it. Bubbles up to 80 % of the width leave room to tell the sides apart.

## Wide window

Keep the conversation column at a reading width (`max-w-3xl` centered) or in the detail pane of a list-detail layout (`list-detail-adaptive` recipe) with the list of conversations on the left. Enter to send matters most here; say "Shift+Enter: nowa linia" in a hint if your users type long messages.

## Pitfalls

- `MChatBubble.time` is a plain string: the bubble does not format or update it. Pass a short clock time and put relative times in separators, as above (source: pkg:src/components/MChatBubble.vue:14-40).
- `MRelativeTime` reads `Date.now()` during setup, so a server-rendered page can say "5 minut temu" while the client says "6 minut temu" and Vue reports a hydration text mismatch. In Nuxt render the conversation on the client (`<ClientOnly>`) or pass a time that is the same on both sides (source: pkg:src/components/MRelativeTime.vue:24).
- `MRelativeTime` uses the long `Intl` style ("2 minuty temu"); there is no short style prop.
- `role="log"` on the list makes screen readers announce new messages without the whole history; do not also put `aria-live` on a parent that re-renders all bubbles.
- `MEmojiSelector` keeps recent emoji and the skin tone in `localStorage` and reads them at setup: mount it only when opened (`v-if`, as above) to avoid a hydration mismatch in Nuxt.
- Scroll with `nextTick` after the message is in the list; scrolling in the same tick as `push` stops one message short.
