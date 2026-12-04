---
name: MVideoPlayer
category: media
entry: "@m3ui-vue/m3ui-vue/media"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVideoPlayer }
related: [MAudioPlayer, useMediaPlayer, MSeekBar, MSlider, MLoadingIndicator, MMenu]
keywords: [video player, media3, hls, subtitles, webvtt, fullscreen, picture in picture, chapters, gestures, odtwarzacz wideo, napisy, pełny ekran, rozdziały]
sources:
  - "pkg:src/components/MVideoPlayer.vue:1-839"
  - "pkg:src/composables/useMediaPlayer.ts:1-406"
  - "pkg:src/media.ts:1-5"
  - "pkg:src/__tests__/MVideoPlayer.test.ts:1-201"
  - "lib@63e26b0:CHANGELOG.md:388"
  - "nuxt:dist/module.mjs:7-17"
  - "nuxt:dist/module.mjs:56-61"
  - "docs@a6d865f:src/pages/components/media/MVideoPlayer.vue"
  - "docs@a6d865f:src/examples/files/components/Viewer.vue:70"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MVideoPlayer` is a Media3 Compose Material3-inspired video player with three control slots (`#top`, `#center`, `#bottom`), dark scrim overlays, morphing play/pause button, `MSeekBar` chapters, WebVTT subtitles, speed/quality settings `MMenu`, PiP, fullscreen, mouse/touch gestures, keyboard shortcuts, `#media` custom clock rendering, and optional `hls.js` streaming (source: pkg:src/components/MVideoPlayer.vue:1-74; pkg:src/components/MVideoPlayer.vue:550-821).

## Usage

### When to use

- Playing MP4/WebM/HLS (`.m3u8`) videos with chapters, WebVTT subtitle tracks, playback speeds, and responsive touch/mouse/keyboard controls (source: pkg:src/components/MVideoPlayer.vue:88-161; pkg:src/__tests__/MVideoPlayer.test.ts:33-47).
- Driving custom visualizers (canvas, WebGL shader, SVG animation) through `#media` over a `duration` clock with full transport, seek, speed, and fullscreen support (source: pkg:src/components/MVideoPlayer.vue:565-572; pkg:src/__tests__/MVideoPlayer.test.ts:49-59).

### When not to use

- Audio-only playback or mini-bar music controllers: use `MAudioPlayer`.
- Background decorative looping clips with no user controls or poster: a native `<video autoplay muted loop playsinline>` is lighter.

## Anatomy and variants

- Root element (`m3-video-player`): `bg-black text-white overflow-hidden select-none` with inline `aspectRatio` (`'16/9'` default; `'auto'` omits inline aspect ratio) and `fit` (`'contain'` default or `'cover'`) (source: pkg:src/components/MVideoPlayer.vue:130-132; pkg:src/components/MVideoPlayer.vue:551-563).
- Center controls (`#center`): large `primary-container` play/pause button (circle when paused, squared `0.3 * size` radius when playing), skip back/forward buttons (unless live), and previous/next buttons when either `hasPrevious` or `hasNext` is true (source: pkg:src/components/MVideoPlayer.vue:516-518; pkg:src/components/MVideoPlayer.vue:663-729).
- Bottom controls (`#bottom`): `MSeekBar` (`MSeekBar.variant="line"`, `chapters`), time & current chapter title (or red `LIVE` badge when `duration === Infinity`), expandable volume `MSlider` + mute button, CC subtitle toggle (when `tracks` provided), settings `MMenu` (speed, subtitles, HLS quality, `#settings` slot), PiP button, and fullscreen button (source: pkg:src/components/MVideoPlayer.vue:732-817).
- Compact mode (`width < 480px` via `ResizeObserver`): shrinks center buttons (`64/48/40` px vs `80/56/48` px), hides chapter title, hover volume slider, and PiP button (source: pkg:src/components/MVideoPlayer.vue:220-222; pkg:src/components/MVideoPlayer.vue:516; pkg:src/components/MVideoPlayer.vue:755-800).
- Additional slots: `#top`, `#end` (`{ player, replay }`), and `#error` (`{ error }`) (source: pkg:src/components/MVideoPlayer.vue:638-660).

## Behavior

