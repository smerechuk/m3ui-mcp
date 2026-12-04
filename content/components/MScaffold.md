---
name: MScaffold
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.10.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MScaffold }
related: [MTopAppBar, MNavigationBar, MFab, MSnackbar, useUndo, useToast, MListDetail]
keywords: [scaffold, app frame, app shell, layout, top app bar, bottom bar, fab, snackbar host, snackbar, page layout, szkielet aplikacji, uklad strony, pasek gorny, pasek dolny, przycisk akcji, komunikat]
sources:
  - "pkg:src/components/MScaffold.vue"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/layout/MScaffold.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MScaffold` is M3's app frame (Compose's `Scaffold`): a top app bar, content that scrolls on its own between the bars, a bottom bar, a floating action button and a snackbar host, each in its place (source: pkg:src/components/MScaffold.vue:2-15; lib@63e26b0:CHANGELOG.md:31).

## Usage

### When to use

- A whole screen or app shell that needs a top bar, a bottom navigation bar, a FAB and snackbars to cooperate: the FAB sits above the bottom bar and moves up out of a snackbar's way (source: pkg:src/components/MScaffold.vue:51-64).
- Showing one-at-a-time snackbars from code with a result (`'action'` or `'dismissed'`) instead of the global `useToast()` host (source: pkg:src/components/MScaffold.vue:85-118).

### When not to use

- Transient messages from anywhere in the app without a frame in the layout: use `useToast`.
- Master-detail screens with resizable panes: use `MListDetail`; it can sit inside the scaffold's content.

## Anatomy and variants

- Slots: `#topBar` and the default slot both receive `{ scrollTarget }` (the scrolling content element, `null` until mounted), `#bottomBar` and `#fab` take no bindings (source: pkg:src/components/MScaffold.vue:38-43).
- Prop `fabPosition`: `'start'`, `'center'`, `'end'` (default), or `'end-overlay'`, which puts the FAB over the bottom bar, 16dp from the bottom (source: pkg:src/components/MScaffold.vue:31-34; pkg:src/components/MScaffold.vue:58).
- Event `snackbar` carries `'action'` or `'dismissed'` each time a snackbar closes (source: pkg:src/components/MScaffold.vue:36; pkg:src/components/MScaffold.vue:98-108).
- Exposed on the template ref: `showSnackbar(message, options?)` returning a `Promise<'action' | 'dismissed'>`, and `dismissSnackbar()`. Options (`ScaffoldSnackbarOptions`): `actionLabel`, `withDismissAction`, `duration` (`'short'`, `'long'`, `'indefinite'` or ms) (source: pkg:src/components/MScaffold.vue:21-29; pkg:src/components/MScaffold.vue:110-127).

## Behavior

- The component has no size of its own: it is a column flex container with `overflow: hidden`, so give it a height (`class="h-dvh"`) (source: pkg:src/components/MScaffold.vue:7-8; pkg:src/components/MScaffold.vue:190-196).
- The content scrolls inside its own element between the bars. Pass `scrollTarget` to `MTopAppBar`'s `scroll-target` so `scroll-behavior` follows it (source: pkg:src/components/MScaffold.vue:132-137; docs@a6d865f:src/pages/components/layout/MScaffold.vue:22-24).
- The bottom bar's height is tracked with a `ResizeObserver`, and since 1.10.1 a bottom bar added after mount (a navigation bar shown only on phones) is followed too; before, the FAB stayed over it (source: pkg:src/components/MScaffold.vue:66-76; lib@63e26b0:CHANGELOG.md:16).
- Snackbars queue and show one at a time just above the bottom bar. Duration defaults to short (4 s), or indefinite when there is an `actionLabel`; `indefinite` stays until acted on or dismissed (source: pkg:src/components/MScaffold.vue:85-97).
- While a snackbar shows, the FAB lifts to 16dp above it. Compose stacks the snackbar over the FAB instead; M3UI follows Gmail (source: pkg:src/components/MScaffold.vue:51-64).
- Unmounting resolves every pending `showSnackbar()` with `'dismissed'` (source: pkg:src/components/MScaffold.vue:120-125).

## Styling

- Root: `<div class="m3-scaffold">` with the base-layer rule `position: relative; display: flex; flex-direction: column; overflow: hidden; background-color: var(--color-surface)`. It has no height or width of its own, so it takes the parent's width and needs a height (`class="h-dvh"` or `h-full` in a sized parent); `class` and attrs fall through to it (source: pkg:src/components/MScaffold.vue:131; pkg:src/components/MScaffold.vue:188-196).
- Layout: `#topBar` first, then a `relative min-h-0 flex-1` box holding an `absolute inset-0 overflow-y-auto overscroll-contain` scroller (the content must not rely on `body` scrolling), then `#bottomBar` in a `relative z-1 shrink-0` wrapper. The FAB is `absolute z-2` at `bottom: <bottomBarHeight + 16px>` and `start-4`/`end-4`, or `left-1/2` centred; the snackbar layer is `absolute inset-x-0 z-3` above the bottom bar, the snackbar is `w-full max-w-[600px]` (source: pkg:src/components/MScaffold.vue:132-163).
- `fabPosition="end-overlay"` drops the bottom-bar offset, so the FAB overlaps the bottom bar (source: pkg:src/components/MScaffold.vue:58).
## Accessibility

