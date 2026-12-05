---
name: MSeekBar
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.1.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSeekBar }
related: [MSlider, MAudioPlayer, MVideoPlayer, useMediaPlayer, MProgressBar]
keywords: [seek bar, scrubber, progress, timeline, playback, audio, video, chapters, buffered, wavy, player]
sources:
  - "pkg:src/components/MSeekBar.vue:1-594"
  - "pkg:src/__tests__/MSeekBar.test.ts:23-165"
  - "pkg:dist/api.json"
  - "pkg:src/composables/useLocale.ts:81-84"
  - "lib@ed784d6:CHANGELOG.md:635"
  - "docs@a6729cf:src/pages/components/inputs/MSeekBar.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A media seek bar: playback position on an M3-slider-style track with a buffered part, optional chapters, elapsed and
total (or remaining) time and a time preview under the pointer; it keeps moving between your `modelValue` updates while
`playing`. It is not an M3 spec component (it follows the M3 slider in its default look).

## Usage

### When to use

- Scrubbing audio or video you control from your own player UI (it does not play anything itself).
- Any timeline in seconds that needs a buffered indicator, chapter marks or a hover time.

### When not to use

- A generic value or range input: `MSlider`.
- A finished player with controls: `MAudioPlayer` or `MVideoPlayer` (they include seeking), or drive your own through `useMediaPlayer`.
- Progress the user cannot change: `MProgressBar`.

## Anatomy and variants

- **Track variants** (`variant`): `slider` (default: M3 slider, bar thumb with a gap), `line` (plain line with a round thumb that
  thickens under the pointer) and `wavy` (the played part waves while `playing`) (source: pkg:src/components/MSeekBar.vue:189-201; pkg:src/components/MSeekBar.vue:231-251).
- **Sizes** (`size`): `md` 16px track (default), `sm` 8px, `xs` 4px (for use over a video) (source: pkg:src/components/MSeekBar.vue:96-101).
- **Time labels** (`time`): `below` (default, elapsed left and total right under the track), `sides` (left and right of the track),
  `none`. The end label is a button that toggles total and remaining time (source: pkg:src/components/MSeekBar.vue:575-594).
- **Buffered**: `buffered` is a number of seconds or `[start, end]` ranges, drawn as a lighter fill (source: pkg:src/components/MSeekBar.vue:178-182).
- **Chapters**: `chapters` is `{ start, title? }[]`; each start becomes a gap in the track and the title shows in the
  preview (source: pkg:src/components/MSeekBar.vue:189-201; pkg:src/__tests__/MSeekBar.test.ts:96-126).
- **Colors**: `color` for the played part and thumb, `trackColor` for the rest, `timeColor` for the labels; each takes an M3 role or any CSS color
  (source: pkg:src/components/MSeekBar.vue:107-126).
- **Preview**: a bubble above the pointer with the time and chapter title; the `#preview` slot replaces it and receives
  `{ time, formatted, chapter }` (source: pkg:src/components/MSeekBar.vue:566-572).

## Behavior

- **v-model** is the position in seconds. `@seek` fires once per seek (release of a drag, a tap or click, or a key), while `update:modelValue`
  fires with it, and continuously during a drag only with `live` (source: pkg:src/components/MSeekBar.vue:270-311; pkg:src/__tests__/MSeekBar.test.ts:47-69).
- **Scrubbing**: a mouse or pen press starts scrubbing at once; the bar shows the scrub time locally, emits `@scrub-start` and then `@scrub`,
  and commits on release. A touch waits for a horizontal move of at least 4px; a mostly vertical move (over 8px) is left to the page; a touch
  without movement is a tap that seeks (source: pkg:src/components/MSeekBar.vue:293-359; pkg:src/__tests__/MSeekBar.test.ts:70-87).
- **Playback motion**: while `playing`, an animation-frame loop advances the shown position from the last `modelValue` at
  `playbackRate`, so a few updates per second still look smooth; a new `modelValue` resets the base
  (source: pkg:src/components/MSeekBar.vue:429-476; pkg:src/__tests__/MSeekBar.test.ts:147-159).
- **No duration, no seeking**: a `duration` of 0, NaN or Infinity (not loaded, or a live stream) disables pointer and keys and shows `--:--`
  (source: pkg:src/components/MSeekBar.vue:103-104; pkg:src/components/MSeekBar.vue:151-154; pkg:src/__tests__/MSeekBar.test.ts:160-165).
- **Keyboard**: Arrow Right/Up and Left/Down move by `keyStep` seconds (default 5), Page Up and Page Down by 10% of the duration, Home and End to
  the ends; each key press is a seek (`@seek`) (source: pkg:src/components/MSeekBar.vue:370-385; pkg:src/__tests__/MSeekBar.test.ts:88-95).