- Controls auto-hide after `hideDelay` (`3000` ms default) while playing, staying visible while paused, ended, menu open, or hovered over controls (source: pkg:src/components/MVideoPlayer.vue:225-239).
- Gestures on the picture surface: mouse click plays/pauses with flash feedback, double-click toggles fullscreen; touch tap toggles controls (260 ms wait), double-tap on the left/right 35% skips `seekStep` (`10` s default, accumulating consecutive taps within 1 s), and holding for 500 ms plays at `2×` speed until released (source: pkg:src/components/MVideoPlayer.vue:268-315; pkg:src/__tests__/MVideoPlayer.test.ts:81-149).
- Keyboard shortcuts (when player has focus, outside form controls): `Space`/`K` play/pause, `J`/`L` skip ±`seekStep`, `ArrowLeft`/`ArrowRight` skip ±5 s, `ArrowUp`/`ArrowDown` volume ±5%, `0`–`9` jump to 0%–90%, `Home`/`End` jump to start/end, `F` fullscreen, `M` mute, `C` toggle subtitles, `<`/`>` change speed, `Escape` exits fullscreen (source: pkg:src/components/MVideoPlayer.vue:428-461; pkg:src/__tests__/MVideoPlayer.test.ts:61-79).
- HLS: plays `.m3u8` natively if `canPlayType('application/vnd.apple.mpegurl')` is truthy; otherwise calls `props.hls()` (e.g. `() => import('hls.js')`), attaches `Hls`, and populates the Quality submenu in settings (source: pkg:src/components/MVideoPlayer.vue:386-423; pkg:src/__tests__/MVideoPlayer.test.ts:175-192).
- `autoplay`: attempts unmuted playback and automatically retries muted if `player.blocked` becomes true (source: pkg:src/components/MVideoPlayer.vue:485-491).

## Styling

- Controls always use white icons/text over dark gradient scrims (`from-black/60` top, `from-black/75` bottom) and glass pill backgrounds (`rgb(0 0 0 / 0.38)`), regardless of light or dark app theme; only the play button and `MSeekBar` filled track use theme `color` (`'primary'` default) and `--color-primary-container` (source: pkg:src/components/MVideoPlayer.vue:512-517; pkg:src/components/MVideoPlayer.vue:599-603; pkg:src/components/MVideoPlayer.vue:695-748).
- `.m3-video-player` defines `position: relative` in `@layer base`, allowing consumer positioning utilities like `absolute` to override it (source: pkg:src/components/MVideoPlayer.vue:824-827; pkg:src/__tests__/MVideoPlayer.test.ts:194-200).

## Accessibility

- Root element carries `role="region"`, an `aria-label` set to `title` or `locale.mediaPlayer`, and `tabindex="-1"` for keyboard shortcuts; all icon buttons use localized labels via `useLocale()` (source: pkg:src/components/MVideoPlayer.vue:554-556; pkg:src/components/MVideoPlayer.vue:656-813).
- WebVTT `<track>` elements render natively inside `<video>` and use `video::cue` styling with a 75% `--color-scrim` backdrop (source: pkg:src/components/MVideoPlayer.vue:586-594; pkg:src/components/MVideoPlayer.vue:828-831).
- When only one of `hasPrevious` or `hasNext` is true, the missing button stays rendered with `aria-disabled="true"` and `tabindex="-1"` (source: pkg:src/components/MVideoPlayer.vue:665-727).

## SSR / Nuxt

- SSR-safe: `ResizeObserver`, `document.pictureInPictureEnabled`, `fullscreenchange` listeners, and HLS initialization run on client mount; `useMediaPlayer` guards browser globals (source: pkg:src/components/MVideoPlayer.vue:472-492; pkg:src/composables/useMediaPlayer.ts:85-86).
- Nuxt: `@m3ui-vue/nuxt` auto-imports `<MVideoPlayer>` from `@m3ui-vue/m3ui-vue/media` with no required peer dependencies (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MVideoPlayer } from '@m3ui-vue/m3ui-vue/media'
</script>

<template>
  <MVideoPlayer src="/videos/packing-station-tour.mp4" poster="/videos/poster.jpg" title="Station Tour" />
