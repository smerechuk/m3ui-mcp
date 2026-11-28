---
name: useWindowSizeClass
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3WindowSizeClass }
ssr: caveats
since: "0.8.7"
related: [widthSizeClass, heightSizeClass, useDevice, viewportFromHeaders, createM3UI, MNavigationSuite, MListDetail, MSupportingPane, MResponsive]
keywords: [window size class, breakpoints, responsive, adaptive layout, compact medium expanded, width class, height class, container size, resize observer, element size, phone tablet desktop, klasa rozmiaru okna, punkty graniczne, układ adaptacyjny, responsywność, szerokość okna, wysokość okna, telefon tablet, rozmiar elementu]
sources:
  - "pkg:src/composables/useWindowSizeClass.ts"
  - "pkg:src/composables/_hydration.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "pkg:src/components/MNavigationSuite.vue"
  - "pkg:src/components/MListDetail.vue"
  - "pkg:src/components/MSupportingPane.vue"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
  - "pkg:src/__tests__/hydration.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue"
  - "https://m3ui.dev/composables/usewindowsizeclass.md"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Reactive Material 3 window size classes: `width` and `height` in px plus `widthClass` (`compact`, `medium`, `expanded`, `large`, `extra-large`) and `heightClass` (`compact`, `medium`, `expanded`), for the browser window or, when given an element, for that element's own size (source: pkg:src/composables/useWindowSizeClass.ts:10-11; pkg:src/composables/useWindowSizeClass.ts:27-50).

## Usage

- Use it to decide how many panes or which navigation a screen shows, by M3 class instead of one mobile/desktop breakpoint (M3 rule: https://m3.material.io/foundations/layout/applying-layout/window-size-classes).
- Without an argument it follows the browser window. With an element ref or getter it follows that element, so a component adapts to the space it actually gets (a column, a dialog, a resizable panel); the adaptive layouts do exactly this with their own root (source: pkg:src/composables/useWindowSizeClass.ts:43-49; pkg:src/components/MNavigationSuite.vue:59-60).
- Before writing your own switch, check the ready-made ones: `MNavigationSuite` picks bar, landscape bar or rail; `MListDetail` and `MSupportingPane` go to two panes from `expanded` (source: pkg:src/components/MNavigationSuite.vue:62-67; pkg:src/components/MListDetail.vue:38-40; pkg:src/components/MSupportingPane.vue:42-44).
- For a plain width test outside a component use `widthSizeClass(px)` / `heightSizeClass(px)` (see those cards). `useDevice` is a simpler, older `< 768 px` flag.

### Classes

| Class | Width | Height | Typical device (M3) |
|---|---|---|---|
| compact | < 600 | < 480 | phone portrait; phone landscape (height) |
| medium | 600 to 839 | 480 to 899 | tablet portrait, foldable; most tablets and desktops (height) |
| expanded | 840 to 1199 | 900 and up | tablet landscape, small desktop; tall screens (height) |
| large | 1200 to 1599 | none | desktop |
| extra-large | 1600 and up | none | large desktop |

Breakpoints come from androidx `WindowSizeClass`; CSS px stand in for dp (source: pkg:src/composables/useWindowSizeClass.ts:5-9; pkg:src/composables/useWindowSizeClass.ts:13-25; pkg:src/__tests__/adaptiveLayouts.test.ts:36-42).

## Returns

`WindowSizeClassInfo`: `{ width: Ref<number>, height: Ref<number>, widthClass: Ref<WidthSizeClass>, heightClass: Ref<HeightSizeClass> }`. The classes are `computed` from `width` and `height` (source: pkg:src/composables/useWindowSizeClass.ts:27-32; pkg:src/composables/useWindowSizeClass.ts:106-111).

## Lifecycle and SSR

- Window mode shares two module-level refs and one `resize` listener across all callers. The listener is added in the first `onMounted` (which also reads the window once) and removed when the last caller unmounts (source: pkg:src/composables/useWindowSizeClass.ts:34-41; pkg:src/composables/useWindowSizeClass.ts:74-82).
- Element mode observes the element with a `ResizeObserver` from `onMounted` on (it re-observes when the ref or getter changes) and measures `offsetWidth` and `offsetHeight` (border box, so padding counts as it does for the window). Without `ResizeObserver` or without an element the values stay as they were (source: pkg:src/composables/useWindowSizeClass.ts:83-104).
- Server: there is no window. The first value is the `initialState.viewport` given to `createM3UI` (from `viewportFromHeaders`), or `0 x 0`, which classifies as `compact` for both width and height (source: pkg:src/composables/useWindowSizeClass.ts:53-59; pkg:src/__tests__/ssr.test.ts:162-171). Classifying 0 gives `compact` (inferred from source: pkg:src/composables/useWindowSizeClass.ts:13-25).
- Hydration: when `createM3UI({ isHydrating })` says the app is hydrating, the first client frame uses the server's value so the markup matches, and the real size is applied once mounted. Without `isHydrating` the first client render starts from the real window size (source: pkg:src/composables/useWindowSizeClass.ts:55-66; pkg:src/__tests__/hydration.test.ts:77-118).
- Must be called in `setup` (it registers `onMounted` and `onUnmounted`) (source: pkg:src/composables/useWindowSizeClass.ts:74-82).

## Behavior

- With an element, until it is measured the value starts from the window size (client) or the server's viewport, so the first paint is usually right (source: pkg:src/composables/useWindowSizeClass.ts:84-86).
- A cookie-fed viewport gives the right layout from the first server byte on, with no hydration warning and no compact flash (source: pkg:src/__tests__/hydration.test.ts:77-106).
- `MNavigationSuite` in `auto`: compact width gives the short bar, compact height (a phone in landscape) gives the short bar with icons beside labels, anything else a rail (source: pkg:src/components/MNavigationSuite.vue:62-67; pkg:src/__tests__/adaptiveLayouts.test.ts:58-75).
- `MListDetail` and `MSupportingPane` show two panes when the width class is neither compact nor medium (from 840 px) and widen the second pane from 360 to 412 px in `large` and `extra-large` (source: pkg:src/components/MListDetail.vue:38-43; pkg:src/components/MSupportingPane.vue:42-47; pkg:src/__tests__/adaptiveLayouts.test.ts:99-108).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const { widthClass, width } = useWindowSizeClass()
</script>

<template>
  <p>{{ widthClass }} ({{ width }} px)</p>
</template>
```

### Typical: classify one element, not the window

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const panel = ref<HTMLElement | null>(null)
const { widthClass } = useWindowSizeClass(panel)
const columns = computed(() => (widthClass.value === 'compact' ? 1 : widthClass.value === 'medium' ? 2 : 3))
</script>

<template>
  <section ref="panel" class="grid gap-3" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
    <slot />
  </section>
</template>
```

The columns follow the panel's width, so the same component works in a narrow side sheet and in a full page (source: pkg:src/composables/useWindowSizeClass.ts:46-49).

### Advanced: both axes and a getter target

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ pinned?: boolean }>()
const host = ref<HTMLElement | null>(null)

