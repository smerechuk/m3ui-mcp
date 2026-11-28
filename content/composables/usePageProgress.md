---
name: usePageProgress
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3PageProgress }
ssr: caveats
since: "0.6.2"
related: [MPageProgress, MProgressBar, MLoadingIndicator, MLoadingOverlay]
keywords: [page progress, top progress bar, route loading, navigation progress, nprogress, loading bar, trickle, upload progress, pasek postępu, pasek ładowania, postęp strony, nawigacja, ładowanie strony, przesyłanie pliku]
sources:
  - "pkg:src/composables/usePageProgress.ts"
  - "pkg:src/components/MPageProgress.vue"
  - "pkg:src/__tests__/usePageProgress.test.ts"
  - "pkg:src/index.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/usePageProgress.vue"
  - "https://m3ui.dev/composables/usepageprogress.md"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

The shared state behind `MPageProgress`: one module-level `progress` (0-100) and `isActive`, with `start()`, `set(pct)` and `done()` to drive a thin loading bar at the page edge from a router guard, a fetch wrapper or by hand (source: pkg:src/composables/usePageProgress.ts:3-4; pkg:src/composables/usePageProgress.ts:47-49).

## Usage

- Place one `<MPageProgress />` near the app root, then call `start()` and `done()` around the work. With a `vue-router` instance the component already calls them on every navigation unless `auto` is `false` (source: pkg:src/components/MPageProgress.vue:34-44).
- Use `set(pct)` when the real percentage is known (an upload); use `start()` when it is not.
- This is a page-level, indeterminate indicator. For progress inside a card or a form use `MProgressBar`; for a blocking overlay `MLoadingOverlay`.

## Returns

| Field | Meaning |
|---|---|
| `progress` | `Ref<number>`, 0-100; the bar's width in percent (source: pkg:src/composables/usePageProgress.ts:3; pkg:src/components/MPageProgress.vue:63-67) |
| `isActive` | `Ref<boolean>`, whether the bar is visible (source: pkg:src/composables/usePageProgress.ts:4; pkg:src/components/MPageProgress.vue:55) |
| `start()` | Shows the bar at 5 and trickles toward 90 (source: pkg:src/composables/usePageProgress.ts:15-23) |
| `set(pct)` | Shows the bar at `pct` clamped to 0-100 and stops the trickle (source: pkg:src/composables/usePageProgress.ts:26-30; pkg:src/__tests__/usePageProgress.test.ts:29-37) |
| `done()` | Jumps to 100, then after 200 ms hides the bar and resets to 0 (source: pkg:src/composables/usePageProgress.ts:33-40; pkg:src/__tests__/usePageProgress.test.ts:39-51) |

## Lifecycle and SSR

- State and the two timers are module-level: every caller, and `MPageProgress`, share one bar (source: pkg:src/composables/usePageProgress.ts:3-7; pkg:src/composables/usePageProgress.ts:42-46).
- `start()` creates a `setInterval` (200 ms) with no component lifecycle; nothing stops it except `set` or `done` (source: pkg:src/composables/usePageProgress.ts:20-22). On the server the same module state would be shared across requests, so call it only in the browser (inferred from source: pkg:src/composables/usePageProgress.ts:3-7).
- Nuxt: auto-imported as `useM3PageProgress`. Nuxt ships its own `<NuxtLoadingIndicator>`; do not run both for the same navigation (inferred from source: pkg:src/components/MPageProgress.vue:37-43).

## Behavior

- Trickle: every 200 ms, `progress += (90 - progress) * 0.1` while below 90, so it approaches but never reaches 90; after about 2 s it is between 50 and 90 (source: pkg:src/composables/usePageProgress.ts:20-22; pkg:src/__tests__/usePageProgress.test.ts:19-27).
- Calling `start()` again restarts from 5 (timers are cleared first); calling `set` or `start` during the 200 ms after `done()` cancels the hide (source: pkg:src/composables/usePageProgress.ts:9-12; pkg:src/composables/usePageProgress.ts:15-18; pkg:src/composables/usePageProgress.ts:26-28).
- The bar width has a 200 ms transition and the container fades over 300 ms (source: pkg:src/components/MPageProgress.vue:54; pkg:src/components/MPageProgress.vue:64).
- With a router, `MPageProgress` hooks `beforeEach` to `start()`, and `afterEach` and `onError` to `done()`, found by duck typing on `$router`; it unregisters on unmount (source: pkg:src/components/MPageProgress.vue:37-49).

### Accessibility

- The bar has `role="progressbar"` but also `aria-hidden="true"`, so assistive technology ignores it: treat it as decoration and announce real loading state elsewhere (source: pkg:src/components/MPageProgress.vue:57-58).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, MPageProgress, usePageProgress } from '@m3ui-vue/m3ui-vue'

const { start, done } = usePageProgress()

async function load() {
  start()
  try {
    await fetch('/api/orders')
  } finally {
    done()
  }
}
</script>

<template>
  <MPageProgress :auto="false" />
  <MButton @click="load">Odśwież</MButton>
</template>
```

### Typical: real progress from an upload

```vue
<script setup lang="ts">
import { MButton, MPageProgress, usePageProgress } from '@m3ui-vue/m3ui-vue'

const { set, done } = usePageProgress()

function upload(file: File) {
  const xhr = new XMLHttpRequest()
  xhr.open('POST', '/api/upload')
  xhr.upload.onprogress = (e) => {
    if (e.lengthComputable) set((e.loaded / e.total) * 100)
  }
  xhr.onloadend = () => done()
  xhr.send(file)
}

function onPick(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) upload(file)
}
</script>

<template>
  <MPageProgress :auto="false" color="tertiary" position="bottom" />
  <input type="file" @change="onPick" />
</template>
```

### Advanced: count parallel requests

The state has no counter: the first `done()` ends the bar even if another request is running. Wrap it in a counter you own.

```vue
<script setup lang="ts">
import { MPageProgress, usePageProgress } from '@m3ui-vue/m3ui-vue'

const { start, done } = usePageProgress()
let pending = 0

async function tracked<T>(job: () => Promise<T>): Promise<T> {
  if (pending++ === 0) start()
  try {
    return await job()
  } finally {
    if (--pending === 0) done()
  }
}

async function loadAll() {
  await Promise.all([
    tracked(() => fetch('/api/orders')),
    tracked(() => fetch('/api/locations')),
  ])
}
</script>

<template>
  <MPageProgress :auto="false" />
  <button type="button" @click="loadAll">Wczytaj</button>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { start, done } = useM3PageProgress()
const router = useRouter()

// MPageProgress already hooks vue-router when `auto` is true; this is the manual alternative
router.beforeEach(() => { start() })
router.afterEach(() => { done() })
router.onError(() => { done() })
</script>

<template>
  <MPageProgress :auto="false" />
  <NuxtPage />
</template>
```

## Pitfalls

- Parallel work needs your own counter (see Advanced).
- Always pair `start()` with `done()` in a `finally`; an abandoned `start()` leaves the bar running at up to 90 % forever (inferred from source: pkg:src/composables/usePageProgress.ts:20-22).
- Do not use `auto` and manual router hooks together: both would call `start`/`done` (inferred from source: pkg:src/components/MPageProgress.vue:41-43).
- `progress` and `isActive` are plain writable refs; write to them only through the functions or the timers will fight the value (inferred from source: pkg:src/composables/usePageProgress.ts:3-4).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/usePageProgress.vue ; site: https://m3ui.dev/composables/usepageprogress. Introduced in 0.6.2 together with the `auto` prop (source: lib@9a05736:CHANGELOG.md:910-911).
