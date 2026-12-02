---
name: MDragHandle
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.9.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MDragHandle }
related: [MSplitter, MBottomSheet, MSideSheet, MDivider, useSpring]
keywords: [drag handle, resize handle, grabber, capsule, pane divider, bottom sheet handle, uchwyt, uchwyt przeciągania, kapsuła, zmiana rozmiaru, dzielnik paneli, drag, przeciąganie]
sources:
  - "pkg:src/components/MDragHandle.vue:1-54"
  - "pkg:src/components/MSplitter.vue:124-128"
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useSpring.ts:21-78"
  - "pkg:src/__tests__/MDragHandle.test.ts:16-34"
  - "lib@5999b7c:CHANGELOG.md:692"
  - "docs@b784151:src/pages/components/layout/MDragHandle.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

M3's drag handle: the capsule users drag to resize or move something, such as the divider between two panes. It is a port of Compose's `VerticalDragHandle`. It only draws the handle and its pressed or dragged look; the dragging is done by the parent (`MSplitter` uses it) (source: pkg:src/components/MDragHandle.vue:2-6; lib@5999b7c:CHANGELOG.md:692).

## Usage

### When to use

- Inside your own resizable divider, when you write the drag logic yourself and want M3's handle.
- As the visual grabber of a custom panel you can drag (a splitter bar, a resizable sidebar edge).

### When not to use

- Two resizable panels with no custom logic: `MSplitter` already includes it.
- A bottom sheet's grabber: `MBottomSheet` draws its own handle.
- A plain separator line: `MDivider`.
- Anything that needs to be a keyboard or screen reader control by itself: the handle has no role, no focus and no events of its own (source: pkg:src/components/MDragHandle.vue:39-53).

## Anatomy and variants

- Outer `span`: `inline-flex shrink-0 items-center justify-center`, a 24dp touch area: `h-13 w-6` (vertical) or `h-6 w-13` (horizontal) (source: pkg:src/components/MDragHandle.vue:40-42).
- Inner `span`: the capsule, `rounded-full`, `bg-outline` at rest and `bg-on-surface` when active, with a 150ms colour transition (source: pkg:src/components/MDragHandle.vue:48-52).
- `orientation`: `vertical` (default) is a tall capsule for drags along the horizontal axis (between side-by-side panes); `horizontal` is a wide capsule for vertical drags (source: pkg:src/components/MDragHandle.vue:11).
- Sizes: 4 by 48px at rest, 12 by 52px when pressed or dragged (thickness by length); the axes swap for `horizontal` (source: pkg:src/components/MDragHandle.vue:19-23; pkg:src/__tests__/MDragHandle.test.ts:17-33).

## Behavior

- Active look: shown while `dragging` is `true` or while the pointer is pressed on the handle's own area (`pointerdown` sets it, `pointerup`, `pointerleave` and `pointercancel` clear it) (source: pkg:src/components/MDragHandle.vue:23; pkg:src/components/MDragHandle.vue:43-46).
- Animation: the size springs between the two states with the Standard FastSpatial spring (`useSpring`), written to the element's inline `width` and `height`, a deliberate departure from Compose, which switches sizes instantly (source: pkg:src/components/MDragHandle.vue:19-34; pkg:src/composables/_useSpring.ts:21-78).
- `orientation` change: the handle redraws immediately (`snap`) without animating, because the sizes are the same on the other axis (source: pkg:src/components/MDragHandle.vue:35-36).
- Held pointer outside: `pointerleave` clears the pressed state; for a drag that leaves the handle, keep `dragging` true from the parent, as `MSplitter` does (source: pkg:src/components/MDragHandle.vue:45; pkg:src/components/MSplitter.vue:124-128).
- It has no events, no slots, no model and no exposed members (source: pkg:dist/api.json).

## Styling

- Colours come from roles: `outline` at rest, `on-surface` when active; both follow the theme and dark mode. No prop recolours it (source: pkg:src/components/MDragHandle.vue:51).
- Position and size of the touch area come from the component; add `class` for margins or rounding of the hit area (`MSplitter` adds `rounded-md` and a focus outline) (source: pkg:src/components/MSplitter.vue:127).
- Do not set `width` or `height` on the inner capsule; the spring writes them every frame.

