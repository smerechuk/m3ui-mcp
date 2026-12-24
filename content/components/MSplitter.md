---
name: MSplitter
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSplitter }
related: [MDragHandle, MListDetail, MSupportingPane, MScrollable, MFlex]
keywords: [splitter, resizable panes, split view, resize handle, divider drag, two panels]
sources:
  - "pkg:src/components/MSplitter.vue:1-148"
  - "pkg:src/components/MDragHandle.vue:1-54"
  - "pkg:dist/api.json"
  - "pkg:src/__tests__/MDragHandle.test.ts:36-67"
  - "lib@cdd6293:CHANGELOG.md:1410"
  - "docs@e5c48b9:src/pages/components/layout/MSplitter.vue"
  - "docs@e5c48b9:src/examples/registry.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Two resizable panels divided by a draggable bar that carries M3's drag handle. Pointer drag moves the split; the bar is also a keyboard separator (source: pkg:src/components/MSplitter.vue:2-9; lib@cdd6293:CHANGELOG.md:1410).

## Usage

### When to use

- Desktop-only, user-resizable layouts in an admin or workspace view: a list beside a preview, code beside output, a tree beside an editor.
- When the user, not the layout, decides how much room each side gets.

### When not to use

- Adaptive phone-to-desktop layouts where the panes should stack or switch: `MListDetail` and `MSupportingPane`. A splitter does not stack; on a phone it only squeezes two panes.
- A fixed ratio: `MGrid` or `MFlex`.
- Any layout that must remember the user's split between visits: the component does not expose its value (see Pitfalls).
- Touch-heavy or compact screens: the bar is 8px wide (`w-2`) and the touch area is the handle's 24px (source: pkg:src/components/MSplitter.vue:127; pkg:src/components/MDragHandle.vue:42).

## Anatomy and variants

- Root: `div.flex.overflow-hidden` with inline `height: 100%`, `flex-row` (horizontal) or `flex-col` (vertical). It fills its parent's height, so the parent needs a height (source: pkg:src/components/MSplitter.vue:104-112).
- `direction`: `horizontal` (default) puts the panels side by side with a vertical bar; `vertical` stacks them with a horizontal bar. The first panel is left or top, the second right or bottom (source: pkg:src/components/MSplitter.vue:16-17; pkg:src/components/MSplitter.vue:43-55).
- Panels: each is `overflow-auto` with a percentage `width` (horizontal) or `height` (vertical): the first gets `split%`, the second `100 - split%` (source: pkg:src/components/MSplitter.vue:113-146).
- Bar: `role="separator"`, `tabindex="0"`, `w-2` (horizontal) or `h-2` (vertical), `bg-outline-variant/40` at rest, `bg-primary/12` on hover and on keyboard focus, `bg-primary/20` while dragging. Inside is `MDragHandle`, vertical in a horizontal split (source: pkg:src/components/MSplitter.vue:117-141).
- Limits: `min` (default 10) and `max` (default 90) in percent of the container; `initialSplit` (default 50) (source: pkg:src/components/MSplitter.vue:27).

## Behavior

- Dragging: `pointerdown` with the main button starts a drag and captures the pointer; `pointermove` computes the percentage from the pointer position relative to the container and clamps it into `[min, max]`; `pointerup` and `pointercancel` end it. `select-none` is applied to the root while dragging (source: pkg:src/components/MSplitter.vue:57-96; pkg:src/components/MSplitter.vue:107-110).
- Keyboard: Left/Right (horizontal) or Up/Down (vertical) move the split by 1, with Shift by 10; Home goes to `min`, End to `max`. Handled keys call `preventDefault`; other keys pass through (source: pkg:src/components/MSplitter.vue:63-77; pkg:src/__tests__/MDragHandle.test.ts:47-56).
- Touch: the bar has `touch-action: none`, so a finger drag moves it instead of scrolling the page (source: pkg:src/components/MSplitter.vue:130).
- The handle springs from 4×48px to 12×52px while pressed or dragged, and its colour changes from outline to on-surface (source: pkg:src/__tests__/MDragHandle.test.ts:37-45).
- The split lives in an internal ref that starts from `initialSplit`. There is no two-way binding, no event and no exposed member; changing `initialSplit` afterwards does not move the bar (source: pkg:src/components/MSplitter.vue:30; pkg:dist/api.json).
- When `min` or `max` changes, the current split is not re-clamped until the next move (inferred from source: pkg:src/components/MSplitter.vue:30; pkg:src/components/MSplitter.vue:76).

## Styling

- Panels are transparent; give each slot content its own surface (`bg-surface`, `bg-surface-container-low`) and padding (source: pkg:src/components/MSplitter.vue:113-146).
- The bar colours are fixed to `outline-variant` and `primary` roles with opacity; they follow the theme and dark mode, but there is no prop to change them (source: pkg:src/components/MSplitter.vue:128).
- Put `class` on the root for borders or rounding; keep `overflow-hidden` (attributes fall through to the root element) (inferred from source: pkg:src/components/MSplitter.vue:104-112).
- Do not set `width` or `height` on the panels from outside; the component writes inline percentages.

## Accessibility

- The bar is a focusable `role="separator"` with `aria-orientation` (`vertical` for a horizontal split), `aria-valuenow` (rounded percent of the first panel), `aria-valuemin` and `aria-valuemax` (source: pkg:src/components/MSplitter.vue:117-123).
- The bar has no `aria-label`, `aria-controls` or hint for the keys, and you cannot add one: attributes fall through to the root, not to the bar. Describe the keys in nearby help text when the control matters (inferred from source: pkg:src/components/MSplitter.vue:104-123).
- Keyboard focus is shown as a `bg-primary/12` bar and an outline around the handle (`group-focus-visible:outline-2`) (source: pkg:src/components/MSplitter.vue:128; pkg:src/components/MSplitter.vue:140).
- The 24px-wide handle area is smaller than M3's 48dp target; for coarse pointers offer a keyboard-free alternative (a toggle that collapses a panel) (inferred from source: pkg:src/components/MDragHandle.vue:42).

