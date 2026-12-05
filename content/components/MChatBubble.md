---
name: MChatBubble
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.3.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MChatBubble }
related: [MAvatar, MIcon, MEmojiSelector, MLightbox, MListDetail]
keywords: [chat bubble, message, messaging, conversation, typing indicator, read receipt, avatar]
sources:
  - "pkg:src/components/MChatBubble.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MChatBubble.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:868"
  - "lib@ed784d6:CHANGELOG.md:900-901"
  - "lib@ed784d6:CHANGELOG.md:1055"
  - "lib@ed784d6:CHANGELOG.md:1379"
  - "docs@a6729cf:src/pages/components/data-display/MChatBubble.vue"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MChatBubble` renders a received (`side="left"`) or sent (`side="right"`) chat message bubble with optional sender name and `MAvatar` (left side), timestamp, delivery/read checkmarks (right side), color theme (`primary`, `secondary`, `tertiary`), corner tail, custom `#default` slot, and live `typing` (`text` or `audio`) indicators (source: pkg:src/components/MChatBubble.vue:2-42; pkg:src/components/MChatBubble.vue:110-165).

## Usage

### When to use

- Two-way messaging threads, operator support chats, or order activity logs with clear sent/received alignment (source: pkg:src/components/MChatBubble.vue:2-4).
- Live typing (`typing="text"`) or voice-recording (`typing="audio"`) status bubbles while keeping the same avatar, side, tail, and color styling (source: pkg:src/components/MChatBubble.vue:126-147; lib@ed784d6:CHANGELOG.md:868).
- Rich message payloads (photos, audio notes, action buttons) inside the default slot (`<div>` wrapper allows block elements) (source: pkg:src/components/MChatBubble.vue:150-151; pkg:src/__tests__/MChatBubble.test.ts:21-25).

### When not to use

- Structured key-value or timeline logs without conversational bubbles: use `MTimeline` or `MListItem`.
- Transient toast alerts: use `useToast` (`MSnackbar`) or `MAlert`.

## Anatomy and variants

- **Alignment (`side`)**:
  - `left` (default): `justify-start` row with optional `32` px bottom-aligned `MAvatar` (`avatar` for the initials, `avatarSrc` for a photo), optional `sender` label above (`text-label-small font-medium text-on-surface-variant`), and `bg-surface-container-high text-on-surface` bubble (`rounded-es-sm` (logical bottom-start corner, so it flips in RTL) when `tail` is `true`) (source: pkg:src/components/MChatBubble.vue:77-90; pkg:src/components/MChatBubble.vue:110-124).
  - `right`: `justify-end` row (ignores `avatar` and `sender`) with bubble colored by `color` (`primary` default, `secondary`, or `tertiary`) and `rounded-ee-sm` (logical bottom-end corner) when `tail` is `true` (source: pkg:src/components/MChatBubble.vue:54-90; pkg:src/components/MChatBubble.vue:110-124).
- **Text size (`size`)**: `small` (`text-body-small`), `medium` (`text-body-medium`, default), or `large` (`text-body-large`) (source: pkg:src/components/MChatBubble.vue:48-52).
- **Footer row**: displays `time` (`text-label-small`) and, on `side="right"`, `status` icon (`check` for `'sent'`, `done_all` for `'delivered'` and `'read'` with progressively stronger `on-*` opacity) (source: pkg:src/components/MChatBubble.vue:54-67; pkg:src/components/MChatBubble.vue:96-102; pkg:src/components/MChatBubble.vue:153-161).
- **Live indicator (`typing`)**: when `'text'`, renders 3 staggered bouncing dots; when `'audio'`, renders a filled `mic` icon plus a 7-bar animated waveform. Both hide the message content, `time`, and `status` (source: pkg:src/components/MChatBubble.vue:125-148; pkg:src/__tests__/MChatBubble.test.ts:6-19).

## Behavior

- **Slot overrides `text`**: `<slot>{{ text }}</slot>` renders inside a `<div>` (not `<p>`, so block children like images or buttons are valid HTML) whenever `typing` is unset (source: pkg:src/components/MChatBubble.vue:150-151; lib@ed784d6:CHANGELOG.md:900).
- **Status checkmarks tinting**: right-side status icons use the matching `on-primary`, `on-secondary`, or `on-tertiary` color tokens from `color` (`sent` at `/40`, `delivered` at `/60`, `read` at `100%`) (source: pkg:src/components/MChatBubble.vue:54-67; pkg:src/components/MChatBubble.vue:102; pkg:src/__tests__/MChatBubble.test.ts:27-32).
- **Left-only / right-only props**: `avatar` and `sender` render only when `side="left"`; `status` renders only when `side="right"` (source: pkg:src/components/MChatBubble.vue:112; pkg:src/components/MChatBubble.vue:120; pkg:src/components/MChatBubble.vue:156).

## Styling

- **Width constraint**: `maxWidth` (default `"320px"`) sets inline `max-width` on the bubble column and accepts any CSS length, percentage, or `var(--...)` expression (source: pkg:src/components/MChatBubble.vue:36-41; pkg:src/components/MChatBubble.vue:119).
- **Colors**: `color` controls the sent bubble fill (`bg-primary`, `bg-secondary`, `bg-tertiary`) and also tints the `mic` icon (`text-primary`, `text-secondary`, `text-tertiary`) on left-side `typing="audio"` bubbles (source: pkg:src/components/MChatBubble.vue:69-75; pkg:src/components/MChatBubble.vue:104; pkg:src/components/MChatBubble.vue:137).
- **Grouping messages**: pass `:tail="false"` on consecutive messages from the same sender to keep all four corners rounded (`rounded-2xl`) and reserve `avatar`/`sender`/`tail` for the first or last bubble in the run (source: pkg:src/components/MChatBubble.vue:77-88).

