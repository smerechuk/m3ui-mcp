---
name: useMediaPlayer
kind: composable
entry: "@m3ui-vue/m3ui-vue/media"
nuxt: { autoImport: true, name: useM3MediaPlayer }
ssr: ok
since: "1.3.0"
related: [MAudioPlayer, MVideoPlayer, MSeekBar, MSlider, MIconButton]
keywords: [media player, audio, video, play, pause, seek, volume, playback rate, media session, lock screen controls, clock, custom player, odtwarzacz, dźwięk, wideo, odtwarzanie, pauza, przewijanie, głośność, własny odtwarzacz]
sources:
  - "pkg:src/composables/useMediaPlayer.ts"
  - "pkg:src/components/MAudioPlayer.vue"
  - "pkg:src/components/MVideoPlayer.vue"
  - "pkg:src/__tests__/useMediaPlayer.test.ts"
  - "pkg:src/media.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useMediaPlayer.vue"
  - "docs@b784151:src/examples/files/README.md"
  - "https://m3ui.dev/composables/usemediaplayer.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Reactive state and controls for something that plays: it drives an `<audio>` or `<video>` element (`media` option) or, without one, runs its own clock over `duration`; the writable parts act on the media when written and, with `metadata`, the player takes the browser's Media Session (lock screen and notification controls) while it plays (source: pkg:src/composables/useMediaPlayer.ts:91-107).

## Usage

