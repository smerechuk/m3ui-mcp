---
name: MBottomSheetScaffold
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Bottom sheets"
  url: "https://m3.material.io/components/bottom-sheets/overview"
  expressive: false
since: "1.0.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MBottomSheetScaffold }
related: [MBottomSheet, MSideSheet, MSupportingPane, MListDetail, MTopAppBar]
keywords: [standard bottom sheet, non-modal bottom sheet, persistent sheet, peek, map sheet, bottom sheet scaffold, partial expanded, drag handle, supporting content, mobile layout]
sources:
  - "pkg:src/components/MBottomSheetScaffold.vue"
  - "pkg:src/__tests__/MBottomSheetScaffold.test.ts"
  - "pkg:src/composables/_useSpring.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/overlays/MBottomSheetScaffold.vue"
  - "https://m3.material.io/components/bottom-sheets/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A screen layout with M3's standard (non-modal) bottom sheet, a port of Compose's `BottomSheetScaffold`: a top bar, the main content, and a sheet that sits over the bottom of the content without a scrim, peeking out when partially expanded while the content stays usable (source: pkg:src/components/MBottomSheetScaffold.vue:2-14; lib@cdd6293:CHANGELOG.md:1356).

## Usage

### When to use

- Supporting content that should stay on screen next to the main task on a phone: a list under a map, a basket under a scanner, details under a floor plan.
- A sheet with three states: `hidden`, `partial` (peeks `peekHeight`) and `expanded`.

### When not to use

- A sheet that blocks the screen behind a scrim and goes away after a choice: `MBottomSheet` (the modal sheet).
- A wide window: the sheet is at most 640px wide and centred; use `MSupportingPane` or `MListDetail`, which place the second pane beside the first (source: pkg:src/components/MBottomSheetScaffold.vue:31-32; lib@cdd6293:CHANGELOG.md:1494).
- A one-off short decision: `MDialog`.

## Anatomy and variants

- Root: `relative flex h-full flex-col overflow-hidden`, `bg-surface`. It needs a parent with a definite height (a screen with `h-dvh`, or a flex child) (source: pkg:src/components/MBottomSheetScaffold.vue:290).
- Slots: `#top-bar` (above the content, shrink-0), default (the screen, scrollable, padded at the bottom by `peekHeight` so nothing hides under the peeking sheet) and `#sheet` (below the drag handle) (source: pkg:src/components/MBottomSheetScaffold.vue:291-296; pkg:src/components/MBottomSheetScaffold.vue:327).
- The sheet: absolute at the bottom, `surface-container-low`, 28px top corners, elevation 1, `role="region"`, at most `maxWidth` px (default 640) and centred; a 48px handle (a 32 by 4px bar) is the only button (source: pkg:src/components/MBottomSheetScaffold.vue:298-323).
- Three states in `v-model`: `partial` (default), `expanded`, `hidden`. Positions: expanded is 0; partial shows `peekHeight` px (default 56); hidden is fully down (source: pkg:src/components/MBottomSheetScaffold.vue:20-27; pkg:src/components/MBottomSheetScaffold.vue:51-60).
- `skipHiddenState` (default true) removes the hidden state, so the sheet cannot be swiped away. Set it false to allow `hidden` (and then the handle in expanded state goes to hidden) (source: pkg:src/components/MBottomSheetScaffold.vue:27-28; pkg:src/components/MBottomSheetScaffold.vue:260-263).

## Behavior