- The snackbar host is an `aria-live="polite"` region and the snackbar has `role="status"`; the optional close button is labelled from the locale's `close` text (source: pkg:src/components/MScaffold.vue:153-180).

## SSR / Nuxt

- Auto-imported in Nuxt as `<MScaffold>`. The `ResizeObserver` is created in `onMounted` and guarded, so rendering on the server is safe (source: pkg:src/components/MScaffold.vue:66-76; pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScaffold, MTopAppBar, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScaffold class="h-dvh">
    <template #topBar="{ scrollTarget }">
      <MTopAppBar title="Przyjecia" scroll-behavior="pinned" :scroll-target="scrollTarget" />
    </template>
    <MListItem v-for="n in 30" :key="n" :title="`Dostawa ${n}`" />
  </MScaffold>
</template>
```

### Typical: bottom bar, FAB and an undo snackbar

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScaffold, MTopAppBar, MNavigationBar, MFab, MListItem } from '@m3ui-vue/m3ui-vue'

const scaffold = ref<InstanceType<typeof MScaffold>>()
const tab = ref('inbox')
const items = ref([
  { value: 'inbox', label: 'Odebrane', icon: 'inbox' },
  { value: 'sent', label: 'Wyslane', icon: 'send' },
])
const mails = ref([{ id: 1, title: 'Dostawa 14' }, { id: 2, title: 'Zwrot 7' }])

async function archive(id: number) {
  const index = mails.value.findIndex((m) => m.id === id)
  const [mail] = mails.value.splice(index, 1)
  const result = await scaffold.value!.showSnackbar('Zarchiwizowano', { actionLabel: 'Cofnij' })
  if (result === 'action' && mail) mails.value.splice(index, 0, mail)
}
</script>

<template>
  <MScaffold ref="scaffold" class="h-dvh" fab-position="end">
    <template #topBar="{ scrollTarget }">
      <MTopAppBar title="Poczta" :scroll-target="scrollTarget" />
    </template>
    <MListItem v-for="m in mails" :key="m.id" :title="m.title" clickable @click="archive(m.id)" />
    <template #bottomBar>
      <MNavigationBar v-model="tab" :items="items" />
    </template>
    <template #fab>
      <MFab icon="edit" label="Nowa" />
    </template>
  </MScaffold>
</template>
```

### Advanced: `end-overlay` FAB and the `snackbar` event

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScaffold, MButton, MFab, MNavigationBar } from '@m3ui-vue/m3ui-vue'
import type { ScaffoldSnackbarResult } from '@m3ui-vue/m3ui-vue'

const scaffold = ref<InstanceType<typeof MScaffold>>()
const last = ref<ScaffoldSnackbarResult | null>(null)
const tab = ref('a')
const items = [
  { value: 'a', label: 'Lista', icon: 'list' },
  { value: 'b', label: 'Mapa', icon: 'map' },
]

function save() {
  scaffold.value?.showSnackbar('Zapisano zmiany', { withDismissAction: true, duration: 'long' })
}
</script>

<template>
  <MScaffold ref="scaffold" class="h-dvh" fab-position="end-overlay" @snackbar="last = $event">
    <MButton @click="save">Zapisz</MButton>
    <p>Ostatni wynik: {{ last }}</p>
    <template #bottomBar>
      <MNavigationBar v-model="tab" :items="items" />
    </template>
    <template #fab>
      <MFab icon="add" />
    </template>
  </MScaffold>
</template>
```

## Pitfalls

- With no height on `MScaffold` the content never scrolls: the root has `overflow: hidden` and the scroller is absolutely positioned inside it (source: pkg:src/components/MScaffold.vue:133-137; pkg:src/components/MScaffold.vue:190-196).
- `showSnackbar()` lives on the template ref, not on a composable; the ref is `undefined` until mounted (source: pkg:src/components/MScaffold.vue:127).
- A snackbar with an `actionLabel` and no `duration` never closes by itself (source: pkg:src/components/MScaffold.vue:85-89).
- Before 1.10.1 a bottom bar that appeared after mount left the FAB over it (source: lib@63e26b0:CHANGELOG.md:16).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/layout/MScaffold.vue; site: https://m3ui.dev/components/layout/mscaffold (source: docs@a6d865f:src/pages/components/layout/MScaffold.vue:1-60).