- Use it to build a player UI of your own, or to keep one player alive across pages and hand it to `MAudioPlayer` / `MVideoPlayer` through their `player` prop (source: pkg:src/composables/useMediaPlayer.ts:91-96; pkg:src/components/MAudioPlayer.vue:8-10).
- With a file: `useMediaPlayer({ media: audioRef })`, where `media` is a ref or getter of an `HTMLMediaElement` (it may come and go) (source: pkg:src/composables/useMediaPlayer.ts:13-18).
- Without a file (a canvas, shader, generated audio): `useMediaPlayer({ duration: 90 })`; time then advances on `requestAnimationFrame` at the current `rate`, and `loop` restarts it at the end (source: pkg:src/composables/useMediaPlayer.ts:126-168; pkg:src/__tests__/useMediaPlayer.test.ts:36-74).
- Options: `metadata`, `onPrevious` / `onNext`, `hasPrevious` / `hasNext` (default: whether the handler was given), `seekStep` (default 10 s), `loop` (clock only; with `media` set the element's own `loop`) (source: pkg:src/composables/useMediaPlayer.ts:12-35; pkg:src/composables/useMediaPlayer.ts:394-395).
- The `MAudioPlayer` and `MVideoPlayer` components create one of these when no `player` prop is passed, so you need the composable only for a custom UI or a long-lived player (source: pkg:src/components/MAudioPlayer.vue:111-120; pkg:src/components/MVideoPlayer.vue:182).

## Returns

| Field | Meaning |
|---|---|
| `media` | Driven element or `null` (clock, or not mounted yet) (source: pkg:src/composables/useMediaPlayer.ts:38-39) |
| `playing`, `currentTime`, `rate`, `volume`, `muted` | Writable computed refs: writing plays or pauses, seeks, changes speed, sets volume 0 to 1 (clamped), mutes (source: pkg:src/composables/useMediaPlayer.ts:352-378) |
| `duration` | Seconds; `0` until known; `Infinity` for a live stream (source: pkg:src/composables/useMediaPlayer.ts:44-45) |
| `buffered`, `waiting`, `ended`, `live`, `error`, `blocked` | Loaded ranges `[[start, end], ...]`; stalled for data (writable for the clock); reached the end; infinite duration; the element's `MediaError`; the browser refused autoplay (source: pkg:src/composables/useMediaPlayer.ts:46-63) |
| `hasPrevious`, `hasNext` | Whether the previous / next buttons make sense (source: pkg:src/composables/useMediaPlayer.ts:394-395) |
| `play()`, `pause()`, `toggle()`, `seek(t)`, `skip(s?)`, `stop()`, `previous()`, `next()` | Actions; `skip` moves by `seekStep` by default, negative goes back (source: pkg:src/composables/useMediaPlayer.ts:233-273; pkg:src/composables/useMediaPlayer.ts:396-403) |
| `attach(el)` | Drive this element instead of `media` (`null`: the clock; `undefined`: back to `media`) (source: pkg:src/composables/useMediaPlayer.ts:78-82; pkg:src/composables/useMediaPlayer.ts:404) |

## Lifecycle and SSR

- Safe on the server: element listeners and the animation frame exist only when a media element is attached or `window` exists, and `requestAnimationFrame` is guarded by `hasWindow` (source: pkg:src/composables/useMediaPlayer.ts:85-87; pkg:src/composables/useMediaPlayer.ts:158-162).
- Cleanup is registered with `onScopeDispose` only when there is a current effect scope: it cancels the frame, removes element listeners and releases the Media Session. Created inside a page component, it stops with the page (source: pkg:src/composables/useMediaPlayer.ts:342-349).
- To outlive navigation, create it in a long-lived scope (a module, a plugin, `app.vue`) and pass it as `player` to the components; they read the prop once (source: pkg:src/components/MAudioPlayer.vue:48-49; pkg:src/components/MVideoPlayer.vue:103-104) (inferred from source: pkg:src/composables/useMediaPlayer.ts:342-349).
- Nuxt: auto-imported as `useM3MediaPlayer`; the media entry has no optional peer dependency, so it is always registered (source: nuxt:dist/module.mjs:7-18; nuxt:dist/module.mjs:64-69).

## Behavior

- The element's events are mirrored into state (`play`, `playing`, `pause`, `waiting`, `canplay`, `seeked`, `timeupdate`, `durationchange`, `loadedmetadata`, `progress`, `ratechange`, `volumechange`, `ended`, `error`, `emptied`) (source: pkg:src/composables/useMediaPlayer.ts:189-205).
- A volume, rate, mute or start position set before the element exists is applied to it when it arrives (source: pkg:src/composables/useMediaPlayer.ts:219-224; pkg:src/__tests__/useMediaPlayer.test.ts:114-123).
- `play()` after the end seeks to 0 first. If the browser rejects `el.play()` with `NotAllowedError` (autoplay with sound before a gesture) `blocked` becomes true and `playing` stays false (source: pkg:src/composables/useMediaPlayer.ts:234-251; pkg:src/__tests__/useMediaPlayer.test.ts:125-130).
- `seek` clamps to `0..duration`, does nothing for a live stream, and sets `ended` back to false when you move before the end (source: pkg:src/composables/useMediaPlayer.ts:258-270; pkg:src/__tests__/useMediaPlayer.test.ts:75-84).
- `attach(el)` swaps the driven element: rate, volume and mute carry over, and `attach(undefined)` returns to the clock or the `media` option (source: pkg:src/composables/useMediaPlayer.ts:208-231; pkg:src/__tests__/useMediaPlayer.test.ts:132-148).
- Clock: stops at the end with `ended` true (or loops with `loop`); `waiting.value = true` freezes it, which lets you simulate buffering (source: pkg:src/composables/useMediaPlayer.ts:134-157; pkg:src/__tests__/useMediaPlayer.test.ts:37-73).
- Media Session: only when the `metadata` option is passed (even as `null`). The player that last started playing owns the single session; it sets metadata, play / pause / stop / seek handlers, previous / next only if the callbacks exist, and the playback position (source: pkg:src/composables/useMediaPlayer.ts:88-89; pkg:src/composables/useMediaPlayer.ts:315-330; pkg:src/__tests__/useMediaPlayer.test.ts:150-182).
- Metadata `artwork` takes URLs or `{ src, sizes, type }`; when the owner is disposed the session is cleared (source: pkg:src/composables/useMediaPlayer.ts:3-10; pkg:src/composables/useMediaPlayer.ts:333-340).

## Examples

### Minimal: audio element with a play button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'

const audio = ref<HTMLAudioElement>()
const player = useMediaPlayer({ media: audio })
</script>

<template>
  <audio ref="audio" src="/sounds/ding.mp3" preload="auto" />
  <button type="button" @click="player.toggle()">
    {{ player.playing.value ? 'Pauza' : 'Odtwórz' }}
  </button>
</template>
```

### Typical: your own controls with a seek bar and Media Session

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MSlider } from '@m3ui-vue/m3ui-vue'
import { useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'

const props = defineProps<{ src: string; title: string; artist?: string }>()
const audio = ref<HTMLAudioElement>()

const player = useMediaPlayer({
  media: audio,
  metadata: () => ({ title: props.title, artist: props.artist }),
})

function fmt(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}
</script>

<template>
  <div class="flex items-center gap-3 p-3">
    <audio ref="audio" :src="src" preload="metadata" />
    <MIconButton :icon="player.playing.value ? 'pause' : 'play_arrow'" :label="player.playing.value ? 'Pauza' : 'Odtwórz'" variant="filled" @click="player.toggle()" />
    <MSlider
      class="flex-1"
      :model-value="player.currentTime.value"
      :min="0"
      :max="player.duration.value || 1"
      :disabled="player.live.value || !player.duration.value"
      @update:model-value="(v) => player.seek(Array.isArray(v) ? v[0]! : v)"
    />
    <span class="tabular-nums">{{ fmt(player.currentTime.value) }} / {{ fmt(player.duration.value) }}</span>
    <p v-if="player.blocked.value" role="status">Naciśnij odtwórz, przeglądarka zablokowała autoodtwarzanie.</p>
  </div>
</template>
```

### Advanced: one player that survives page changes, shown by MAudioPlayer

```ts
// player.ts: a module-level, detached scope keeps the player alive between pages
import { effectScope, ref } from 'vue'
import { useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'

export const current = ref({ title: '', src: '' })

const scope = effectScope(true)
export const player = scope.run(() =>
  useMediaPlayer({
    metadata: () => ({ title: current.value.title }),
    duration: 90,
  }),
)!
```

```vue
<script setup lang="ts">
import { MAudioPlayer } from '@m3ui-vue/m3ui-vue/media'
import { player, current } from './player'

current.value = { title: 'Dźwięk testowy', src: '' }
</script>

<template>
  <!-- The component reads `player` once and drives it; it keeps playing when this page is left and another shows the bar -->
  <MAudioPlayer variant="mini" :player="player" title="Dźwięk testowy" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const audio = ref<HTMLAudioElement>()
const player = useM3MediaPlayer({ media: audio })
</script>

<template>
  <audio ref="audio" src="/sounds/ding.mp3" />
  <button type="button" @click="player.toggle()">Odtwórz</button>
</template>
```

## Pitfalls

- Without the `metadata` option the Media Session is never touched: there are no lock screen controls. Pass `metadata: () => null` if you want the session claimed but no title yet (source: pkg:src/composables/useMediaPlayer.ts:315-318; pkg:src/composables/useMediaPlayer.ts:331).
- There is one Media Session per page; if two players pass `metadata`, the one that played last owns it (source: pkg:src/composables/useMediaPlayer.ts:88-89).
- `playing`, `currentTime`, `rate`, `volume` and `muted` are writable computed refs: use `.value` in script, and note `playing.value = true` calls `play()` without awaiting it (source: pkg:src/composables/useMediaPlayer.ts:352-356).
- Autoplay with sound before a user gesture is refused by browsers; watch `blocked` and show a play button (source: pkg:src/composables/useMediaPlayer.ts:62-63; pkg:src/composables/useMediaPlayer.ts:246-248).
- For a live stream `duration` is `Infinity` and `seek` does nothing; disable the seek bar (source: pkg:src/composables/useMediaPlayer.ts:44-45; pkg:src/composables/useMediaPlayer.ts:258-260).
- With the clock, `loop` is an option here, not on an element; with `media` set the element's `loop` attribute (source: pkg:src/composables/useMediaPlayer.ts:33-34).
- When a component with an external `player` unmounts it calls `player.attach(undefined)`, so the shared player falls back to its own `media` option or clock and its state (`playing`, `currentTime`) stops following the removed element. A new page must mount a player component (or `attach` an element) again to continue (source: pkg:src/components/MAudioPlayer.vue:156-160; pkg:src/components/MVideoPlayer.vue:478-501).
- The scope-dispose cleanup removes listeners and releases the Media Session but does not pause the element: a `<audio>` you created yourself keeps playing until you call `pause()` or remove it (source: pkg:src/composables/useMediaPlayer.ts:342-349).
- The Media Session is claimed on the element's `play` event (or on `play()` of the clock), not when the composable is created; before the first play `navigator.mediaSession` is untouched (source: pkg:src/composables/useMediaPlayer.ts:190; pkg:src/composables/useMediaPlayer.ts:238-241).
- `MAudioPlayer` / `MVideoPlayer` read their `player` prop once; swapping it later has no effect (source: pkg:src/components/MAudioPlayer.vue:48-49).
- In a clock player `volume` and `muted` change only the state; there is no element to apply them to, so you apply them to your own audio source (inferred from source: pkg:src/composables/useMediaPlayer.ts:365-378).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useMediaPlayer.vue ; site: https://m3ui.dev/composables/usemediaplayer.
- Example app `files` uses `MAudioPlayer` / `MVideoPlayer` (the components built on this composable) in its viewer: https://m3ui.dev/examples/files.
