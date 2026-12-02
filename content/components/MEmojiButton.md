---
name: MEmojiButton
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.1.10"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MEmojiButton }
related: [MEmoji, MEmojiSelector, MIconButton, useReactions]
keywords: [emoji button, random emoji, hover, reaction, trigger, button, przycisk emoji, reakcja, losowa emotikona]
sources:
  - "pkg:src/components/MEmojiButton.vue"
  - "pkg:src/data/emojis.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:1416"
  - "docs@b784151:src/pages/components/data-display/MEmojiButton.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MEmojiButton` is a circular `<button type="button">` that renders an emoji, optionally randomizes it on `mouseenter` (Discord-style) from all emojis or a single `category`, and emits `click` with the currently displayed emoji (source: pkg:src/components/MEmojiButton.vue:2-7; pkg:src/components/MEmojiButton.vue:33-70).

## Usage

### When to use

- Quick emoji-picker trigger button in a chat composer, comment field, or feed post bar (`randomOnHover` gives a playful Discord-style hover effect) (source: pkg:src/components/MEmojiButton.vue:2-4).
- Fixed single-emoji reaction trigger by setting `:random-on-hover="false"` (source: pkg:src/components/MEmojiButton.vue:19-20; pkg:src/components/MEmojiButton.vue:43-46).

### When not to use

- Full searchable grid with categories and skin tones: use `MEmojiSelector`.
- Non-interactive emoji display: use `MEmoji`.
- Floating emoji burst animations: use `useReactions` / `fireReaction`.

## Anatomy and variants

- **Root `<button type="button">`**: circular (`rounded-full`) flex container sized to `${size + 12}px` square (`40×40` px at default `size: 28`), scaling to `1.1` on hover and `0.95` on active press (source: pkg:src/components/MEmojiButton.vue:58-68).
- **Inner `<span>`**: renders the current reactive `displayed` emoji with `leading-none` at `${size}px` font size (source: pkg:src/components/MEmojiButton.vue:33; pkg:src/components/MEmojiButton.vue:69).

## Behavior

- **Hover cycling (`randomOnHover`)**: when `true` (default) and not `disabled`, `mouseenter` picks a random emoji via `randomEmoji()` from the matching `emojiCategories` entry if `category` is found, or from `allEmojis` otherwise, and keeps that emoji visible after `mouseleave` (source: pkg:src/components/MEmojiButton.vue:35-49; pkg:src/data/emojis.ts:12-24; pkg:src/data/emojis.ts:41-46).
- **Click payload**: clicking emits `click` with `displayed.value` (whichever emoji was last cycled to on hover, or the initial `emoji`), and does nothing when `disabled` is `true` (source: pkg:src/components/MEmojiButton.vue:51-54).
- **Initial state only**: `displayed` is initialized once from `props.emoji` (`ref(props.emoji)`) without a watcher, so later changes to the `emoji` prop do not overwrite `displayed` (inferred from source: pkg:src/components/MEmojiButton.vue:33).

## Styling

- **Sizing**: controlled via `size` (number in px; default `28`, button box becomes `size + 12` px). `width`, `height` and `font-size` are inline style, so size utilities (`w-10`, `text-xl`) on the component do not win; use `size`. Classes still work for margin, colour or `hover:` states, and `class` and attributes fall through to the root `<button>` (source: pkg:src/components/MEmojiButton.vue:15-16; pkg:src/components/MEmojiButton.vue:62).
- **Focus and state**: the button has no state layer or custom focus ring, only a hover scale (`hover:scale-110`, `active:scale-95`) and the browser's default focus outline; the hover scale also applies when `disabled` (source: pkg:src/components/MEmojiButton.vue:60-61).
- **Disabled state**: adds `cursor-not-allowed opacity-38` and the native `disabled` attribute (source: pkg:src/components/MEmojiButton.vue:61; pkg:src/components/MEmojiButton.vue:64).

## Accessibility

