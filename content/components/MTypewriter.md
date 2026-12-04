---
name: MTypewriter
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MTypewriter }
related: [MText, MTitle, MChatBubble]
keywords: [typewriter, typing effect, caret, cursor, animated text, phrases, grapheme]
sources:
  - "pkg:src/components/MTypewriter.vue"
  - "pkg:src/__tests__/MTypewriter.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@79fce0d:CHANGELOG.md:251"
  - "docs@6fd42e9:src/pages/components/data-display/MTypewriter.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTypewriter` animates typing one phrase or cycling through `string[]` phrases behind a blinking caret, using `Intl.Segmenter` grapheme clusters, `smartBackspace` common-prefix erasing, viewport-triggered `IntersectionObserver` start, and reduced-motion whole-phrase swapping (source: pkg:src/components/MTypewriter.vue:2-12; lib@79fce0d:CHANGELOG.md:251).

## Usage

### When to use

- Hero headings, onboarding prompts, or AI assistant intros cycling through a short list of phrases (`text: string[]`) (source: pkg:src/components/MTypewriter.vue:2-7; pkg:src/components/MTypewriter.vue:18-19).
- Single-pass typing reveal (`loop: false`) that emits `done` when finished (source: pkg:src/components/MTypewriter.vue:28-29; pkg:src/components/MTypewriter.vue:98-101).

### When not to use

- Real-time streaming LLM tokens arriving from a server: bind the streamed string directly instead of re-running a fixed phrase loop (changing `text` restarts from index `0`: source: pkg:src/components/MTypewriter.vue:157).
- High-density warehouse operational screens: animated text delays scanning and reading.

## Anatomy and variants

- **Root element**: dynamic tag via `tag` (default `"span"`), class `m3-typewriter` (source: pkg:src/components/MTypewriter.vue:39; pkg:src/components/MTypewriter.vue:51; pkg:src/components/MTypewriter.vue:165).
- **Screen-reader span**: `.sr-only` containing `phrases.join(', ')` (source: pkg:src/components/MTypewriter.vue:166; pkg:src/__tests__/MTypewriter.test.ts:45-49).
- **Animated output**: `<span aria-hidden="true">` rendering the currently typed grapheme slice (source: pkg:src/components/MTypewriter.vue:167).
- **Caret**: `<span aria-hidden="true" class="m3-typewriter-cursor">` shown when `cursor` is `true` (default), rendered as a 2px `var(--color-primary)` blinking bar (`.m3-typewriter-caret`) or replaced by the `#cursor` slot (source: pkg:src/components/MTypewriter.vue:168; pkg:src/components/MTypewriter.vue:173-190).

## Behavior

- **Grapheme splitting**: splits strings with `Intl.Segmenter(undefined, { granularity: 'grapheme' })` (falling back to `Array.from`), so accented letters and combined emojis (like `👋🏽`) type and erase as one unit (source: pkg:src/components/MTypewriter.vue:59-61; pkg:src/__tests__/MTypewriter.test.ts:13-24).
- **Typing, erasing, and `smartBackspace`**: waits `startDelay` (`300` ms), types each grapheme at `typeSpeed` (`70` ms), emits `typed` with the phrase index, pauses for `pause` (`1600` ms), erases back to the common prefix with the next phrase when `smartBackspace` is `true` (default) at `deleteSpeed` (`35` ms), waits `typeSpeed * 3`, and types the next phrase. `humanize` (`true` by default) multiplies each keystroke delay by `0.6`–`1.4` (source: pkg:src/components/MTypewriter.vue:42-53; pkg:src/components/MTypewriter.vue:70-123; pkg:src/__tests__/MTypewriter.test.ts:26-36).
- **Single phrase vs `loop="false"`**: a single-element `text` (string or 1-item array) stays typed without erasing; with multiple phrases and `:loop="false"`, it stops on the last phrase and emits `done` (source: pkg:src/components/MTypewriter.vue:97-103; pkg:src/__tests__/MTypewriter.test.ts:38-43).
- **Visibility start (`startOnVisible`)**: when `true` (default) and `IntersectionObserver` exists, typing waits until the element intersects the viewport, then disconnects the observer (source: pkg:src/components/MTypewriter.vue:141-151).
- **Reactive `text` & exposed `restart()`**: changing `text` while running resets to empty and restarts from phrase `0`; `restart()` is exposed on the component instance (source: pkg:src/components/MTypewriter.vue:131-137; pkg:src/components/MTypewriter.vue:157-159).

## Styling

- **Typography & tag**: `tag` switches the rendered element (`h1`, `h2`, `p`, `span`), and `class` falls through onto it for M3 typescale and color classes (e.g. `text-display-small text-on-surface`) (source: pkg:src/components/MTypewriter.vue:165).
- **Caret color**: `.m3-typewriter-caret` uses `background-color: var(--color-primary)`; customize via CSS on `.m3-typewriter-caret` or replace it with the `#cursor` slot (source: pkg:src/components/MTypewriter.vue:168; pkg:src/components/MTypewriter.vue:182-185).