## Accessibility

- No role, no name, not focusable: it is a visual affordance. The control that owns it must provide `role="separator"` or a button with a label and keyboard handling, as `MSplitter` does (source: pkg:src/components/MDragHandle.vue:39-53; pkg:src/components/MSplitter.vue:105-123).
- The 24dp-wide touch area is under M3's 48dp minimum in one dimension; the 52dp length meets it (source: pkg:src/components/MDragHandle.vue:42).
- The size animation respects no reduced-motion setting by itself (inferred from source: pkg:src/composables/_useSpring.ts:21-78).

## SSR / Nuxt

- Auto-imported as `<MDragHandle>`.
- The capsule size is written in `onMounted`; the server renders the capsule with no width and height, so it is invisible until hydration and then appears at 4 by 48px (inferred from source: pkg:src/composables/_useSpring.ts:74; pkg:src/components/MDragHandle.vue:25-34).
- The spring runs on `requestAnimationFrame`, which exists only on the client (source: pkg:src/composables/_useSpring.ts:55-61).

## Examples

### Minimal: both orientations

```vue
<script setup lang="ts">
import { MDragHandle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-center gap-8 p-4">
    <MDragHandle />
    <MDragHandle orientation="horizontal" />
  </div>
</template>
```

### Typical: a handle that looks dragged from your own state

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDragHandle } from '@m3ui-vue/m3ui-vue'

const dragging = ref(false)
</script>

<template>
  <div class="flex items-center gap-4 p-4">
    <MDragHandle :dragging="dragging" />
    <button type="button" @click="dragging = !dragging">
      {{ dragging ? 'Puść' : 'Chwyć' }}
    </button>
  </div>
</template>
```

### Advanced: a hand-made resizable sidebar edge

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDragHandle } from '@m3ui-vue/m3ui-vue'

const width = ref(280)
const dragging = ref(false)

function start(e: PointerEvent) {
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!dragging.value) return
  width.value = Math.min(480, Math.max(200, e.clientX))
}
function end() {
  dragging.value = false
}
function key(e: KeyboardEvent) {
  const step = e.shiftKey ? 40 : 8
  if (e.key === 'ArrowLeft') width.value = Math.max(200, width.value - step)
  else if (e.key === 'ArrowRight') width.value = Math.min(480, width.value + step)
}
</script>

<template>
  <div class="flex h-80">
    <aside class="bg-surface-container p-4" :style="{ width: `${width}px` }">Panel boczny</aside>
    <div
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      aria-label="Szerokość panelu bocznego"
      :aria-valuenow="width"
      aria-valuemin="200"
      aria-valuemax="480"
      class="flex cursor-col-resize items-center"
      style="touch-action: none"
      @pointerdown="start"
      @pointermove="move"
      @pointerup="end"
      @pointercancel="end"
      @keydown="key"
    >
      <MDragHandle :dragging="dragging" />
    </div>
    <main class="min-w-0 flex-1 p-4">Treść</main>
  </div>
</template>
```

For complete split-pane layouts on desktop screens, prefer `MSplitter` over building a custom divider with `MDragHandle`.

## Pitfalls

- It draws only; without your own `pointer*` handlers and `dragging` nothing moves. Keep `dragging` true for the whole drag, because `pointerleave` clears the internal pressed state when the pointer leaves the capsule (source: pkg:src/components/MDragHandle.vue:43-46).
- Give your control `role="separator"`, a label and keyboard support; the handle is not focusable (source: pkg:src/components/MDragHandle.vue:39-53).
- The size is animated with inline styles: a utility such as `w-2` on the capsule has no effect and the class goes to the outer touch area only (source: pkg:src/components/MDragHandle.vue:25-34; pkg:src/components/MDragHandle.vue:40-42).
- On the server the capsule has no size until hydration (see SSR / Nuxt).
- Vertical drags want `orientation="horizontal"`; the default `vertical` capsule is for horizontal drags, which is the opposite of what the names suggest at first glance (source: pkg:src/components/MDragHandle.vue:11).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MDragHandle.vue; site: https://m3ui.dev/components/layout/mdraghandle.
- No example app uses it directly; `MSplitter` does.
