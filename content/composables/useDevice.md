---
name: useDevice
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Device }
ssr: caveats
since: "0.4.0"
related: [useWindowSizeClass, widthSizeClass, viewportFromHeaders, MResponsive]
keywords: [device, is mobile, mobile detection, viewport width, breakpoint 768, resize listener, phone check, responsive flag, urządzenie, czy mobilny, wykrywanie telefonu, szerokość okna, punkt graniczny 768, telefon, tablet, responsywność]
sources:
  - "pkg:src/composables/useDevice.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/composables/useWindowSizeClass.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useDevice.vue"
  - "https://m3ui.dev/composables/usedevice.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns `{ isMobile }`, a shared ref that is true while `window.innerWidth` is below 768 px, backed by a single `resize` listener however many components call it (source: pkg:src/composables/useDevice.ts:3-28).

## Usage

- A quick "is this a phone-width window" flag. It is a width test, not device detection: a desktop browser in a narrow window is `isMobile` too (source: pkg:src/composables/useDevice.ts:9; docs@a6d865f:src/pages/composables/useDevice.vue:25-26).
- The breakpoint is fixed at 768 px and cannot be configured (source: pkg:src/composables/useDevice.ts:3; docs@a6d865f:src/pages/composables/useDevice.vue:59-61).
- For layouts that follow Material 3 (compact below 600, medium below 840, ...), prefer `useWindowSizeClass()`: it has real M3 classes, a height axis, element-size mode and server rendering with a known viewport. `useDevice` has none of those and does not match M3's 600 px compact boundary (source: pkg:src/composables/useWindowSizeClass.ts:13-19; pkg:src/composables/useDevice.ts:3).

## Returns

`{ isMobile: Ref<boolean> }`. The ref is module-level and the same object for every caller (source: pkg:src/composables/useDevice.ts:5-6; pkg:src/composables/useDevice.ts:28).

## Lifecycle and SSR

- The ref starts `false`. It is set from `window.innerWidth` in `onMounted` of the first active caller, and kept current by one `resize` listener (source: pkg:src/composables/useDevice.ts:5-17).
- Callers are counted: the listener is removed in `onUnmounted` of the last one. A caller that mounts afterwards attaches it again and reads the width afresh (source: pkg:src/composables/useDevice.ts:14-25).
- On the server it never runs `update`, so `isMobile` stays `false` there. The library tests that it works in `setup` under server rendering (source: pkg:src/composables/useDevice.ts:12-19; pkg:src/__tests__/ssr.test.ts:184-194).
- It has no `initialState` or hydration handling: a phone gets `false` in the server HTML and `true` right after mount, so markup that depends on it changes once mounted (inferred from source: pkg:src/composables/useDevice.ts:12-19).
- Call it in `setup` (it registers `onMounted` and `onUnmounted`) (source: pkg:src/composables/useDevice.ts:13-26).

## Behavior

- `isMobile.value = window.innerWidth < 768`, evaluated on every `resize` event, without debounce (source: pkg:src/composables/useDevice.ts:8-10; pkg:src/composables/useDevice.ts:16).
- It reads the window, never an element, and ignores orientation and pointer type (source: pkg:src/composables/useDevice.ts:9).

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
  <ClientOnly>
    <p>{{ isMobile ? 'Telefon' : 'Komputer' }}</p>
  </ClientOnly>
</template>
```

`ClientOnly` avoids rendering a branch that is `false` on the server and flips after mount (inferred from source: pkg:src/composables/useDevice.ts:12-19).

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

- 768 px is neither the M3 compact boundary (600) nor expanded (840): a 700 px window is `isMobile` here and `medium` in `useWindowSizeClass`, which pairs with a rail, not a bar (source: pkg:src/composables/useDevice.ts:3; pkg:src/composables/useWindowSizeClass.ts:13-19).
- Always `false` on the server and until mounted; do not use it to pick what the server HTML contains (source: pkg:src/composables/useDevice.ts:5; pkg:src/composables/useDevice.ts:12-19).
- It is not user-agent detection: a phone held in landscape (width over 768) is not `isMobile` (inferred from source: pkg:src/composables/useDevice.ts:9).
- Calling it outside a component's `setup` never starts the listener, so the value stays `false` (inferred from source: pkg:src/composables/useDevice.ts:12-19).
- A first consumer that mounts while another is already active does not re-read the width; it shares the live ref, which is already current (source: pkg:src/composables/useDevice.ts:13-19).

## Demo

- Docs: https://m3ui.dev/composables/usedevice.md
- Source: docs@a6d865f:src/pages/composables/useDevice.vue
