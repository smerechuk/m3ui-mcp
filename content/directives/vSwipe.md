---
name: vSwipe
directive: v-swipe
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MSwipeToDismiss, vLongPress, MCarousel, MTabs]
keywords: [swipe, swipe gesture, flick, drag gesture, touch gesture, swipe left, swipe right, swipe up, swipe down, touch-action, pan-y, przesunięcie palcem, gest, machnięcie, przeciągnięcie, przesuń w lewo, przesuń w prawo, v-swipe]
sources:
  - "pkg:src/directives/vSwipe.ts:1-197"
  - "pkg:src/plugin.ts:134"
  - "pkg:src/__tests__/vSwipe.test.ts:30-93"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@9a05736:CHANGELOG.md:329"
  - "docs@51b7fdc:src/pages/directives/v-swipe.vue"
  - "https://m3.material.io/foundations/interaction/gestures"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-swipe` calls handlers when an element is swiped left, right, up or down, past a distance `threshold` or when flicked faster than `velocity`. It sets the element's `touch-action` from the directions you listen to and swallows the click a swipe ends in (source: pkg:src/directives/vSwipe.ts:87-93). Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:329).

## Usage

### When to use

- Switching panels or tabs, paging a gallery, dismissing or revealing something with a horizontal or vertical swipe, always with a visible alternative.
- Feedback while dragging (`onMove`) and a spring-back at the end (`onEnd`).

### When not to use

- Swipe-to-dismiss list items with animation, background and threshold built in: use `MSwipeToDismiss` (source: docs@51b7fdc:src/pages/directives/v-swipe.vue).
- As the only way to reach an action (M3 gestures guidance: https://m3.material.io/foundations/interaction/gestures).

### Value

A handler `(info: SwipeInfo) => void` for any direction (`info.direction` says which), or `SwipeOptions` (source: pkg:src/directives/vSwipe.ts:3-45):

- `left`, `right`, `up`, `down`: per-direction handlers.
- `handler`: for a swipe in any direction without its own handler; listens on both axes.
- `threshold`: px for a slow swipe (default 50). `velocity`: px/ms that counts at any length (default 0.5).
- `onMove(dx, dy, event)`: while moving along the listened axis. `onEnd(swiped)`: when a press that locked an axis ends (not for a plain tap).
- `mouse`: also with a mouse drag (default false). `disabled`.

`SwipeInfo` is `{ direction, dx, dy, velocity, event }` (px, px, px/ms, the `pointerup`).

## Behavior

- A press is a candidate on `pointerdown` (primary button; touch and pen, mouse only with `mouse: true`; one at a time) and the directive follows `pointermove`/`pointerup`/`pointercancel` on `window` (source: pkg:src/directives/vSwipe.ts:101-111).
- Under 10 px of movement it is still a tap. At 10 px the axis locks to the larger component; a lock along an axis nobody listens to drops the press, so the page or element scrolls as usual (source: pkg:src/directives/vSwipe.ts:47-48; pkg:src/directives/vSwipe.ts:112-128; pkg:src/__tests__/vSwipe.test.ts:67-79).
- `touch-action` on the host: only left/right gives `pan-y`, only up/down gives `pan-x`, both (or `handler`) gives `none`; disabled or no handlers gives `''` (source: pkg:src/directives/vSwipe.ts:63-73; pkg:src/__tests__/vSwipe.test.ts:52-65).
- It counts as a swipe when the travel along the axis is at least `threshold`, or the speed (smoothed `0.8` new / `0.2` old, and only if the last move was under 100 ms before release) reaches `velocity` in the same direction as the travel (source: pkg:src/directives/vSwipe.ts:129-158; pkg:src/__tests__/vSwipe.test.ts:42-50).
- The handler used is `o[direction] ?? o.handler`; `onEnd(true)` is called when one ran, otherwise `onEnd(false)`, also after a cancel; a press that never locked an axis (a tap, or a drag along an unlistened axis) calls neither `onMove` nor `onEnd` (source: pkg:src/directives/vSwipe.ts:155-168; pkg:src/__tests__/vSwipe.test.ts:81-93).
- `onMove` reports only along the locked axis (the other component is 0) (source: pkg:src/directives/vSwipe.ts:137).
- The click that follows a moved press is swallowed once (capture phase on the host); the guard expires after 400 ms (source: pkg:src/directives/vSwipe.ts:81-85; pkg:src/directives/vSwipe.ts:169-175; pkg:src/__tests__/vSwipe.test.ts:81-93).

## Accessibility

- A swipe has no keyboard or screen-reader equivalent: provide buttons, tabs or a menu for the same action (inferred from source: pkg:src/directives/vSwipe.ts:179-180).
- Listening on both axes sets `touch-action: none`, which blocks touch scrolling that starts on the element (source: pkg:src/directives/vSwipe.ts:68-73).

## SSR / Nuxt

- Works in `mounted` only; the host's `touch-action` is applied on the client (source: pkg:src/directives/vSwipe.ts:177-180).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:134).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vSwipe, type SwipeInfo } from '@m3ui-vue/m3ui-vue'

function onSwipe(info: SwipeInfo) {
  console.info(info.direction)
}
</script>

<template>
  <div v-swipe="onSwipe" class="rounded-xl bg-surface-container p-8 text-on-surface">Przesuń palcem</div>
</template>
```

