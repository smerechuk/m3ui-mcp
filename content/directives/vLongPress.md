---
name: vLongPress
directive: v-long-press
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [vTooltip, vSwipe, MSwipeToDismiss, MTooltip]
keywords: [long press, press and hold, hold, touch and hold, context action, secondary action, haptic, vibrate, data-long-pressing, długie przytrzymanie, przytrzymaj, akcja kontekstowa, dodatkowa akcja, wibracja, dotyk, v-long-press]
sources:
  - "pkg:src/directives/vLongPress.ts:1-134"
  - "pkg:src/plugin.ts:148"
  - "pkg:src/__tests__/vLongPress.test.ts:20-81"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@5999b7c:CHANGELOG.md:466"
  - "docs@b784151:src/pages/directives/v-long-press.vue"
  - "https://m3.material.io/foundations/interaction/gestures"
  - "pkg:src/composables/_tooltipTrigger.ts"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-long-press` calls a handler when the element is pressed and held, with a finger, a pen or the mouse. After it fires, the click the press ends in and the browser's own long-press menu are swallowed, so a long-pressed button does not also click (source: pkg:src/directives/vLongPress.ts:49-56). Added in 1.2.0 (source: lib@5999b7c:CHANGELOG.md:466).

## Usage

### When to use

- A secondary action on an element that also has a primary tap: select, copy, open a context menu.
- Always as a shortcut for something that also has a visible, keyboard-reachable control (a long press has no keyboard equivalent).

### When not to use

- As the only way to reach an action (M3 gestures guidance: gestures need visible alternatives, source: https://m3.material.io/foundations/interaction/gestures).
- On the same element as `v-tooltip` unless you accept both reacting to the same touch hold (see Pitfalls).

### Value

A handler `(event: PointerEvent) => void`, or `{ handler?, duration?, tolerance?, haptic?, mouse?, disabled? }`; defaults: `duration` 500 ms, `tolerance` 10 px, `haptic` true, `mouse` true. Without a `handler` nothing happens (source: pkg:src/directives/vLongPress.ts:3-25; pkg:src/directives/vLongPress.ts:63-65).

## Behavior

- Starts on `pointerdown` of the primary button; with `mouse: false` a mouse press is ignored (touch and pen only) (source: pkg:src/directives/vLongPress.ts:63-65; pkg:src/__tests__/vLongPress.test.ts:51-62).
- While held the host has `data-long-pressing`, usable for styling (`data-long-pressing:scale-95`); it is removed when the press ends or fires (source: pkg:src/directives/vLongPress.ts:40-47; pkg:src/directives/vLongPress.ts:68; pkg:src/__tests__/vLongPress.test.ts:20-33).
- Moving more than `tolerance` px from the start (a scroll or a drag) cancels the press; a release before `duration` is a normal click (source: pkg:src/directives/vLongPress.ts:93-99; pkg:src/__tests__/vLongPress.test.ts:36-49).
- When the timer fires it vibrates for 10 ms if `haptic` and `navigator.vibrate` exist, then calls `handler` with the original `pointerdown` event, so you can read the press position (source: pkg:src/directives/vLongPress.ts:73-87).
- A capture-phase `click` listener on the host swallows the click that follows a fired press (`preventDefault` + `stopPropagation`); the guard expires 400 ms after the pointer is released, so a later keyboard click is not swallowed (source: pkg:src/directives/vLongPress.ts:76-84; pkg:src/directives/vLongPress.ts:100-106; pkg:src/__tests__/vLongPress.test.ts:64-72).
- `contextmenu` is prevented while pressing or just after firing, and `-webkit-touch-callout: none` is set on the host (iOS copy/share callout) (source: pkg:src/directives/vLongPress.ts:107-113; pkg:src/__tests__/vLongPress.test.ts:74-81).
- Updating to `disabled` ends a running press; unmount cleans up listeners and the inline style (source: pkg:src/directives/vLongPress.ts:118-133).

## Accessibility

- There is no keyboard or screen-reader trigger: give the same action a visible control or a menu item (inferred from source: pkg:src/directives/vLongPress.ts:114-116).
- The directive adds no ARIA and no focus handling (inferred from source: pkg:src/directives/vLongPress.ts:58-117).
- Haptic feedback is a hint only and silently skipped where unsupported (source: pkg:src/directives/vLongPress.ts:11; pkg:src/directives/vLongPress.ts:85).

## SSR / Nuxt

- Works in `mounted` with `window` and `navigator` accessed only inside handlers; nothing renders on the server (source: pkg:src/directives/vLongPress.ts:58-117).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:148).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vLongPress } from '@m3ui-vue/m3ui-vue'

function onHold() {
  console.info('przytrzymano')
}
</script>

<template>
  <div v-long-press="onHold" class="rounded-xl bg-surface-container p-4 text-on-surface">Przytrzymaj</div>
</template>
```