## SSR / Nuxt

- Auto-imported as `<MSplitter>`. Renders the same on server and client from `initialSplit`; pointer handling starts after hydration (source: pkg:src/components/MSplitter.vue:30-55).
- The handle's size is written on mount, so the capsule appears when the page hydrates (see `MDragHandle`).

## Examples

### Minimal: two panels

```vue
<script setup lang="ts">
import { MSplitter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="h-80">
    <MSplitter>
      <template #first><div class="p-4">Left panel</div></template>
      <template #second><div class="p-4">Right panel</div></template>
    </MSplitter>
  </div>
</template>
```

### Typical: tree beside content with limits

```vue
<script setup lang="ts">
import { MSplitter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="h-[28rem] rounded-xl border border-outline-variant">
    <MSplitter :initial-split="25" :min="15" :max="45">
      <template #first>
        <nav class="p-2" aria-label="Folders">Folder tree</nav>
      </template>
      <template #second>
        <main class="bg-surface-container-low p-4">Contents of the selected folder</main>
      </template>
    </MSplitter>
  </div>
</template>
```

### Advanced: vertical split and a wide-window-only splitter

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MSplitter, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const { widthClass } = useWindowSizeClass()
// A splitter makes sense only where both panels have room
const wide = computed(() => widthClass.value !== 'compact' && widthClass.value !== 'medium')
</script>

<template>
  <div class="h-dvh">
    <MSplitter v-if="wide" direction="vertical" :initial-split="60" :min="30" :max="80">
      <template #first><section class="p-4">Editor</section></template>
      <template #second><section class="bg-surface-container p-4">Result</section></template>
    </MSplitter>
    <div v-else class="flex h-full flex-col">
      <section class="min-h-0 flex-1 overflow-auto p-4">Editor</section>
      <section class="min-h-0 flex-1 overflow-auto bg-surface-container p-4">Result</section>
    </div>
  </div>
</template>
```

### Scenario: admin preview next to a list

```vue
<!-- nuxt -->
<script setup lang="ts">
const { widthClass } = useM3WindowSizeClass()
const wide = computed(() => widthClass.value === 'large' || widthClass.value === 'extra-large')
</script>

<template>
  <div class="h-full">
    <MSplitter v-if="wide" :initial-split="40" :min="25" :max="60">
      <template #first><slot name="list" /></template>
      <template #second><slot name="preview" /></template>
    </MSplitter>
    <slot v-else name="list" />
  </div>
</template>
```

Avoid splitters on mobile or focused task screens; reserve them for wide desktop layouts.

## Pitfalls

- The root height is an inline `style="height: 100%"`, so an `h-80` or `h-screen` class on `<MSplitter>` itself is overridden; size a parent element (as in the examples) instead. `min-h-*` classes still work (source: pkg:src/components/MSplitter.vue:104-112).
- The two panels are `split%` and `100 - split%` of the container, and the 8px bar takes room too, so flex shrinks both panels proportionally: the visible panels are slightly narrower than the percentages, and the bar's centre is a few pixels off the pointer. Percent values in `aria-valuenow` refer to the container, not to the panel (source: pkg:src/components/MSplitter.vue:45-55; pkg:src/components/MSplitter.vue:82-91; pkg:src/components/MSplitter.vue:113-146).
- Right-to-left: in a horizontal split the first panel sits on the right when the page or container is RTL, and the pointer percentage and ArrowLeft/ArrowRight are mirrored to follow it (`isRtl`, `logicalKey`). Vertical splits are unaffected (source: pkg:src/components/MSplitter.vue:12; pkg:src/components/MSplitter.vue:68-69; pkg:src/components/MSplitter.vue:86).
- The component does not report its value: no two-way binding, event or exposed member. To remember the split you cannot read it back: you can only pass a saved value as `initialSplit`, and the user's drags are not saved. Use another layout if the split must persist (source: pkg:dist/api.json; pkg:src/components/MSplitter.vue:30).
- `initialSplit` is read once; changing it later has no effect (source: pkg:src/components/MSplitter.vue:30).
- The root is `height: 100%`: a parent without a height gives a splitter of content height and no independent scrolling (source: pkg:src/components/MSplitter.vue:111).
- Panels are `overflow-auto` with fixed percentages; content with a minimum width wider than its panel scrolls horizontally rather than pushing the bar (source: pkg:src/components/MSplitter.vue:113-145).
- The bar is 8px wide on the layout; the drag handle (24px) overflows it and sits above neighbours via `z-10` (source: pkg:src/components/MSplitter.vue:125-127; pkg:src/components/MDragHandle.vue:42).
- Not responsive: on a phone it does not stack the panels. Replace it with `MListDetail` or a plain column using `useWindowSizeClass` (source: pkg:src/components/MSplitter.vue:104-112).
- In `direction="vertical"` the container needs a real height; with `h-auto` the percentages resolve to nothing (inferred from source: pkg:src/components/MSplitter.vue:45-54).
- `MSplitter` neither remembers sizes nor collapses panels; if persistence is needed, use another layout or store state externally.

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/layout/MSplitter.vue; site: https://m3ui.dev/components/layout/msplitter.
- Example app that uses it: `forge` (source: docs@e5c48b9:src/examples/registry.ts:99).
