---
id: loading-states
title: "Loading states: indicator, skeleton, progress"
titlePl: "Stany ładowania: wskaźnik, szkielet, postęp"
devices: [phone, tablet, desktop]
components: [MLoadingIndicator, MSkeleton, MProgressBar, MCircleProgressBar, MLoadingOverlay, MPullToRefresh, MPageProgress, MButton, MList, MListItem]
composables: [usePageProgress]
guidelines: [motion, accessibility, expressive-components]
keywords: [loading, spinner, skeleton, progress bar, loading indicator, pull to refresh, overlay, determinate, indeterminate, ładowanie, wskaźnik, szkielet, pasek postępu, odświeżanie, nakładka, trwa zapis]
sources:
  - "https://m3.material.io/components/progress-indicators/overview"
  - "https://m3.material.io/components/loading-indicator/overview"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "pkg:src/components/MLoadingIndicator.vue:20-26"
  - "pkg:src/components/MLoadingIndicator.vue:140-182"
  - "pkg:src/components/MLoadingIndicator.vue:188-194"
  - "pkg:src/components/MProgressBar.vue:364-405"
  - "pkg:src/components/MCircleProgressBar.vue:305-316"
  - "pkg:src/components/MSkeleton.vue:7-23"
  - "pkg:src/components/MLoadingOverlay.vue:2-25"
  - "pkg:src/components/MPullToRefresh.vue:2-37"
  - "pkg:src/components/MPageProgress.vue:50-62"
  - "pkg:src/components/MButton.vue:194-206"
  - "pkg:src/composables/usePageProgress.ts:3-23"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Pick the indicator by what the user knows and how long it takes:

| Situation | Use |
|---|---|
| First load of a list or a card, shape of the content is known | `MSkeleton` rows or blocks |
| Short wait of unknown length (a few seconds): a button action, a refresh | `loading` on `MButton`, `MLoadingIndicator`, or `MPullToRefresh` |
| A process with a known share done (upload, import, sync of N items) | `MProgressBar` or `MCircleProgressBar` with `value` |
| A long process of unknown length, in a region | `MProgressBar` with `indeterminate` |
| Route change or page-level work | `MPageProgress` / `usePageProgress` |
| A blocked region while saving | `MLoadingOverlay` over the content |

Do not show an indicator for a wait under about a second: it flashes. Do not use a full-screen overlay for work the user can do something else during.

## Components

- `MLoadingIndicator`: the Expressive loading indicator that morphs between shapes. Props `size` (px, default 48), `contained` (on a container), `color`, `label`. It has `role="status"` and an `aria-label` from `label` or the locale's "Loading" (source: pkg:src/components/MLoadingIndicator.vue:20-26; pkg:src/components/MLoadingIndicator.vue:188-194). With reduced motion it morphs more slowly (source: pkg:src/components/MLoadingIndicator.vue:140-182).
- `MProgressBar`: `value` 0 to 100, `indeterminate`, `variant` (`linear` default, `wavy`), `label`, `thickness`, `color`. `role="progressbar"` with `aria-valuenow` unless indeterminate (source: pkg:src/components/MProgressBar.vue:364-405). `MCircleProgressBar`: the ring (`variant` `wavy` or `circle`, `size`, default slot for text in the middle) (source: pkg:src/components/MCircleProgressBar.vue:305-316).
- `MSkeleton`: `variant`, `width`, `height`, `lines`, `animation` `pulse`, `wave` or `none`, `radius` (source: pkg:src/components/MSkeleton.vue:7-23).
- `MLoadingOverlay`: `visible`, `text`, `fullscreen`, `opaque`; the `content` slot is what it covers (source: pkg:src/components/MLoadingOverlay.vue:2-25).
- `MPullToRefresh`: `refreshing`, `threshold`, event `refresh` (source: pkg:src/components/MPullToRefresh.vue:2-37).
- `MPageProgress` and `usePageProgress()` (Nuxt: `useM3PageProgress`): a thin bar at the top or bottom edge, wired to vue-router by default, or driven by hand with `start`, `set`, `done` (source: pkg:src/components/MPageProgress.vue:50-62).
- `MButton` `loading`: shows a spinner and disables the button (source: pkg:src/components/MButton.vue:194-206).