// A getter: the element observed can change, for example while a v-if swaps it
const { widthClass, heightClass, height } = useWindowSizeClass(() => (props.pinned ? null : host.value))

// A phone in landscape is wide enough for a rail but too short for a tall header
const dense = computed(() => heightClass.value === 'compact')
const showRail = computed(() => widthClass.value !== 'compact')
</script>

<template>
  <div ref="host" :data-dense="dense" :data-height="height">
    <nav v-if="showRail" aria-label="Główna nawigacja"><slot name="rail" /></nav>
    <slot />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { widthClass } = useM3WindowSizeClass()
</script>

<template>
  <p>Układ: {{ widthClass === 'compact' ? 'jedna kolumna' : 'dwie kolumny' }}</p>
</template>
```

For a server render at the right size set `m3ui: { cookies: true }`; the module feeds the viewport (see `viewportFromHeaders`) (source: nuxt:dist/runtime/plugin.js:15-33).

### Scenario: scanner screen on a phone, wider layout on a tablet

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MButton, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const { widthClass, heightClass } = useWindowSizeClass()
// One column and a large primary action on compact width; the controls beside the preview from medium
const twoColumns = computed(() => widthClass.value !== 'compact')
// Phone held in landscape: keep the preview from eating the whole height
const lowPreview = computed(() => heightClass.value === 'compact')
const emit = defineEmits<{ scan: [] }>()
</script>

<template>
  <div class="flex gap-4" :class="twoColumns ? 'flex-row' : 'flex-col'">
    <div class="rounded-xl bg-surface-container" :class="lowPreview ? 'h-40' : 'h-72'" role="img" aria-label="Podgląd skanera" />
    <MButton size="lg" @click="emit('scan')">Skanuj</MButton>
  </div>
</template>
```

## Pitfalls

- On the server without a viewport both classes are `compact` (0 x 0). A screen that branches on them will render its compact variant in the server HTML; pass a viewport (cookie, hints or the device guess) or render the branch client-only (inferred from source: pkg:src/composables/useWindowSizeClass.ts:57-59; pkg:src/composables/useWindowSizeClass.ts:13-25).
- Element mode measures the border box, not the content box; padding is included (source: pkg:src/composables/useWindowSizeClass.ts:93).
- A target ref that is still `null` in `onMounted` (rendered later by `v-if`) is picked up once it appears, because the getter is watched; a plain element that never mounts keeps the initial guess (source: pkg:src/composables/useWindowSizeClass.ts:100-102).
- The classes describe the available space, not the device: a narrow column on a desktop is `compact` in element mode (source: pkg:src/composables/useWindowSizeClass.ts:43-49).
- `heightClass` has three values only; there is no `large` height class (source: pkg:src/composables/useWindowSizeClass.ts:11).
- A viewport given through `initialState` only affects the server and the hydrating render; after mount the real size always wins (source: pkg:src/composables/useWindowSizeClass.ts:53-66).

## Demo

- Docs: https://m3ui.dev/composables/usewindowsizeclass.md
- Source: docs@51b7fdc:src/pages/composables/useWindowSizeClass.vue
- Used by many example apps, for instance docs@51b7fdc:src/examples/dashboard/DashboardExample.vue and docs@51b7fdc:src/examples/mail/MailExample.vue.
