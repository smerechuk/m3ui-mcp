---
name: MAudioPlayer
category: media
entry: "@m3ui-vue/m3ui-vue/media"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAudioPlayer }
related: [MVideoPlayer, useMediaPlayer, MSeekBar, MSlider, MIconButton]
keywords: [audio player, music player, mini player, podcast, media session, seek bar, shuffle, repeat]
sources:
  - "pkg:src/components/MAudioPlayer.vue:1-296"
  - "pkg:src/composables/useMediaPlayer.ts:1-406"
  - "pkg:src/media.ts:1-5"
  - "pkg:src/__tests__/MAudioPlayer.test.ts:1-75"
  - "lib@cdd6293:CHANGELOG.md:1101"
  - "nuxt:dist/module.mjs:8-18"
  - "nuxt:dist/module.mjs:71-76"
  - "pkg:src/components/MVideoPlayer.vue:462-468"
  - "docs@e5c48b9:src/pages/components/media/MAudioPlayer.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MAudioPlayer` is an audio player (not an M3 spec component) in two variants: `mini` (a port of Media3's Compose Material3 `MiniController` card with artwork, title/artist, previous/play/next, and a thin bottom progress line) and `standard` (a full bar with `MSeekBar`, shuffle, repeat, playback speed menu, and volume slider). It plays `src`/`sources` in a hidden `<audio>` element, runs an internal clock with `duration`, or attaches to an external `MediaPlayer` from `useMediaPlayer()` (source: pkg:src/components/MAudioPlayer.vue:1-20; pkg:src/components/MAudioPlayer.vue:181-285).

## Usage

### When to use

- Playing audio tracks, voice notes, podcasts, or synthesized Web Audio clocks (`duration` without `src`) (source: pkg:src/components/MAudioPlayer.vue:35-50; pkg:src/__tests__/MAudioPlayer.test.ts:26-30).
- Persistent mini-bar controller at the bottom of a layout that emits `click` to open a full player view (`variant="mini"`) and shares an external `player` instance across route changes (source: pkg:src/components/MAudioPlayer.vue:4-10; pkg:src/components/MAudioPlayer.vue:175-178).

### When not to use

- Video playback or visual canvas/shader timelines: use `MVideoPlayer`.
- Headless audio or custom player UIs without the built-in bars: use `useMediaPlayer()` directly.
- Short system feedback beeps or warehouse scan chimes: play via Web Audio or `<audio>` directly without rendering full player controls.

## Anatomy and variants

- `variant="mini"`: elevated `surface-container-low` card (`m3-audio-mini`, `shadow-elevation-2`) with 56×56px artwork (or a `music_note` fallback box), truncated `title`/`artist`, 48dp `skip_previous` / play-pause / `skip_next` `MIconButton`s, `#actions` slot, and a 2px bottom progress bar scaled horizontally (source: pkg:src/components/MAudioPlayer.vue:183-210; pkg:src/__tests__/MAudioPlayer.test.ts:12-30).
- `variant="standard"` (default): container-queried vertical stack with header row (`#artwork` + `title`/`artist` + `#actions`), `MSeekBar` (`seekBar`: `slider` default, `line`, or `wavy`; hidden for live streams), transport row (`shuffle`, `skip_previous`, filled play/pause `MIconButton`, `skip_next`, `repeat`), and footer row (`speeds` `MMenu`, mute button, and `MSlider` volume hidden below the sm container breakpoint) (source: pkg:src/components/MAudioPlayer.vue:212-285).
- Slots: `#artwork` (`{ player }`) replaces the cover image/placeholder; `#actions` (`{ player }`) adds extra controls such as favorite or queue buttons (source: pkg:src/components/MAudioPlayer.vue:190-203; pkg:src/components/MAudioPlayer.vue:219-226).

## Behavior