- The anchor for `partial` exists only when `peekHeight` is greater than 0 and less than the sheet's height; otherwise a requested state falls back to the nearest existing one, as in Compose (source: pkg:src/components/MBottomSheetScaffold.vue:51-69).
- Drag: a release faster than 125 px/s goes to the next state in that direction; otherwise it moves to the next only when dragged 56px past the last state it crossed (source: pkg:src/components/MBottomSheetScaffold.vue:177-181; pkg:src/components/MBottomSheetScaffold.vue:237-246; pkg:src/__tests__/MBottomSheetScaffold.test.ts:53-66).
- The sheet settles with the Default spatial spring; hiding through `v-model` uses the fast effects spring (source: pkg:src/components/MBottomSheetScaffold.vue:76-78; pkg:src/components/MBottomSheetScaffold.vue:161-163).
- The model emits `update:modelValue` only when the sheet settles in a different state after a drag or a handle tap; changing `v-model` from outside animates without emitting (source: pkg:src/components/MBottomSheetScaffold.vue:156-163).
- The sheet's content scrolls only while the sheet is fully expanded; before that, a drag on the content moves the sheet. In the expanded state a downward drag moves the sheet only once the content is scrolled to its top (source: pkg:src/components/MBottomSheetScaffold.vue:88-90; pkg:src/components/MBottomSheetScaffold.vue:199-206; pkg:src/__tests__/MBottomSheetScaffold.test.ts:88-100).
- Handle tap: expanded goes to partial (or hidden when there is no partial state or `skipHiddenState` is false), partial or hidden goes to expanded (source: pkg:src/components/MBottomSheetScaffold.vue:259-264; pkg:src/__tests__/MBottomSheetScaffold.test.ts:77-86).
- `swipeEnabled` false disables dragging; the state then changes only through `v-model` and the handle (source: pkg:src/components/MBottomSheetScaffold.vue:29-30; pkg:src/components/MBottomSheetScaffold.vue:186).
- A drag suppresses the click that ends it, so releasing on a button inside the sheet does not press it (source: pkg:src/components/MBottomSheetScaffold.vue:228-229; pkg:src/components/MBottomSheetScaffold.vue:253-257).
- There is no Escape handling (searched the file for Escape and the Escape stack) (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:1-287).

## Styling

- Roles: the screen is `bg-surface`; the sheet is `bg-surface-container-low` with `shadow-elevation-1`. A strip hanging below the sheet fills the gap that a spring overshoot would open at the bottom (source: pkg:src/components/MBottomSheetScaffold.vue:298-303).
- `peekHeight` (px) and `maxWidth` (px) are props, not classes. The panel's transform is written by script; do not set your own (source: pkg:src/components/MBottomSheetScaffold.vue:86-88).
- Keep your own `overflow-y` off the `#sheet` content root: the component sets `overflow-y` on its content wrapper according to the state (source: pkg:src/components/MBottomSheetScaffold.vue:89).

## Accessibility

- The handle is a real `<button>` with `aria-expanded` (true when expanded) and a label from `M3Locale`: `sheetExpand` when not expanded, otherwise `sheetCollapse`, or `sheetDismiss` when the sheet can be hidden (source: pkg:src/components/MBottomSheetScaffold.vue:265-268; pkg:src/components/MBottomSheetScaffold.vue:314-320).
- The handle is 64 by 48px, a comfortable touch target (source: pkg:src/components/MBottomSheetScaffold.vue:316).
- The sheet is `role="region"` without an accessible name; add your own heading inside, or wrap the content so assistive technology can name it (searched for `aria-label` on the region) (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:300-303).
- Content hidden under the peeking sheet is not removed from the tab order: elements of the sheet still receive focus while the sheet is partial (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:326-328).

## SSR / Nuxt

- Auto-imported as `<MBottomSheetScaffold>`. The sheet's `translateY` is written by script after mount (`measure()` in `onMounted`); the server markup has no transform, which is the expanded position at the bottom of the screen. A server-rendered page therefore shows the sheet fully expanded (up to the root's height, with its content area still `overflow-y-hidden`) until hydration moves it to `partial`; this is a visible jump, not one frame, on a slow connection. The `ResizeObserver` and animation-frame callbacks also run only after mount (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:86-91; pkg:src/components/MBottomSheetScaffold.vue:167-175; pkg:src/components/MBottomSheetScaffold.vue:271-280).
- To avoid the jump, render the scaffold on the client only (`<ClientOnly>` with a placeholder, or `v-if` after mount), or hide the sheet with CSS until mounted (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:300-305).
- The initial `v-model` should be the same on server and client.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheetScaffold } from '@m3ui-vue/m3ui-vue'

const state = ref<'hidden' | 'partial' | 'expanded'>('partial')
</script>

<template>
  <div class="h-dvh">
    <MBottomSheetScaffold v-model="state">
      <p class="p-4 text-body-large">Main screen.</p>
      <template #sheet>
        <p class="px-6 pb-6 text-body-large">Bottom panel.</p>
      </template>
    </MBottomSheetScaffold>
  </div>
</template>
```

### Typical: top bar, taller peek

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheetScaffold, MTopAppBar } from '@m3ui-vue/m3ui-vue'

const state = ref<'hidden' | 'partial' | 'expanded'>('partial')
</script>

<template>
  <div class="h-dvh">
    <MBottomSheetScaffold v-model="state" :peek-height="120">
      <template #top-bar><MTopAppBar title="Picking route" /></template>
      <div class="p-4">Warehouse plan</div>
      <template #sheet>
        <div class="px-6 pb-6">
          <h2 class="text-title-medium text-on-surface">Next locations</h2>
        </div>
      </template>
    </MBottomSheetScaffold>
  </div>
</template>
```