</template>
```

### Typical: subtitles, chapters, and playlist navigation

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MVideoPlayer } from '@m3ui-vue/m3ui-vue/media'

type VideoTrack = NonNullable<InstanceType<typeof MVideoPlayer>['$props']['tracks']>[number]

const clips = [
  { src: '/videos/box-seal.mp4', title: 'Carton Sealing' },
  { src: '/videos/pallet-wrap.mp4', title: 'Pallet Wrapping' },
]
const idx = ref(0)
const playing = ref(false)
const currentClip = computed(() => clips[idx.value]!)

const tracks: VideoTrack[] = [
  { src: '/subs/training-pl.vtt', srclang: 'pl', label: 'Polski', default: true },
  { src: '/subs/training-en.vtt', srclang: 'en', label: 'English' },
]

const chapters = [
  { start: 0, title: 'Preparation' },
  { start: 45, title: 'Label Placement' },
]
</script>

<template>
  <MVideoPlayer
    v-model:playing="playing"
    :src="currentClip.src"
    :title="currentClip.title"
    :tracks="tracks"
    :chapters="chapters"
    :has-previous="idx > 0"
    :has-next="idx < clips.length - 1"
    crossorigin="anonymous"
    class="rounded-xl"
    @previous="idx--"
    @next="idx++"
  />
</template>
```

### Advanced: custom #media canvas clock, #settings, and #end overlay

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MMenuItem } from '@m3ui-vue/m3ui-vue'
import { MVideoPlayer } from '@m3ui-vue/m3ui-vue/media'

const showGrid = ref(true)
</script>

<template>
  <MVideoPlayer :duration="30" title="Conveyor Simulation" class="rounded-xl">
    <template #media="{ time }">
      <svg viewBox="0 0 320 180" class="h-full w-full bg-surface-container-highest">
        <line v-if="showGrid" x1="0" y1="90" x2="320" y2="90" stroke="currentColor" class="text-outline-variant" />
        <rect :x="(time * 20) % 300" y="70" width="28" height="20" rx="4" class="fill-primary" />
      </svg>
    </template>
    <template #settings>
      <MMenuItem v-model:checked="showGrid" icon="grid_on">Show guide line</MMenuItem>
    </template>
    <template #end="{ replay }">
      <div class="flex h-full flex-col items-center justify-center gap-3 bg-scrim/70 text-white">
        <p class="text-title-medium">Simulation finished</p>
        <MButton variant="tonal" icon="replay" @click="replay">Run again</MButton>
      </div>
    </template>
  </MVideoPlayer>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const playing = ref(false)
</script>

<template>
  <MVideoPlayer v-model:playing="playing" src="/videos/onboarding.mp4" title="Onboarding" class="rounded-xl" />
</template>
```

## Pitfalls

- Subtitles (`tracks`) hosted on another origin fail to load unless `crossorigin="anonymous"` is set AND the video host returns CORS headers, because `<track>` inherits the `<video>` element's CORS mode (source: pkg:src/components/MVideoPlayer.vue:138-141; pkg:src/components/MVideoPlayer.vue:582).
- `player` is read once at setup and is not reactive to prop replacement (source: pkg:src/components/MVideoPlayer.vue:103-104; pkg:src/components/MVideoPlayer.vue:182).
- Fullscreen calls `document.documentElement.requestFullscreen()` and puts `fixed inset-0 z-400` on the player so teleported `MMenu` popups stay visible above the video; on iPhone Safari without element Fullscreen API, it delegates to `video.webkitEnterFullscreen()`, where custom slots and menus are not shown (source: pkg:src/components/MVideoPlayer.vue:317-335).
- In `object-contain` mode, if the video's natural aspect ratio is within 2% of the box ratio, `MVideoPlayer` automatically switches to `object-cover` to avoid sub-pixel black bars along rounded corners (source: pkg:src/components/MVideoPlayer.vue:534-547).
- **`hls.js` is not a peer dependency**: HLS on browsers without native HLS (everything but Safari) only works if you install `hls.js` yourself and pass `:hls="() => import('hls.js')"`; without the prop an `.m3u8` source is left to the browser and fails silently on Chromium/Firefox. It is a lazy import, so it never enters the bundle otherwise (source: pkg:src/components/MVideoPlayer.vue:60; pkg:src/components/MVideoPlayer.vue:142-143; pkg:src/components/MVideoPlayer.vue:403-411).
- **Responsive controls flip after mount**: `width` starts at `640` (so `compact`, below 480 px, is false on the server and on the first client render) and is replaced by the real width in `onMounted`; on narrow screens the compact control layout appears one frame later (no hydration mismatch). Size comes from the parent width and the inline `aspect-ratio` (default `16/9`); a fixed height class competes with it (source: pkg:src/components/MVideoPlayer.vue:157; pkg:src/components/MVideoPlayer.vue:220-221; pkg:src/components/MVideoPlayer.vue:472-475; pkg:src/components/MVideoPlayer.vue:557-559).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/media/MVideoPlayer.vue and https://m3ui.dev/components/media/mvideoplayer
- Used by example apps: `files` (https://m3ui.dev/examples/files).