## Accessibility

- **Live typing indicator**: `typing` renders `role="status"` with `aria-label` from locale keys `chatTyping` (`"Typing…"`) or `chatRecordingAudio` (`"Recording audio…"`), prefixed with `${sender}: ` when `sender` is provided (source: pkg:src/components/MChatBubble.vue:106; pkg:src/components/MChatBubble.vue:127-129; pkg:src/composables/useLocale.ts:829-830; pkg:src/__tests__/MChatBubble.test.ts:6-19).
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` stops dot, mic, and waveform animations and sets waveform bars to a static `scaleY(0.6)` (source: pkg:src/components/MChatBubble.vue:194-203).
- **Status icon semantics**: the delivery/read `MIcon` has no `label`, so status is visual only; include text or an `sr-only` span in custom layouts if screen-reader status announcement is required (inferred from source: pkg:src/components/MChatBubble.vue:155-160).

## SSR / Nuxt

- **SSR safe**: pure template + `useLocale()` with no DOM or browser globals (source: pkg:src/components/MChatBubble.vue:1-166; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MChatBubble>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MChatBubble } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="space-y-2">
    <MChatBubble text="Paleta 12 oczekuje na rampie." sender="Kierownik" time="10:32" />
    <MChatBubble side="right" text="Przyjęte, jadę wózkiem." time="10:33" status="read" />
  </div>
</template>
```

### Typical: conversation thread with avatars, message runs and typing indicator

```vue
<script setup lang="ts">
import { MChatBubble } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="max-w-md space-y-2">
    <MChatBubble
      avatar="Anna Kowalska"
      sender="Anna"
      text="Sprawdź proszę czy karton #4 ma komplet etykiet."
      time="09:14"
    />
    <MChatBubble
      side="right"
      color="secondary"
      :tail="false"
      text="Tak, obie etykiety są naklejone."
      time="09:15"
      status="delivered"
    />
    <MChatBubble
      side="right"
      color="secondary"
      text="Przekazuję do strefy wysyłek."
      time="09:15"
      status="read"
    />
    <MChatBubble avatar="Anna Kowalska" sender="Anna" typing="text" />
  </div>
</template>
```

### Advanced: custom slot with attachment thumbnail and responsive maxWidth

```vue
<!-- nuxt -->
<script setup lang="ts">
const previewOpen = ref(false)
const photos = [{ src: '/img/damaged-box.jpg', alt: 'Uszkodzony karton', caption: 'Zgłoszenie z rampy 2' }]
</script>

<template>
  <div class="max-w-lg space-y-3">
    <MChatBubble avatar="Marek Nowak" sender="Marek" time="11:05" max-width="min(80%, 360px)" size="large">
      <div class="space-y-2">
        <button type="button" class="block overflow-hidden rounded-xl" @click="previewOpen = true">
          <img src="/img/damaged-box.jpg" alt="Uszkodzony karton" class="max-h-48 w-full object-cover" />
        </button>
        <p>Karton przyszedł rozdarty przy rogu — wymaga przepakowania.</p>
      </div>
    </MChatBubble>

    <MChatBubble avatar="Marek Nowak" sender="Marek" typing="audio" color="tertiary" />
    <MLightbox v-model="previewOpen" :items="photos" />
  </div>
</template>
```

## Pitfalls

- **`status` requires `side="right"`, and `avatar`/`sender` require `side="left"`**: passing `status` on a left bubble or `avatar`/`sender` on a right bubble renders nothing (source: pkg:src/components/MChatBubble.vue:112; pkg:src/components/MChatBubble.vue:120; pkg:src/components/MChatBubble.vue:156).
- **`avatarSrc` came back in 1.11.0**: it was removed as dead code in 0.8.0 and now passes the photo to the internal `MAvatar`; the initials of `avatar` show while it is missing or broken. Older notes saying there is no avatar photo prop are out of date (source: pkg:src/components/MChatBubble.vue:24-27; pkg:src/components/MChatBubble.vue:111-117; lib@ed784d6:CHANGELOG.md:44).
- **`maxWidth` is inline and `time` is plain text**: `maxWidth` is written as inline `max-width` on the bubble column, so `max-w-*` classes passed through `class` do not win (the `class` falls to the outer full-width flex row, not to the bubble); use the prop, for example `max-width="min(80%, 28rem)"`. `time` is shown as given (a string such as `"10:32"`): the component formats nothing, which keeps SSR free of timezone and locale mismatches, but you format the time yourself, ideally on the server and client with the same zone (source: pkg:src/components/MChatBubble.vue:110; pkg:src/components/MChatBubble.vue:119; pkg:src/components/MChatBubble.vue:154).
- **Colour choices stop at three roles**: `color` accepts only `primary`, `secondary` or `tertiary` for sent bubbles; any other value (`success`, `warning`, a hex) makes `colorMap[color]` undefined and the render throws on `side="right"`. Received bubbles are always `surface-container-high` (source: pkg:src/components/MChatBubble.vue:31; pkg:src/components/MChatBubble.vue:54-67; pkg:src/components/MChatBubble.vue:81).
- **`typing` suppresses content, `time`, and `status`**: setting `typing="text"` or `typing="audio"` hides the `#default` slot, `text`, `time`, and `status` completely (source: pkg:src/components/MChatBubble.vue:126-162; pkg:src/__tests__/MChatBubble.test.ts:6-12).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MChatBubble.vue and https://m3ui.dev/components/data-display/mchatbubble
- Used by example apps: `chat` (https://m3ui.dev/examples).