### Typical: previous and next with visible buttons

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, vSwipe } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ pages: string[] }>()
const index = ref(0)

const go = (step: number) => {
  index.value = Math.min(props.pages.length - 1, Math.max(0, index.value + step))
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- only left/right: vertical scrolling over the card still works (touch-action: pan-y) -->
    <div v-swipe="{ left: () => go(1), right: () => go(-1) }" class="rounded-xl bg-surface-container p-6 text-on-surface">
      {{ pages[index] }}
    </div>
    <div class="flex justify-between">
      <MButton variant="text" :disabled="index === 0" @click="go(-1)">Poprzednia</MButton>
      <MButton variant="text" :disabled="index === pages.length - 1" @click="go(1)">Następna</MButton>
    </div>
  </div>
</template>
```

### Advanced: follow the finger and spring back

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vSwipe } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ dismiss: [] }>()
const offset = ref(0)
const dragging = ref(false)

const swipe = {
  right: () => emit('dismiss'),
  threshold: 96,
  onMove: (dx: number) => {
    dragging.value = true
    offset.value = Math.max(0, dx)
  },
  onEnd: () => {
    dragging.value = false
    offset.value = 0
  },
}
</script>

<template>
  <div
    v-swipe="swipe"
    :class="dragging ? '' : 'transition-transform'"
    :style="{ transform: `translateX(${offset}px)` }"
    class="rounded-xl bg-surface-container-high p-4 text-on-surface"
  >
    <slot />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(true)
</script>

<template>
  <aside v-if="open" v-swipe="{ down: () => (open = false) }" class="rounded-t-3xl bg-surface-container-high p-6 text-on-surface">
    <slot />
  </aside>
</template>
```

### Scenario: switch panels on a phone, tabs stay visible

Use swipe only as a secondary shortcut: keep visible tabs on screen and maintain large touch targets for direct tapping (see the `layout-adaptive` foundation).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vSwipe } from '@m3ui-vue/m3ui-vue'

const panels = ['Do zebrania', 'Zebrane'] as const
const active = ref(0)
const move = (step: number) => {
  active.value = Math.min(panels.length - 1, Math.max(0, active.value + step))
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div role="tablist" class="flex gap-2">
      <button
        v-for="(name, i) in panels"
        :key="name"
        role="tab"
        type="button"
        :aria-selected="active === i"
        class="min-h-12 flex-1 rounded-full px-4 text-label-large text-on-surface aria-selected:bg-secondary-container"
        @click="active = i"
      >
        {{ name }}
      </button>
    </div>
    <div v-swipe="{ left: () => move(1), right: () => move(-1) }" role="tabpanel" class="min-h-40">
      <slot :panel="panels[active]" />
    </div>
  </div>
</template>
```

## Pitfalls

- Listening to both axes (or using a plain handler function) disables touch scrolling that starts on the element; for a scrollable surface listen to one axis only (source: pkg:src/directives/vSwipe.ts:68-73).
- `touch-action` is set inline, replacing one set by your classes on the same element (inferred from source: pkg:src/directives/vSwipe.ts:72).
- The swipe must start on the element: it listens for `pointerdown` on the host, not on children outside it (source: pkg:src/directives/vSwipe.ts:179).
- A swipe in a direction that has no handler and no `handler` fallback still locks the axis, moves `onMove` and swallows the click (inferred from source: pkg:src/directives/vSwipe.ts:112-128; pkg:src/directives/vSwipe.ts:155-158).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@51b7fdc:src/pages/directives/v-swipe.vue).

## Demo

https://m3ui.dev/directives/v-swipe (source: docs@51b7fdc:src/pages/directives/v-swipe.vue)