- Creates its own `useMediaPlayer` instance unless `player` is passed (read once at setup); when `player` is given, mounts call `player.attach(...)` and unmounts call `player.attach(undefined)` so playback can survive page navigation (source: pkg:src/components/MAudioPlayer.vue:112-122; pkg:src/components/MAudioPlayer.vue:132-138).
- `hasPrevious` and `hasNext` (default `false`) enable or disable the always-visible previous/next buttons; clicking emits `previous`/`next` (or calls `player.previous()`/`player.next()` with an external `player`) (source: pkg:src/components/MAudioPlayer.vue:122; pkg:src/__tests__/MAudioPlayer.test.ts:48-54).
- `shuffle` and `repeat` buttons are hidden when their props are `undefined`; binding `repeat` cycles `'off' -> 'all' -> 'one'` on click and enables `<audio :loop="true">` when `'one'` (source: pkg:src/components/MAudioPlayer.vue:148-153; pkg:src/components/MAudioPlayer.vue:243-264; pkg:src/__tests__/MAudioPlayer.test.ts:32-46).
- Changing `src` or `sources` calls `audioEl.load()` on post-flush and automatically calls `player.play()` if playback was active or had just ended (source: pkg:src/components/MAudioPlayer.vue:124-130; pkg:src/__tests__/MAudioPlayer.test.ts:63-74).
- In `mini` mode, clicking anywhere outside `<button>`, `<a>`, or `[role="slider"]` emits `click` (source: pkg:src/components/MAudioPlayer.vue:175-178; pkg:src/__tests__/MAudioPlayer.test.ts:19-21).
- Updates Media Session API metadata (`title`, `artist`, `album`, `artwork`) on the lock screen while playing (source: pkg:src/components/MAudioPlayer.vue:116; pkg:src/composables/useMediaPlayer.ts:285-340).

## Styling

- `color` (`'primary'` default) accepts `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or any CSS color string, tinting the filled play button, `MSeekBar`, and mini progress bar (source: pkg:src/components/MAudioPlayer.vue:172-173; pkg:src/components/MAudioPlayer.vue:205; pkg:src/components/MAudioPlayer.vue:236-257).
- `.m3-audio-mini` places `position: relative`, `display: flex`, and `overflow: hidden` inside `@layer base`, so consumer positioning or display utility classes (such as `fixed` or `hidden`) override them cleanly (source: pkg:src/components/MAudioPlayer.vue:287-295; pkg:src/__tests__/MAudioPlayer.test.ts:22-23).

## Accessibility

- Root `<div>` has `role="region"` and an `aria-label` set to `title` or `locale.mediaPlayer` (source: pkg:src/components/MAudioPlayer.vue:185-186; pkg:src/components/MAudioPlayer.vue:214-215).
- Transport, mute, shuffle, repeat, and speed buttons have localized labels via `useLocale()`; artwork `<img>` uses empty `alt` text (source: pkg:src/components/MAudioPlayer.vue:142-170; pkg:src/components/MAudioPlayer.vue:191; pkg:src/components/MAudioPlayer.vue:220).
- In `mini` mode, the root `<div>` has `@click` without `tabindex` or keyboard handler; keyboard users reach the play/skip buttons directly, while opening the full player via card click requires a separate button or `#actions` control (inferred from source: pkg:src/components/MAudioPlayer.vue:183-189).

## SSR / Nuxt

- SSR-safe: `useMediaPlayer` guards `window`, `performance`, and `navigator.mediaSession` checks, and `<audio>` renders purely as markup on the server (source: pkg:src/composables/useMediaPlayer.ts:85-86; pkg:src/composables/useMediaPlayer.ts:279-285).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MAudioPlayer>` from `@m3ui-vue/m3ui-vue/media` with no extra peer packages required (source: nuxt:dist/module.mjs:8-18; nuxt:dist/module.mjs:71-76).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAudioPlayer } from '@m3ui-vue/m3ui-vue/media'
</script>

<template>
  <MAudioPlayer
    src="/audio/briefing.mp3"
    title="Morning Shift Briefing"
    artist="Warehouse Ops"
  />
</template>
```

### Typical: playlist queue with shuffle, repeat, speed menu, and wavy seek bar

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { MAudioPlayer } from '@m3ui-vue/m3ui-vue/media'

const tracks = [
  { src: '/audio/intro.mp3', title: 'Safety Intro', artist: 'App Academy' },
  { src: '/audio/scanner.mp3', title: 'Scanner Pairing', artist: 'App Academy' },
]

const index = ref(0)
const playing = ref(false)
const shuffle = ref(false)
const repeat = ref<'off' | 'all' | 'one'>('off')
const bookmarked = ref(false)

const current = computed(() => tracks[index.value]!)
const hasNext = computed(() => repeat.value === 'all' || index.value < tracks.length - 1)

function nextTrack() {
  index.value = (index.value + 1) % tracks.length
}

function prevTrack() {
  index.value = Math.max(0, index.value - 1)
}

function onEnded() {
  if (hasNext.value) nextTrack()
}
</script>

