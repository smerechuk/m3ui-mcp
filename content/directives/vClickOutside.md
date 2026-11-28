---
name: vClickOutside
directive: v-click-outside
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MMenu, MDialog, MTextField, MButton]
keywords: [click outside, outside click, close on outside click, dismiss, popover, dropdown, inline editor, press outside, exclude, zamknij po kliknięciu poza, kliknięcie poza elementem, panel, rozwijane menu, edytor w wierszu, wykluczenie, v-click-outside]
sources:
  - "pkg:src/directives/vClickOutside.ts:1-90"
  - "pkg:src/plugin.ts:135"
  - "pkg:src/__tests__/vClickOutside.test.ts:28-82"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@9a05736:CHANGELOG.md:330"
  - "docs@51b7fdc:src/pages/directives/v-click-outside.vue"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-click-outside` runs a handler when a press lands outside the element: close your own panel, popover or inline editor. The library's menus, selects and dialogs already do this themselves (source: docs@51b7fdc:src/pages/directives/v-click-outside.vue). Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:330).

## Usage

### When to use

- A custom dropdown, filter panel, popover, inline editor or floating toolbar that closes when the user presses elsewhere.

### When not to use

- `MMenu`, `MDialog`, `MSelect` and other built-in overlays: they handle outside presses on their own (source: docs@51b7fdc:src/pages/directives/v-click-outside.vue).
- As an accessibility mechanism on its own: a panel that closes on an outside press also needs a keyboard way to close (Escape or a button) (inferred from source: pkg:src/directives/vClickOutside.ts:47-54).

### Value

A handler `(event: PointerEvent | MouseEvent) => void`, or `{ handler?, exclude?, event?, disabled? }` (source: pkg:src/directives/vClickOutside.ts:3-24):

- `exclude`: elements or CSS selectors that count as inside (the toggle button, a popup teleported to `<body>`).
- `event`: `'pointerdown'` (default, reacts as the press starts) or `'click'` (once it ends, so dragging out of a text selection does not count).
- `disabled`: stop listening.

## Behavior

- One capture-phase listener on `document` for the chosen event; none while `disabled` or without a `handler` (source: pkg:src/directives/vClickOutside.ts:46-54).
- It arms itself in a `setTimeout` after mount (and after being re-enabled), so the press or click that showed the element is not counted as outside (source: pkg:src/directives/vClickOutside.ts:52-53; pkg:src/__tests__/vClickOutside.test.ts:39-49).
- Only the primary button counts (`button === 0`); other buttons are ignored (source: pkg:src/directives/vClickOutside.ts:69-71; pkg:src/__tests__/vClickOutside.test.ts:28-37).
- "Inside" is decided with `event.composedPath()`: the host, any element in `exclude`, or any node matching a selector in `exclude`; this works even if the target was removed by the click and sees into shadow roots (source: pkg:src/directives/vClickOutside.ts:35-44; pkg:src/__tests__/vClickOutside.test.ts:51-66).
- Updating options re-evaluates what to listen for; unmount clears the timer and the listener (source: pkg:src/directives/vClickOutside.ts:77-89; pkg:src/__tests__/vClickOutside.test.ts:68-82).

## Accessibility

- Pointer only. It ignores keyboard focus leaving the element; pair it with Escape handling and a visible close control (inferred from source: pkg:src/directives/vClickOutside.ts:46-54).
- With `event: 'click'` a keyboard-triggered click (Enter or Space on a button elsewhere) also arrives as a primary-button click outside, so it counts (inferred from source: pkg:src/directives/vClickOutside.ts:69-71).

## SSR / Nuxt

- Works in `mounted` only (so a `v-if` panel is armed when it appears); nothing runs on the server (source: pkg:src/directives/vClickOutside.ts:64-76).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:135).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vClickOutside } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
</script>

<template>
  <div v-if="open" v-click-outside="() => (open = false)" class="rounded-xl bg-surface-container-high p-4 text-on-surface">
    Kliknij poza panelem, aby go zamknąć
  </div>
</template>
```

### Typical: panel with its toggle button excluded

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, vClickOutside } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const close = () => { open.value = false }
</script>

<template>
  <div class="relative">
    <MButton id="filters-toggle" variant="tonal" icon="filter_list" @click="open = !open">Filtry</MButton>
    <!-- the toggle counts as inside, so pressing it toggles instead of closing and reopening -->
    <div
      v-if="open"
      v-click-outside="{ handler: close, exclude: ['#filters-toggle'] }"
      class="absolute left-0 top-full mt-2 w-72 rounded-xl bg-surface-container-high p-4 text-on-surface shadow-elevation-2"
      @keydown.esc="close"
    >
      <slot />
    </div>
  </div>
</template>
```

### Advanced: inline editor that ends on `click`, with a teleported popup excluded

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField, vClickOutside } from '@m3ui-vue/m3ui-vue'

const title = defineModel<string>({ required: true })
const editing = ref(false)

const options = {
  handler: () => { editing.value = false },
  event: 'click' as const,
  // suggestions panel teleported to <body>, outside this element in the DOM
  exclude: ['[data-suggestions]'],
}
</script>

<template>
  <div v-if="editing" v-click-outside="options" class="max-w-sm">
    <MTextField v-model="title" label="Tytuł" />
  </div>
  <button v-else type="button" class="text-headline-small text-on-surface" @click="editing = true">{{ title }}</button>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <div>
    <button type="button" @click="open = true">Pokaż</button>
    <p v-if="open" v-click-outside="() => (open = false)" class="rounded-lg bg-surface-container p-3 text-on-surface">
      Zamknie się po kliknięciu poza.
    </p>
  </div>
</template>
```

## Pitfalls

- Content that a panel teleports elsewhere (a menu opened inside it) is not inside the host in the DOM: add its selector or element to `exclude` (source: docs@51b7fdc:src/pages/directives/v-click-outside.vue).
- The toggle button that opens the panel must be in `exclude`, or `pointerdown` closes the panel and the following click reopens it (inferred from source: pkg:src/directives/vClickOutside.ts:35-44; pkg:src/directives/vClickOutside.ts:46-54).
- `pointerdown` (default) reacts to the start of a drag; for text selection inside a field use `event: 'click'` (source: pkg:src/directives/vClickOutside.ts:12-13).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@51b7fdc:src/pages/directives/v-click-outside.vue).
- An inline arrow as the value is a new function every render; that is harmless, because the handler is read from the latest options on each event (source: pkg:src/directives/vClickOutside.ts:77-82).

## Demo

https://m3ui.dev/directives/v-click-outside (source: docs@51b7fdc:src/pages/directives/v-click-outside.vue)
