---
name: MAudioRecorder
category: media
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MAudioRecorder }
related: [MCameraCapture, MFileUpload]
keywords: [audio, recorder, voice, microphone, waveform, recording, voice note, nagrywanie, mikrofon, notatka głosowa, fala dźwiękowa, nagranie audio]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAudioRecorder.vue:1-334"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MAudioRecorder` records voice notes with the microphone: a record button, a live animated waveform and timer while recording (pause, resume, stop, discard), then playback over its own waveform (play / pause). The recording comes out as `{ blob, url, duration, mimeType, peaks }` via the `record` event and `v-model`. Records in WebM/Opus (Chrome/Firefox) or MP4/AAC (Safari). The microphone is on only while recording. Needs a secure page (https or localhost) (source: pkg:dist/api.json).

## Usage

### When to use

- Voice notes, audio messages, or voice memos in messaging or note-taking apps.
- Recording audio for forms (voice feedback, dictation input).

### When not to use

- Full audio editing: a specialised library is needed.
- When a simple file upload is enough: use `MFileUpload` with an audio MIME filter.

## Behavior
**`modelValue`** (`AudioRecording | null`): the used recording, or `null` after Discard.

**`maxDuration`** (`number`, default `0`): stop recording automatically after this many seconds. `0` means no limit.

**`instant`** (`boolean`, default `false`): skip the review step — a stopped recording is used immediately.

**`bars`** (`number`, default `40`): number of bars in the waveform display.

**`mimeType`** (`string`): request a specific MIME type when the browser supports it.

**Events**: `record({ blob, url, duration, mimeType, peaks })` when the recording is used; `error('denied' | 'unavailable' | 'unsupported' | 'failed')` when the microphone fails.

Exposed: `start()`, `stop()`, `pause()`, `resume()`, `discard()`.

## Styling

- **Layout**: the single root is `m3-audio-recorder flex min-h-14 items-center gap-2 rounded-full bg-surface-container-high` (a pill that fills the width of its parent as a block flex container); `class`/`style` fall through to it (source: pkg:src/components/MAudioRecorder.vue:271-272).

## SSR / Nuxt

- No `<ClientOnly>` is needed: `navigator`, `MediaRecorder`, `AudioContext` and `getUserMedia` are touched only inside `start()` (after a click), with `typeof` guards, and the initial state is `idle` on both server and client. Support is detected at click time (`unsupported` error if there is no `getUserMedia` or `MediaRecorder`), so Safari-less or http pages only learn after the press (source: pkg:src/components/MAudioRecorder.vue:57; pkg:src/components/MAudioRecorder.vue:112-114; pkg:src/components/MAudioRecorder.vue:135).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAudioRecorder } from '@m3ui-vue/m3ui-vue'

const recording = ref<{ blob: Blob; url: string; duration: number; mimeType: string; peaks: number[] } | null>(null)
</script>

<template>
  <MAudioRecorder v-model="recording" :max-duration="120" />
  <p v-if="recording">Duration: {{ recording.duration.toFixed(1) }}s</p>
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
function onStop(r: { url: string; duration: number }) {
  console.log('Recording ready:', r.url)
}
</script>
<template>
  <MAudioRecorder @record="onStop" />
</template>
```

### With max duration limit

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAudioRecorder } from '@m3ui-vue/m3ui-vue'

const result = ref<{ url: string; duration: number } | null>(null)

function onRecord(r: { url: string; duration: number }) {
  result.value = r
}
</script>
<template>
  <MAudioRecorder :max-duration="30" @record="onRecord" />
  <p v-if="result">Duration: {{ result.duration.toFixed(1) }}s</p>
</template>
```

## Pitfalls
- Requires a secure context (https or localhost). On plain http the microphone permission cannot be requested.
- The component handles the denied/unavailable permission state with a user-visible message; handle the `error` event for custom error UI.
- The `peaks` array in the recording output can be passed directly to `MAudioPlayer`-compatible waveform displays.
- Not SSR-compatible: render it only client-side (`<ClientOnly>` in Nuxt).
- **Container format varies by browser**: the recorder picks the first supported type from `mimeType`, `audio/webm;codecs=opus`, `audio/mp4`, `audio/ogg;codecs=opus`, `audio/webm`, so the resulting `Blob` is WebM/Opus on Chromium/Firefox and MP4 on Safari; do not assume `.webm` when uploading (source: pkg:src/components/MAudioRecorder.vue:79-83).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/media/MAudioRecorder.vue and https://m3ui.dev/components/media/maudiorecorder