- **Label**: `aria-label` defaults to `` `Emoji ${emoji}` `` unless `label` is passed (note that it interpolates the initial `emoji` prop rather than `displayed`) (source: pkg:src/components/MEmojiButton.vue:17-18; pkg:src/components/MEmojiButton.vue:63).
- **Touch targets**: at the default `size` of `28`, the button is `40×40` px; pass `:size="36"` (making the button `48×48` px) on touch-first screens (inferred from source: pkg:src/components/MEmojiButton.vue:62).
- **Keyboard & hover**: keyboard users tabbing to the button without hovering will keep and emit the initial `emoji`, because cycling happens only on `mouseenter` (inferred from source: pkg:src/components/MEmojiButton.vue:43-46; pkg:src/components/MEmojiButton.vue:65).

## SSR / Nuxt

- **SSR safe**: renders the initial `emoji` deterministically on the server; `randomEmoji` runs only inside `mouseenter` (source: pkg:src/components/MEmojiButton.vue:33-46; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MEmojiButton>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MEmojiButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MEmojiButton @click="(emoji) => console.log(emoji)" />
</template>
```

### Typical: fixed reaction button or category-scoped hover button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MEmojiButton } from '@m3ui-vue/m3ui-vue'

const picked = ref('👍')
</script>

<template>
  <div class="flex items-center gap-3">
    <MEmojiButton emoji="😊" category="smileys" label="Losowa buźka" @click="picked = $event" />
    <MEmojiButton emoji="👍" :random-on-hover="false" label="Kciuk w górę" @click="picked = $event" />
    <span class="text-body-medium">Wybrano: {{ picked }}</span>
  </div>
</template>
```

### Advanced: composer trigger opening an MEmojiSelector in a popover

```vue
<!-- nuxt -->
<script setup lang="ts">
const note = ref('')
const open = ref(false)

function appendEmoji(emoji: string) {
  note.value += emoji
  open.value = false
}
</script>

<template>
  <div class="space-y-3 max-w-sm">
    <div class="flex items-center gap-2">
      <MTextField v-model="note" label="Notatka do paczki" class="flex-1" />
      <MEmojiButton emoji="📦" :size="36" :random-on-hover="false" label="Wybierz emoji" @click="open = !open" />
    </div>
    <MEmojiSelector v-if="open" :columns="8" height="240px" @select="appendEmoji" />
  </div>
</template>
```

## Pitfalls

- **`emoji` prop is not reactive after mount**: `displayed` copies `props.emoji` once via `ref(props.emoji)`, so updating `:emoji` later has no effect (source: pkg:src/components/MEmojiButton.vue:33).
- **Touch taps can emit a random emoji**: with `randomOnHover` on (the default), browsers emulate `mouseenter` before the `click` of a tap, so `displayed` changes to a random emoji just before `click` fires and the payload is that random emoji, not the one you passed. For a fixed reaction button on a phone set `:random-on-hover="false"` (inferred from source: pkg:src/components/MEmojiButton.vue:43-46; pkg:src/components/MEmojiButton.vue:51-54; pkg:src/components/MEmojiButton.vue:65).
- **`aria-label` goes stale**: the label interpolates the `emoji` prop, not the displayed emoji, so after hover cycling the screen reader still announces the original one (source: pkg:src/components/MEmojiButton.vue:63).
- **`click` event shadows native `MouseEvent`**: `@click` emits the `emoji: string` payload directly, not a `MouseEvent` (source: pkg:src/components/MEmojiButton.vue:29-31; pkg:src/components/MEmojiButton.vue:53).
- **Unknown `category` silently falls back to `allEmojis`**: valid category IDs are `'smileys'`, `'gestures'`, `'people'`, `'animals'`, `'nature'`, `'food'`, `'activities'`, `'travel'`, `'objects'`, `'symbols'`, and `'flags'` (source: pkg:src/components/MEmojiButton.vue:35-41; pkg:src/data/emojis.ts:12-24).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MEmojiButton.vue and https://m3ui.dev/components/data-display/memojibutton
- Used by example apps: `feed` (https://m3ui.dev/examples).