- **Time format**: `m:ss`, or `h:mm:ss` when the duration is an hour or longer; `format` replaces it (source: pkg:src/components/MSeekBar.vue:129-136; pkg:src/__tests__/MSeekBar.test.ts:24-36).
- **Remaining**: `v-model:remaining` mirrors the toggle on the end label and emits `update:remaining` on click (source: pkg:src/components/MSeekBar.vue:141-150).
- **Hover preview** appears for mouse and pen, not for touch (source: pkg:src/components/MSeekBar.vue:360-364).
- **Reduced motion**: the wave's travel is skipped when the user prefers reduced motion; the check runs once per instance (source: pkg:src/components/MSeekBar.vue:396; pkg:src/components/MSeekBar.vue:437).

- **Root and layout**: the root is `<div class="flex min-w-0 select-none">`: a column (`flex-col`) for `time="below"` and `none`, a row with `items-center gap-3` for `time="sides"`, where the track gets `flex-1` and the labels `min-w-[4ch]`. `class` and attributes fall through to the root. The track is a `role="slider"` `div` of `s.hit` px height (32, 40 or 46) with `shrink-0 min-w-0` and `touch-pan-y` (source: pkg:src/components/MSeekBar.vue:496-511).
- **The preview bubble is not teleported**: it is an absolutely positioned child of the track (`bottom-full`, `z-10`), so a parent with `overflow-hidden` or `overflow-auto` clips it, and it overlays whatever sits right above the bar (source: pkg:src/components/MSeekBar.vue:560-572).
- **The end label stays clickable when disabled**: only the track becomes inert (`tabindex` -1, no pointer or key handling); the remaining/total toggle button is not disabled (source: pkg:src/components/MSeekBar.vue:104; pkg:src/components/MSeekBar.vue:577-582).
- **A controlled `modelValue` is optional for display**: a seek sets the internal position immediately (`pos = t`), so the bar moves even if the parent does not write the value back, and a later `modelValue` change resyncs it (source: pkg:src/components/MSeekBar.vue:302-309; pkg:src/components/MSeekBar.vue:453-458).
- Pointer and keyboard seeking use `commit`, which emits `update:modelValue` and `seek` together, so `@seek` and `v-model` always fire as a pair, except during a `live` drag where only `update:modelValue` (and `@scrub`) fire (source: pkg:src/components/MSeekBar.vue:287-309).

## Styling

- Colors resolve to CSS variables of the M3 roles; the unplayed track defaults to `secondary-container` and the buffered fill is the
  played color mixed 35% into the track (source: pkg:src/components/MSeekBar.vue:107-126).
- Use `color`, `trackColor` and `timeColor` for brand or video overlays instead of classes; `timeColor` is the way to get white labels over video
  (source: pkg:src/components/MSeekBar.vue:107-126).
- Width is fluid (the root is `min-w-0`); height follows the size and variant. Constrain the width with the parent
  (source: pkg:src/components/MSeekBar.vue:496).
- Over a video use `size="xs"` with `time="none"` or `timeColor`; the track thins and the thumb grows on hover for `line` (source: pkg:src/components/MSeekBar.vue:96-101; pkg:src/components/MSeekBar.vue:231-251).

## Accessibility

- The track is `role="slider"` with `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow` (rounded seconds) and a spoken `aria-valuetext`
  from the locale template `seekBarValue` ("position of duration"); the name is `label` or the locale `seekBar` (source: pkg:src/components/MSeekBar.vue:501-508; pkg:src/components/MSeekBar.vue:155-157).
- The end-time button is labelled with the locale keys `seekBarShowRemaining` and `seekBarShowDuration` (source: pkg:src/components/MSeekBar.vue:579-584).
- Focusable (`tabindex` 0) unless disabled or without a duration, when it drops to -1 and sets `aria-disabled` (source: pkg:src/components/MSeekBar.vue:502; pkg:src/components/MSeekBar.vue:508).
- Provide the Polish strings through your `M3Locale` (`seekBar`, `seekBarValue`, `seekBarShowRemaining`, `seekBarShowDuration`); the default is English
  (source: pkg:src/composables/useLocale.ts:81-84; pkg:src/composables/useLocale.ts:722).
- Touch: the hit height is 32, 40 or 46px by size; `touch-pan-y` keeps vertical page scrolling working (source: pkg:src/components/MSeekBar.vue:96-101; pkg:src/components/MSeekBar.vue:509).

## SSR / Nuxt

- The track width is measured after mount, so on the server the track draws no pieces and the thumb sits at the start edge (its inset offset); the bar takes shape after hydration
  (inferred from source: pkg:src/components/MSeekBar.vue:171-176; pkg:src/components/MSeekBar.vue:189-193; pkg:src/components/MSeekBar.vue:477-484). Reserve its height to avoid layout shift, or wrap it in a client-only block.