## M3 guideline

M3 has two kinds of indicators: progress indicators, linear and circular, determinate when the share done is known and indeterminate otherwise, and, in the Expressive update, a loading indicator for short waits that fits in a container or replaces a spinner (source: https://m3.material.io/components/progress-indicators/overview; https://m3.material.io/components/loading-indicator/overview; https://m3.material.io/blog/building-with-m3-expressive). Prefer a determinate indicator whenever you can compute the share, and always provide text that says what is waiting. Skeletons are not an M3 component; `MSkeleton` is a library addition. Motion in indicators must respect reduced-motion settings; `MLoadingIndicator` and `MProgressBar` do (source: pkg:src/components/MLoadingIndicator.vue:140-182; pkg:src/components/MProgressBar.vue:364-405).

## Code

### A screen with all four states: skeleton, pull to refresh, button loading (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Basket { id: string, name: string, items: number }

const { data: baskets, status, refresh } = await useFetch<Basket[]>('/api/baskets', {
  lazy: true,
  default: () => []
})
const firstLoad = computed(() => status.value === 'pending' && !baskets.value.length)
const refreshing = ref(false)
const closing = ref(false)

async function pull() {
  refreshing.value = true
  try {
    await refresh()
  }
  finally {
    refreshing.value = false
  }
}

async function closeAll() {
  closing.value = true
  try {
    await $fetch('/api/baskets/close', { method: 'POST' })
    await refresh()
  }
  finally {
    closing.value = false
  }
}
</script>

<template>
  <div class="flex h-full flex-col">
    <MPullToRefresh class="min-h-0 flex-1" :refreshing="refreshing" @refresh="pull">
      <div v-if="firstLoad" class="flex flex-col gap-4 p-4" aria-busy="true">
        <div v-for="row in 5" :key="row" class="flex items-center gap-4">
          <MSkeleton variant="rounded" width="48px" height="48px" />
          <MSkeleton variant="text" :lines="2" />
        </div>
      </div>
      <MList v-else :dividers="true" :lines="2">
        <MListItem v-for="basket in baskets" :key="basket.id" :title="basket.name" :subtitle="`${basket.items} pozycji`" />
      </MList>
    </MPullToRefresh>
    <div class="p-4">
      <MButton class="w-full" size="md" :loading="closing" @click="closeAll">Zamknij wszystkie koszyki</MButton>
    </div>
  </div>
</template>
```

### Determinate progress with a text and a cancel (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const total = ref(0)
const done = ref(0)
const running = ref(false)
let cancelled = false

const percent = computed(() => (total.value ? Math.round((done.value / total.value) * 100) : 0))

async function importAll(ids: string[]) {
  running.value = true
  cancelled = false
  total.value = ids.length
  done.value = 0
  for (const id of ids) {
    if (cancelled) break
    await $fetch(`/api/import/${id}`, { method: 'POST' })
    done.value++
  }
  running.value = false
}
</script>

<template>
  <div v-if="running" class="flex flex-col gap-2 p-4">
    <MProgressBar :value="percent" variant="wavy" :label="`Importuję: ${done} z ${total}`" />
    <MButton variant="text" @click="cancelled = true">Przerwij</MButton>
  </div>
  <MButton v-else icon="download" @click="importAll(['a', 'b', 'c'])">Importuj</MButton>
</template>
```

### Overlay over a region while saving, and a page progress bar (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const name = ref('')
const saving = ref(false)
const progress = useM3PageProgress()

async function save() {
  saving.value = true
  progress.start()
  try {
    await $fetch('/api/settings', { method: 'POST', body: {} })
  }
  finally {
    progress.done()
    saving.value = false
  }
}
</script>

<template>
  <MPageProgress :auto="false" />
  <MLoadingOverlay :visible="saving" text="Zapisuję ustawienia…">
    <template #content>
      <form class="flex flex-col gap-4 p-4" @submit.prevent="save">
        <MTextField v-model="name" label="Nazwa firmy" />
        <MButton type="submit">Zapisz</MButton>
      </form>
    </template>
  </MLoadingOverlay>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const busy = ref(false)

function run() {
  busy.value = true
  setTimeout(() => { busy.value = false }, 1500)
}
</script>

<template>
  <MButton :loading="busy" @click="run">Wyślij</MButton>
  <MLoadingIndicator v-if="busy" label="Wysyłanie" />
</template>
```

## Phone

Use skeletons for the first paint of lists and cards, pull to refresh for a manual refresh, and `loading` on the button that caused the wait. A skeleton row of two lines matches a 72 px `MListItem`. Do not block the whole screen with a fullscreen overlay: a worker may need to scan during a sync. Keep the progress text short and above the bar ("Wysyłam 3 z 12").

## Wide window

Use a `wavy` or `linear` `MProgressBar` inside the toolbar or card that owns the process, a skeleton table for first load (`MDataTable` has its own `loading` skeleton rows), and `MPageProgress` for route changes. Keep the skeleton the same size as the content to avoid layout shifts.

## Pitfalls

- `MSkeleton` has no semantics; use `aria-busy` on the container and make sure some text or a status region tells assistive technology what is loading (inferred from source: pkg:src/components/MSkeleton.vue:7-23).
- `MLoadingOverlay` has no `role` or `aria-live` of its own (inferred from source: pkg:src/components/MLoadingOverlay.vue:2-25) and does not trap focus: while it covers a form, keyboard users can still tab into the fields under it. Disable the controls (`:disabled`) as well.
- `MPageProgress` is wired to vue-router by default (`auto` true) and draws a bar on route changes; with `:auto="false"` you drive it with `usePageProgress`. Nuxt also ships `NuxtLoadingIndicator`; use one of them, not both.
- `MPullToRefresh` wraps its own scrolling container and starts a pull only at the very top. Give it a height (`min-h-0 flex-1` in a flex column) and do not nest it in another scroll container (source: pkg:src/components/MPullToRefresh.vue:2-37).
- `MLoadingOverlay` with `fullscreen` renders through `Teleport to="body"` and is already visible on the first render when `visible` starts as `true` (a page-level "loading" flag set during SSR). That teleport content is not part of the Nuxt server HTML, so hydration can warn; start `visible` as `false` and set it in `onMounted`, or wrap the overlay in `<ClientOnly>`. The non-fullscreen form is a `relative` wrapper (`class` and attributes land on it, `inheritAttrs` is off) with an `absolute inset-0 z-10` layer that takes the wrapper's `rounded-*` radius, and has no teleport (source: pkg:src/components/MLoadingOverlay.vue:11; pkg:src/components/MLoadingOverlay.vue:28-47; pkg:src/components/MLoadingOverlay.vue:49-68).
- `MPageProgress` is `aria-hidden="true"` (it has `role="progressbar"` but is not exposed to assistive technology), fixed at `z-[9999]` and `pointer-events-none`. It reads the shared module state of `usePageProgress`: `start()` creates a `setInterval` without any component lifecycle, so call it from client code only (router hooks, event handlers), never in server `setup`, where the state would be shared by every request (source: pkg:src/components/MPageProgress.vue:52-62; pkg:src/composables/usePageProgress.ts:3-23).
- `MButton loading` disables the button; it does not announce anything. For a long action also show a toast or a status text.
- `MProgressBar` clamps `value` to 0 to 100; a total of 0 gives `NaN` unless you guard it, as `percent` does.
- `size` of `MLoadingIndicator` and `MCircleProgressBar` is a number of pixels, not a named size.
