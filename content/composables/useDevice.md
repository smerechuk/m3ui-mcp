---
name: useDevice
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Device }
ssr: caveats
since: "0.4.0"
related: [useWindowSizeClass, widthSizeClass, viewportFromHeaders, MResponsive]
keywords: [device, is mobile, mobile detection, viewport width, breakpoint 768, resize listener, phone check, responsive flag, tablet]
sources:
  - "pkg:src/composables/useDevice.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/composables/useWindowSizeClass.ts"
  - "lib@79fce0d:CHANGELOG.md"
  - "docs@6fd42e9:src/pages/composables/useDevice.vue"
  - "https://m3ui.dev/composables/usedevice.md"
  - "nuxt:dist/runtime/plugin.js"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "test-read" }
---

## Summary

Returns `{ isMobile }`, a shared ref that is true while `window.innerWidth` is below 768 px, backed by a single `resize` listener however many components call it. Since 1.11.0 it is right from the first render in the browser, and on the server it follows the viewport given to `createM3UI({ initialState })` (the Nuxt module's viewport cookie) (source: pkg:src/composables/useDevice.ts:5-48; lib@79fce0d:CHANGELOG.md:34).

## Usage

- A quick "is this a phone-width window" flag. It is a width test, not device detection: a desktop browser in a narrow window is `isMobile` too (source: pkg:src/composables/useDevice.ts:11; docs@6fd42e9:src/pages/composables/useDevice.vue:25-26).
- The breakpoint is fixed at 768 px and cannot be configured (source: pkg:src/composables/useDevice.ts:5; docs@6fd42e9:src/pages/composables/useDevice.vue:61-63).
- For layouts that follow Material 3 (compact below 600, medium below 840, ...), prefer `useWindowSizeClass()`: it has real M3 classes, a height axis, element-size mode and server rendering with a known viewport. `useDevice` has none of those and does not match M3's 600 px compact boundary (source: pkg:src/composables/useWindowSizeClass.ts:13-19; pkg:src/composables/useDevice.ts:5).

## Returns

`{ isMobile: Readonly<Ref<boolean>> }`. In the browser outside hydration it is the module-level ref, the same object for every caller; on the server and during hydration it is a computed of its own (source: pkg:src/composables/useDevice.ts:7-8; pkg:src/composables/useDevice.ts:20-48).

## Lifecycle and SSR

- In the browser the ref is set from `window.innerWidth` when the module loads, so the first render already has the right value; the first active caller re-reads it in `onMounted` and one `resize` listener keeps it current (source: pkg:src/composables/useDevice.ts:7-12; pkg:src/composables/useDevice.ts:26-32).
- Callers are counted: the listener is removed in `onUnmounted` of the last one. A caller that mounts afterwards attaches it again and reads the width afresh (source: pkg:src/composables/useDevice.ts:27-38).
- On the server `isMobile` is `width < 768` of `initialState().viewport` when `createM3UI({ initialState: { viewport } })` gives one (the Nuxt module does it from its viewport cookie or client hints), else `false` (the desktop markup) (source: pkg:src/composables/useDevice.ts:15-24; pkg:src/composables/useDevice.ts:41; pkg:src/__tests__/ssr.test.ts:186-196; pkg:src/__tests__/ssr.test.ts:202-212).
- During hydration it keeps the server's answer until the component is mounted, so the markup matches, then follows the window (source: pkg:src/composables/useDevice.ts:42-47).
- Call it in `setup` (it registers `onMounted` and `onUnmounted`) (source: pkg:src/composables/useDevice.ts:26-39).

## Behavior

- `isMobile.value = window.innerWidth < 768`, evaluated on every `resize` event, without debounce (source: pkg:src/composables/useDevice.ts:10-12; pkg:src/composables/useDevice.ts:29).
- It reads the window, never an element, and ignores orientation and pointer type (source: pkg:src/composables/useDevice.ts:11).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { useDevice } from '@m3ui-vue/m3ui-vue'

const { isMobile } = useDevice()
</script>

<template>
  <p>{{ isMobile ? 'Wąskie okno' : 'Szerokie okno' }}</p>
</template>
```

### Typical: swap a table for a list on narrow windows

```vue
<script setup lang="ts">
import { useDevice } from '@m3ui-vue/m3ui-vue'

defineProps<{ rows: { id: string; name: string }[] }>()
const { isMobile } = useDevice()
</script>

<template>
  <ul v-if="isMobile">
    <li v-for="row in rows" :key="row.id">{{ row.name }}</li>
  </ul>
  <table v-else>
    <tbody>
      <tr v-for="row in rows" :key="row.id"><td>{{ row.id }}</td><td>{{ row.name }}</td></tr>
    </tbody>
  </table>
</template>
```

### Advanced: the same decision with M3 classes (the better default)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

defineProps<{ rows: { id: string; name: string }[] }>()

// Compact is M3's phone class (below 600 px) and the server can render it for a known viewport
const { widthClass } = useWindowSizeClass()
const asList = computed(() => widthClass.value === 'compact')
</script>

<template>
  <ul v-if="asList">
    <li v-for="row in rows" :key="row.id">{{ row.name }}</li>
  </ul>
  <p v-else>{{ rows.length }} wierszy w tabeli</p>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { isMobile } = useM3Device()
</script>

<template>
  <p>{{ isMobile ? 'Wąskie okno' : 'Szerokie okno' }}</p>
</template>
```

No `ClientOnly` is needed: the module's viewport cookie (on by default) lets the server render the right branch, and hydration keeps it until mounted. Only the very first visit, before the cookie exists, renders the wide branch (source: pkg:src/composables/useDevice.ts:20-47; nuxt:dist/runtime/plugin.js:15-19).

### Scenario: a hint only on narrow windows

```vue
<script setup lang="ts">
import { useDevice } from '@m3ui-vue/m3ui-vue'

const { isMobile } = useDevice()
</script>

<template>
  <p v-if="isMobile" class="text-body-small text-on-surface-variant">Przytrzymaj telefon pionowo, aby zeskanować kod.</p>
</template>
```

Use it for non-structural touches like this; for the layout itself use `useWindowSizeClass()`.

## Pitfalls

- 768 px is neither the M3 compact boundary (600) nor expanded (840): a 700 px window is `isMobile` here and `medium` in `useWindowSizeClass`, which pairs with a rail, not a bar (source: pkg:src/composables/useDevice.ts:5; pkg:src/composables/useWindowSizeClass.ts:13-19).
- Without a viewport on the server (plain Vue SSR without `initialState`, or Nuxt with `cookies: false` on the first visit) the server renders `false`, and a phone switches after mount (source: pkg:src/composables/useDevice.ts:20-24; pkg:src/composables/useDevice.ts:42-47).
- It is not user-agent detection: a phone held in landscape (width over 768) is not `isMobile` (inferred from source: pkg:src/composables/useDevice.ts:11).
- Calling it outside a component's `setup` never starts the listener, so the value stays at the width the module read on load (inferred from source: pkg:src/composables/useDevice.ts:7; pkg:src/composables/useDevice.ts:26-32).
- A first consumer that mounts while another is already active does not re-read the width; it shares the live ref, which is already current (source: pkg:src/composables/useDevice.ts:26-32).

## Demo

- Docs: https://m3ui.dev/composables/usedevice.md
- Source: docs@6fd42e9:src/pages/composables/useDevice.vue