### Advanced: hideable sheet, controlled from outside

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheetScaffold, MButton } from '@m3ui-vue/m3ui-vue'

const state = ref<'hidden' | 'partial' | 'expanded'>('hidden')
</script>

<template>
  <div class="h-dvh">
    <MBottomSheetScaffold v-model="state" :skip-hidden-state="false" :peek-height="96" :max-width="560">
      <div class="p-4">
        <MButton @click="state = state === 'hidden' ? 'partial' : 'hidden'">Show basket</MButton>
      </div>
      <template #sheet>
        <div class="px-6 pb-6">Picking basket</div>
      </template>
    </MBottomSheetScaffold>
  </div>
</template>
```

### Scenario: basket peeking under the scanner

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheetScaffold } from '@m3ui-vue/m3ui-vue'

const sheet = ref<'hidden' | 'partial' | 'expanded'>('partial')
defineProps<{ collected: number; total: number }>()
</script>

<template>
  <div class="h-dvh">
    <MBottomSheetScaffold v-model="sheet" :peek-height="72">
      <slot name="scanner" />
      <template #sheet>
        <div class="px-6 pb-6">
          <p class="text-title-medium text-on-surface">Picked {{ collected }} of {{ total }}</p>
          <slot name="basket" />
        </div>
      </template>
    </MBottomSheetScaffold>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const state = ref<'hidden' | 'partial' | 'expanded'>('partial')
</script>

<template>
  <div class="h-dvh">
    <MBottomSheetScaffold v-model="state">
      <NuxtPage />
      <template #sheet>Details</template>
    </MBottomSheetScaffold>
  </div>
</template>
```

## Pitfalls

- `class` on `<MBottomSheetScaffold>` falls through to the root `<div>`, which already has `h-full`; a second `h-*` class competes with it by stylesheet order, not by position. Size the parent instead (a wrapper with `h-dvh`) (source: pkg:src/components/MBottomSheetScaffold.vue:290).
- The scaffold's main content area (`overflow-auto`, padded by `peekHeight`) keeps scrolling while the sheet is partial, but the last `peekHeight` px of the screen are covered by the sheet only if the sheet is exactly that tall: a sheet taller than the screen is `max-h-full` and its content scrolls inside once expanded (source: pkg:src/components/MBottomSheetScaffold.vue:294-296; pkg:src/components/MBottomSheetScaffold.vue:303; pkg:src/components/MBottomSheetScaffold.vue:326).
- No height on the parent: the root is `h-full`, so a parent without a height collapses the screen and the sheet (source: pkg:src/components/MBottomSheetScaffold.vue:290).
- The default value of `v-model` is `partial`, not `hidden`; a hidden sheet needs `skipHiddenState` set to false, otherwise the requested `hidden` falls back to `partial` (source: pkg:src/components/MBottomSheetScaffold.vue:37-40; pkg:src/components/MBottomSheetScaffold.vue:63-69; pkg:src/__tests__/MBottomSheetScaffold.test.ts:67-75).
- Native scrolling of the sheet is off until it is fully expanded, and the sheet is `touch-none`: put scrollable lists in `#sheet` and expect that the first drag moves the sheet rather than the list (source: pkg:src/components/MBottomSheetScaffold.vue:88-90; pkg:src/components/MBottomSheetScaffold.vue:304).
- Do not use the sheet as a modal: there is no scrim, no Escape and no focus trap (see Behavior and Accessibility).
- Large `peekHeight` (taller than the sheet's content) removes the partial state, so the handle toggles expanded and hidden/none (source: pkg:src/components/MBottomSheetScaffold.vue:58).
- A 28px top corner and elevation 1 follow Compose's `SheetBottomTokens`; the web spec may differ slightly (source: pkg:src/components/MBottomSheetScaffold.vue:298).
- The upstream changelog records a 120Hz drag fix for this sheet; avoid adding `touch-action` rules on elements inside the sheet that allow vertical panning (source: lib@cdd6293:CHANGELOG.md:1345).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/overlays/MBottomSheetScaffold.vue; site: https://m3ui.dev/components/overlays/mbottomsheetscaffold.
- No example app uses it (checked `src/examples`).
