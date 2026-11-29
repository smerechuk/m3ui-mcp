---
name: MAudioRecorder
category: media
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: no
peerDependencies: []
nuxt: { autoImport: true, name: MAudioRecorder }
related: [MCameraCapture, MFileUpload]
keywords: [audio, recorder, voice, microphone, waveform, recording, voice note, nagrywanie, mikrofon, notatka głosowa, fala dźwiękowa, nagranie audio]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "api.json"
---

## Summary

`MAudioRecorder` records voice notes with the microphone: a record button, a live animated waveform and timer while recording (pause, resume, stop, discard), then playback over its own waveform (play / pause). The recording comes out as `{ blob, url, duration, mimeType, peaks }` via the `record` event and `v-model`. Records in WebM/Opus (Chrome/Firefox) or MP4/AAC (Safari). The microphone is on only while recording. Needs a secure page (https or localhost) (source: pkg:dist/api.json).

## Usage

### When to use

- Voice notes, audio messages, or voice memos in messaging or note-taking apps.
- Recording audio for forms (voice feedback, dictation input).

### When not to use

- Full audio editing: a specialised library is needed.
- When a simple file upload is enough: use `MFileUpload` with `accept="audio/*"`.

## Props and API

**`modelValue`** (`AudioRecording | null`): the used recording, or `null` after Discard.

**`maxDuration`** (`number`, default `0`): stop recording automatically after this many seconds. `0` means no limit.

**`instant`** (`boolean`, default `false`): skip the review step — a stopped recording is used immediately.

**`bars`** (`number`, default `40`): number of bars in the waveform display.

**`mimeType`** (`string`): request a specific MIME type when the browser supports it.

**Events**: `record({ blob, url, duration, mimeType, peaks })` when the recording is used; `error('denied' | 'unavailable' | 'unsupported' | 'failed')` when the microphone fails.

Exposed: `start()`, `stop()`, `pause()`, `resume()`, `discard()`.

## Examples

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAudioRecorder, type AudioRecording } from '@m3ui-vue/m3ui-vue'

const recording = ref<AudioRecording | null>(null)
</script>

<template>
  <MAudioRecorder v-model="recording" :maxDuration="120" />
  <p v-if="recording">Duration: {{ recording.duration.toFixed(1) }}s</p>
</template>
```

## Notes

- Requires a secure context (https or localhost). On plain http the microphone permission cannot be requested.
- The component handles the denied/unavailable permission state with a user-visible message; handle the `error` event for custom error UI.
- The `peaks` array in the recording output can be passed directly to `MAudioPlayer`-compatible waveform displays.
- Not SSR-compatible: render it only client-side (`<ClientOnly>` in Nuxt).

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