<template>
  <MAudioPlayer
    v-model:playing="playing"
    v-model:shuffle="shuffle"
    v-model:repeat="repeat"
    :src="current.src"
    :title="current.title"
    :artist="current.artist"
    :has-previous="index > 0"
    :has-next="hasNext"
    :speeds="[0.75, 1, 1.25, 1.5, 2]"
    seek-bar="wavy"
    @previous="prevTrack"
    @next="nextTrack"
    @ended="onEnded"
  >
    <template #actions>
      <MIconButton
        icon="bookmark"
        label="Bookmark"
        :checked="bookmarked"
        @update:checked="bookmarked = $event"
      />
    </template>
  </MAudioPlayer>
</template>
```

### Advanced: mini controller sharing an external useMediaPlayer clock

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAudioPlayer, useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'

const player = useMediaPlayer({
  duration: 180,
  metadata: { title: 'Ambient Warehouse Tone', artist: 'Synth Clock' },
})
const expanded = ref(false)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MAudioPlayer
      v-if="!expanded"
      variant="mini"
      :player="player"
      title="Ambient Warehouse Tone"
      artist="Synth Clock"
      @click="expanded = true"
    />
    <MAudioPlayer
      v-else
      :player="player"
      title="Ambient Warehouse Tone"
      artist="Synth Clock"
      :speeds="[1, 1.5]"
    />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const playing = ref(false)
</script>

<template>
  <MAudioPlayer v-model:playing="playing" src="/audio/announcement.mp3" title="Dispatch Notice" />
</template>
```

## Pitfalls

- `shuffle` and `repeat` are hidden unless explicitly passed (`!== undefined`), and `MAudioPlayer` does not manage a queue—you must track order and handle `@previous`, `@next`, and `@ended` (source: pkg:src/components/MAudioPlayer.vue:6-10; pkg:src/components/MAudioPlayer.vue:243-264).
- Passing `player` reads the prop once at setup; swapping the `MediaPlayer` object reference later has no effect (source: pkg:src/components/MAudioPlayer.vue:49-50; pkg:src/components/MAudioPlayer.vue:112).
- `autoplay` with sound is blocked by browsers prior to a user gesture; unlike `MVideoPlayer`, `MAudioPlayer` does not automatically fall back to muted autoplay when blocked (source: pkg:src/components/MAudioPlayer.vue:134; pkg:src/components/MVideoPlayer.vue:462-468).
- **Two-way `currentTime` has a 0.5 s dead zone**: the component emits `update:currentTime` on every media time update and only seeks when the bound value differs from the player's by more than 0.5 s, so writing back the emitted value is safe, but programmatic seeks of less than half a second are ignored (source: pkg:src/components/MAudioPlayer.vue:122; pkg:src/components/MAudioPlayer.vue:122).
- **`playing` is applied after mount**: `playing: true` or `autoplay` starts playback in `onMounted` (client only, subject to the browser's autoplay policy); the `playing` watcher has no `immediate`, so the initial value of the prop is applied only through that mount hook (source: pkg:src/components/MAudioPlayer.vue:122; pkg:src/components/MAudioPlayer.vue:132-135).
- **The mini card is always clickable-looking**: it carries `cursor-pointer` even when you do not listen to `click`, and a click on the artwork or text (anything except `button`, `a`, `[role=slider]`) emits `click` (source: pkg:src/components/MAudioPlayer.vue:175-177; pkg:src/components/MAudioPlayer.vue:187).
- **The hidden audio element is not configurable**: it is a plain `<audio>` with metadata preloading and `<source>` children, with no controls attribute or cross-origin setting and no way to set other attributes; cross-origin files that need CORS (for example for a Web Audio analyser) must be handled with your own element and `useMediaPlayer()` (source: pkg:src/components/MAudioPlayer.vue:207; pkg:src/components/MAudioPlayer.vue:281).
- **Long titles are truncated, not wrapped**: `title` and `artist` are `truncate` in a `min-w-0 flex-1` column in both variants (source: pkg:src/components/MAudioPlayer.vue:196-198; pkg:src/components/MAudioPlayer.vue:222-224).
- In `standard` mode, the volume `MSlider` is hidden on containers narrower than the sm container breakpoint (`hidden w-28`), leaving only the mute toggle button on narrow screens (source: pkg:src/components/MAudioPlayer.vue:278).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/media/MAudioPlayer.vue and https://m3ui.dev/components/media/maudioplayer
- Used by example apps: `files` (https://m3ui.dev/examples/files).