## Accessibility

- **Screen-reader handling**: `.sr-only` exposes `phrases.join(', ')` once while the animated text and caret carry `aria-hidden="true"`, so assistive tech never announces individual keystrokes (source: pkg:src/components/MTypewriter.vue:166-168; pkg:src/__tests__/MTypewriter.test.ts:45-49).
- **Reduced motion**: when `prefers-reduced-motion: reduce` matches at setup, each phrase renders whole without character-by-character typing or erasing (still pausing `pause` ms before swapping to the next phrase when looping), and CSS disables caret blinking (source: pkg:src/components/MTypewriter.vue:65; pkg:src/components/MTypewriter.vue:85-88; pkg:src/components/MTypewriter.vue:111-115; pkg:src/components/MTypewriter.vue:191-195).

## SSR / Nuxt

- **Caveats**: renders `<component :is="tag">` with `.sr-only` text on the server (`ssr.test.ts` passes), while the visible `aria-hidden` span starts empty until mounted and client timers run (source: pkg:src/components/MTypewriter.vue:63-65; pkg:src/components/MTypewriter.vue:141-151; pkg:src/components/MTypewriter.vue:165-169; pkg:src/__tests__/ssr.test.ts:45; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MTypewriter>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTypewriter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTypewriter text="Gotowy do skanowania" />
</template>
```

### Typical: smart-backspace phrase cycle in a heading

```vue
<script setup lang="ts">
import { MTypewriter } from '@m3ui-vue/m3ui-vue'

const phrases = [
  'Skanuj szybciej',
  'Skanuj dokładniej',
  'Skanuj bez pomyłek',
]
</script>

<template>
  <MTypewriter
    tag="h2"
    :text="phrases"
    :type-speed="60"
    :delete-speed="30"
    :pause="1800"
    class="text-headline-medium font-medium text-on-surface"
  />
</template>
```

### Advanced: single-pass intro with custom #cursor, events and restart()

```vue
<!-- nuxt -->
<script setup lang="ts">
const tw = ref<{ restart: () => void } | null>(null)
const currentStep = ref(0)
const finished = ref(false)

function replay() {
  finished.value = false
  currentStep.value = 0
  tw.value?.restart()
}
</script>

<template>
  <div class="space-y-3">
    <MTypewriter
      ref="tw"
      tag="p"
      :text="['Łączenie ze skanerem…', 'Synchronizacja stref…', 'System gotowy ✅']"
      :loop="false"
      :humanize="false"
      :start-on-visible="false"
      class="text-title-large text-on-surface"
      @typed="currentStep = $event + 1"
      @done="finished = true"
    >
      <template #cursor>
        <span class="inline-block w-2.5 h-5 bg-tertiary align-middle" />
      </template>
    </MTypewriter>

    <div class="flex items-center gap-3">
      <MButton variant="tonal" size="xs" icon="replay" :disabled="!finished" @click="replay">
        Powtórz ({{ currentStep }}/3)
      </MButton>
    </div>
  </div>
</template>
```

## Pitfalls

- **Single phrase vs `loop="false"` and `done`**: when `text` is a single string and `:loop="false"`, the last-phrase check succeeds so `done` is emitted; when `loop` is `true` (default), a single phrase stays typed without erasing or emitting `done` (source: pkg:src/components/MTypewriter.vue:97-104).
- **Reduced motion swaps phrases using the `pause` timer**: `reduced` skips per-character timeouts but still emits `typed` and schedules `erase` after `pause` ms when multiple phrases are given (source: pkg:src/components/MTypewriter.vue:85-88; pkg:src/components/MTypewriter.vue:95-115).
- **Visually empty until JavaScript runs**: the server HTML holds the phrases only in the `sr-only` span; the visible `aria-hidden` span is empty. Crawlers and screen readers see the text, but a sighted user with JS disabled, or a page whose hydration fails, sees nothing (a blank `h1`, for instance). Do not use it for the only visible copy of important content (source: pkg:src/components/MTypewriter.vue:63; pkg:src/components/MTypewriter.vue:166-167).
- **`startOnVisible` and `text` changes**: until the element has intersected the viewport the animation is not `running`, so a changed `text` only takes effect when it starts; after that a `text` change restarts from the first phrase. With reduced motion read once at setup (not reactive), toggling the OS setting needs a reload (source: pkg:src/components/MTypewriter.vue:65; pkg:src/components/MTypewriter.vue:141-151; pkg:src/components/MTypewriter.vue:157).
- **Layout shift in centered or multi-line headings**: because the visible span starts empty during SSR/initial mount and grows character by character, reserve `min-h-*` or left-align the container if layout stability matters (inferred from source: pkg:src/components/MTypewriter.vue:63; pkg:src/components/MTypewriter.vue:167).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MTypewriter.vue and https://m3ui.dev/components/data-display/mtypewriter
- Used by example apps: none listed in the docs examples.