- The animation-frame, `performance` and media-query calls are guarded for server use (source: pkg:src/components/MSeekBar.vue:387; pkg:src/components/MSeekBar.vue:396; pkg:src/components/MSeekBar.vue:448-450).
- **Hydration**: no mismatch. The first client render has the same state as the server: `width` is `0` until `onMounted` (so no track pieces and no wave in either), `pos` comes from `modelValue`, `reducedMotion` and the `ResizeObserver` only affect later frames, and the preview bubble needs a pointer. Nothing reads `Date` or `Math.random` while rendering (source: pkg:src/components/MSeekBar.vue:140; pkg:src/components/MSeekBar.vue:167-168; pkg:src/components/MSeekBar.vue:189-191; pkg:src/components/MSeekBar.vue:396; pkg:src/components/MSeekBar.vue:477-486). The visible effect is the bar appearing after hydration, so give the track its height (`s.hit`, 32 to 46px) in a placeholder.
- Nuxt: auto-registered as `<MSeekBar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSeekBar } from '@m3ui-vue/m3ui-vue'

const position = ref(0)
</script>

<template>
  <MSeekBar v-model="position" :duration="215" />
</template>
```

### Typical: drive an audio element

Seek once on `@seek`; keep the bar in sync with `timeupdate`; the bar interpolates between updates while `playing`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSeekBar } from '@m3ui-vue/m3ui-vue'

defineProps<{ src: string }>()

const audio = ref<HTMLAudioElement>()
const position = ref(0)
const duration = ref(0)
const playing = ref(false)

function onSeek(time: number) {
  if (audio.value) audio.value.currentTime = time
}
</script>

<template>
  <div class="flex max-w-md flex-col gap-2">
    <audio
      ref="audio"
      :src="src"
      @loadedmetadata="duration = audio?.duration ?? 0"
      @timeupdate="position = audio?.currentTime ?? 0"
      @play="playing = true"
      @pause="playing = false"
    />
    <MSeekBar v-model="position" :duration="duration" :playing="playing" @seek="onSeek" />
  </div>
</template>
```

### Advanced: chapters, buffered ranges, wavy line and a custom preview

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSeekBar } from '@m3ui-vue/m3ui-vue'

const position = ref(95)
const showRemaining = ref(false)
const chapters: { start: number; title?: string }[] = [
  { start: 0, title: 'Wstęp' },
  { start: 60, title: 'Główna część' },
  { start: 240, title: 'Podsumowanie' },
]
const buffered: [number, number][] = [[0, 130], [200, 260]]
</script>

<template>
  <MSeekBar
    v-model="position"
    v-model:remaining="showRemaining"
    :duration="300"
    :chapters="chapters"
    :buffered="buffered"
    playing
    variant="wavy"
    time="sides"
    :key-step="10"
    label="Postęp nagrania"
  >
    <template #preview="{ formatted, chapter }">
      <div class="rounded-full bg-inverse-surface px-3 py-1 text-label-medium text-inverse-on-surface">
        {{ chapter?.title ?? 'Początek' }} · {{ formatted }}
      </div>
    </template>
  </MSeekBar>
</template>
```

### Nuxt: client-only wrapper

```vue
<!-- nuxt -->
<script setup lang="ts">
const position = defineModel<number>({ default: 0 })
defineProps<{ duration: number }>()
</script>

<template>
  <ClientOnly>
    <MSeekBar v-model="position" :duration="duration" />
    <template #fallback>
      <div class="h-14" />
    </template>
  </ClientOnly>
</template>
```

## Pitfalls

- It seeks nothing by itself: you must set `currentTime` (or similar) in `@seek` or from `v-model`. With `live`, `update:modelValue` fires on every
  scrub move, so avoid heavy work in it (source: pkg:src/components/MSeekBar.vue:270-311).
- Without `duration` (0, NaN, Infinity) the bar is inert and shows `--:--`; set it from `loadedmetadata`, not from the initial attribute
  (source: pkg:src/components/MSeekBar.vue:103-104).
- Keep `playing` and `playbackRate` accurate; if `playing` stays true after a pause, the bar keeps advancing until the next `modelValue`
  update resets it (source: pkg:src/components/MSeekBar.vue:429-476).
- `@scrub` values are the pointer's time, not committed; only `@seek` is the final decision (source: pkg:src/components/MSeekBar.vue:293-311).
- The English default strings (`seekBar`, `seekBarValue`) apply to `aria-label` and the value text; localize them (see Accessibility).
- Seeking by pointer on touch is delayed by the horizontal-move detection (about 4px); a tap seeks on release, not on press (source: pkg:src/components/MSeekBar.vue:311-359).
- Not a replacement for `MSlider`: the value is time, clamped to `0..duration`, and there is no `min`, `max` or `step`.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mseekbar
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MSeekBar.vue
- Used by example apps: music and flick (player seek bars).