### Typical: selection mode with a visible alternative

```vue
<script setup lang="ts">
import { vLongPress } from '@m3ui-vue/m3ui-vue'

defineProps<{ title: string, selected: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="flex items-center gap-3 rounded-lg bg-surface-container px-4 py-3 text-on-surface">
    <input type="checkbox" :checked="selected" :aria-label="`Zaznacz ${title}`" @change="emit('toggle')">
    <!-- long press is only a shortcut for the checkbox -->
    <span v-long-press="() => emit('toggle')" class="flex-1 select-none text-body-large">{{ title }}</span>
  </div>
</template>
```

### Advanced: options and pressed styling

```vue
<script setup lang="ts">
import { vLongPress } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ menu: [x: number, y: number] }>()

// Touch and pen only; a longer hold with more tolerance for shaky hands.
const press = {
  handler: (e: PointerEvent) => emit('menu', e.clientX, e.clientY),
  duration: 650,
  tolerance: 16,
  mouse: false,
}
</script>

<template>
  <button
    v-long-press="press"
    type="button"
    class="rounded-xl bg-surface-container-high p-4 text-on-surface transition-transform data-long-pressing:scale-95"
  >
    <slot />
  </button>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const copied = ref(false)
async function copy(text: string) {
  await navigator.clipboard.writeText(text)
  copied.value = true
}
</script>

<template>
  <button v-long-press="() => copy('SKU-123')" type="button" class="text-body-large text-on-surface">
    SKU-123 <span v-if="copied" class="text-label-small text-primary">Skopiowano</span>
  </button>
</template>
```

### Scenario: copy an identifier on mobile next to a visible button

Use long press only as a secondary shortcut alongside a visible control so the action remains discoverable (see the `interaction-states` foundation).

```vue
<script setup lang="ts">
import { MIconButton, vLongPress } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ sku: string, name: string }>()

async function copySku() {
  await navigator.clipboard.writeText(props.sku)
}
</script>

<template>
  <div class="flex items-center gap-2">
    <span v-long-press="copySku" class="min-w-0 flex-1 truncate text-body-large text-on-surface" :title="name">{{ name }}</span>
    <MIconButton icon="content_copy" label="Kopiuj SKU" @click="copySku" />
  </div>
</template>
```

## Pitfalls

- Once it fires, the click is swallowed, including clicks meant for children of the host (capture on the host) (inferred from source: pkg:src/directives/vLongPress.ts:101-106; pkg:src/directives/vLongPress.ts:115).
- Tooltip and long press both use a 500 ms hold on touch; combining `v-tooltip` and `v-long-press` on one element makes a hold both show the tooltip and run the handler (inferred from source: pkg:src/directives/vLongPress.ts:64-87; pkg:src/composables/_tooltipTrigger.ts:13; pkg:src/composables/_tooltipTrigger.ts:85-102).
- Scrolling over a list of long-pressable items does not trigger them, because the finger moves past the tolerance (source: docs@b784151:src/pages/directives/v-long-press.vue).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@b784151:src/pages/directives/v-long-press.vue).

## Demo

https://m3ui.dev/directives/v-long-press (source: docs@b784151:src/pages/directives/v-long-press.vue)
