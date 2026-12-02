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
keywords: [standard bottom sheet, non-modal bottom sheet, persistent sheet, peek, map sheet, bottom sheet scaffold, partial expanded, drag handle, supporting content, mobile layout, arkusz dolny, stały panel dolny, panel wysuwany, bez przyciemnienia, mapa z panelem, ekran z panelem dolnym]
sources:
  - "pkg:src/components/MBottomSheetScaffold.vue"
  - "pkg:src/__tests__/MBottomSheetScaffold.test.ts"
  - "pkg:src/composables/_useSpring.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/overlays/MBottomSheetScaffold.vue"
  - "https://m3.material.io/components/bottom-sheets/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A screen layout with M3's standard (non-modal) bottom sheet, a port of Compose's `BottomSheetScaffold`: a top bar, the main content, and a sheet that sits over the bottom of the content without a scrim, peeking out when partially expanded while the content stays usable (source: pkg:src/components/MBottomSheetScaffold.vue:2-14; lib@5999b7c:CHANGELOG.md:639).

## Usage

### When to use

- Supporting content that should stay on screen next to the main task on a phone: a list under a map, a basket under a scanner, details under a floor plan.
- A sheet with three states: `hidden`, `partial` (peeks `peekHeight`) and `expanded`.

### When not to use

- A sheet that blocks the screen behind a scrim and goes away after a choice: `MBottomSheet` (the modal sheet).
- A wide window: the sheet is at most 640px wide and centred; use `MSupportingPane` or `MListDetail`, which place the second pane beside the first (source: pkg:src/components/MBottomSheetScaffold.vue:30-31; lib@5999b7c:CHANGELOG.md:777).
- A one-off short decision: `MDialog`.

## Anatomy and variants

- Root: `relative flex h-full flex-col overflow-hidden`, `bg-surface`. It needs a parent with a definite height (a screen with `h-dvh`, or a flex child) (source: pkg:src/components/MBottomSheetScaffold.vue:276).
- Slots: `#top-bar` (above the content, shrink-0), default (the screen, scrollable, padded at the bottom by `peekHeight` so nothing hides under the peeking sheet) and `#sheet` (below the drag handle) (source: pkg:src/components/MBottomSheetScaffold.vue:277-282; pkg:src/components/MBottomSheetScaffold.vue:313).
- The sheet: absolute at the bottom, `surface-container-low`, 28px top corners, elevation 1, `role="region"`, at most `maxWidth` px (default 640) and centred; a 48px handle (a 32 by 4px bar) is the only button (source: pkg:src/components/MBottomSheetScaffold.vue:284-309).
- Three states in `v-model`: `partial` (default), `expanded`, `hidden`. Positions: expanded is 0; partial shows `peekHeight` px (default 56); hidden is fully down (source: pkg:src/components/MBottomSheetScaffold.vue:19-26; pkg:src/components/MBottomSheetScaffold.vue:47-56).
- `skipHiddenState` (default true) removes the hidden state, so the sheet cannot be swiped away. Set it false to allow `hidden` (and then the handle in expanded state goes to hidden) (source: pkg:src/components/MBottomSheetScaffold.vue:26-27; pkg:src/components/MBottomSheetScaffold.vue:246-249).

## Behavior

- The anchor for `partial` exists only when `peekHeight` is greater than 0 and less than the sheet's height; otherwise a requested state falls back to the nearest existing one, as in Compose (source: pkg:src/components/MBottomSheetScaffold.vue:47-65).
- Drag: a release faster than 125 px/s goes to the next state in that direction; otherwise it moves to the next only when dragged 56px past the last state it crossed (source: pkg:src/components/MBottomSheetScaffold.vue:163-167; pkg:src/components/MBottomSheetScaffold.vue:223-232; pkg:src/__tests__/MBottomSheetScaffold.test.ts:53-66).
- The sheet settles with the Default spatial spring; hiding through `v-model` uses the fast effects spring (source: pkg:src/components/MBottomSheetScaffold.vue:72-74; pkg:src/components/MBottomSheetScaffold.vue:147-149).
- The model emits `update:modelValue` only when the sheet settles in a different state after a drag or a handle tap; changing `v-model` from outside animates without emitting (source: pkg:src/components/MBottomSheetScaffold.vue:142-149).
- The sheet's content scrolls only while the sheet is fully expanded; before that, a drag on the content moves the sheet. In the expanded state a downward drag moves the sheet only once the content is scrolled to its top (source: pkg:src/components/MBottomSheetScaffold.vue:84-86; pkg:src/components/MBottomSheetScaffold.vue:185-192; pkg:src/__tests__/MBottomSheetScaffold.test.ts:88-100).
- Handle tap: expanded goes to partial (or hidden when there is no partial state or `skipHiddenState` is false), partial or hidden goes to expanded (source: pkg:src/components/MBottomSheetScaffold.vue:245-250; pkg:src/__tests__/MBottomSheetScaffold.test.ts:77-86).
- `swipeEnabled` false disables dragging; the state then changes only through `v-model` and the handle (source: pkg:src/components/MBottomSheetScaffold.vue:28-29; pkg:src/components/MBottomSheetScaffold.vue:172).
- A drag suppresses the click that ends it, so releasing on a button inside the sheet does not press it (source: pkg:src/components/MBottomSheetScaffold.vue:214-215; pkg:src/components/MBottomSheetScaffold.vue:239-243).
- There is no Escape handling (searched the file for Escape and the Escape stack) (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:1-273).

## Styling

- Roles: the screen is `bg-surface`; the sheet is `bg-surface-container-low` with `shadow-elevation-1`. A strip hanging below the sheet fills the gap that a spring overshoot would open at the bottom (source: pkg:src/components/MBottomSheetScaffold.vue:284-289).
- `peekHeight` (px) and `maxWidth` (px) are props, not classes. The panel's transform is written by script; do not set your own (source: pkg:src/components/MBottomSheetScaffold.vue:82-84).
- Keep your own `overflow-y` off the `#sheet` content root: the component sets `overflow-y` on its content wrapper according to the state (source: pkg:src/components/MBottomSheetScaffold.vue:85).

## Accessibility

- The handle is a real `<button>` with `aria-expanded` (true when expanded) and a label from `M3Locale`: `sheetExpand` when not expanded, otherwise `sheetCollapse`, or `sheetDismiss` when the sheet can be hidden (source: pkg:src/components/MBottomSheetScaffold.vue:251-254; pkg:src/components/MBottomSheetScaffold.vue:300-306).
- The handle is 64 by 48px, a comfortable touch target (source: pkg:src/components/MBottomSheetScaffold.vue:302).
- The sheet is `role="region"` without an accessible name; add your own heading inside, or wrap the content so assistive technology can name it (searched for `aria-label` on the region) (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:286-289).
- Content hidden under the peeking sheet is not removed from the tab order: elements of the sheet still receive focus while the sheet is partial (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:312-314).

## SSR / Nuxt

- Auto-imported as `<MBottomSheetScaffold>`. The sheet's `translateY` is written by script after mount (`measure()` in `onMounted`); the server markup has no transform, which is the expanded position at the bottom of the screen. A server-rendered page therefore shows the sheet fully expanded (up to the root's height, with its content area still `overflow-y-hidden`) until hydration moves it to `partial`; this is a visible jump, not one frame, on a slow connection. The `ResizeObserver` and animation-frame callbacks also run only after mount (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:82-87; pkg:src/components/MBottomSheetScaffold.vue:153-161; pkg:src/components/MBottomSheetScaffold.vue:257-266).
- To avoid the jump, render the scaffold on the client only (`<ClientOnly>` with a placeholder, or `v-if` after mount), or hide the sheet with CSS until mounted (inferred from source: pkg:src/components/MBottomSheetScaffold.vue:286-291).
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
      <p class="p-4 text-body-large">Ekran główny.</p>
      <template #sheet>
        <p class="px-6 pb-6 text-body-large">Panel dolny.</p>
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
      <template #top-bar><MTopAppBar title="Trasa zbiórki" /></template>
      <div class="p-4">Plan magazynu</div>
      <template #sheet>
        <div class="px-6 pb-6">
          <h2 class="text-title-medium text-on-surface">Następne lokalizacje</h2>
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
        <MButton @click="state = state === 'hidden' ? 'partial' : 'hidden'">Pokaż koszyk</MButton>
      </div>
      <template #sheet>
        <div class="px-6 pb-6">Koszyk zbiórki</div>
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
          <p class="text-title-medium text-on-surface">Zebrano {{ collected }} z {{ total }}</p>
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
      <template #sheet>Szczegóły</template>
    </MBottomSheetScaffold>
  </div>
</template>
```

## Pitfalls

- `class` on `<MBottomSheetScaffold>` falls through to the root `<div>`, which already has `h-full`; a second `h-*` class competes with it by stylesheet order, not by position. Size the parent instead (a wrapper with `h-dvh`) (source: pkg:src/components/MBottomSheetScaffold.vue:276).
- The scaffold's main content area (`overflow-auto`, padded by `peekHeight`) keeps scrolling while the sheet is partial, but the last `peekHeight` px of the screen are covered by the sheet only if the sheet is exactly that tall: a sheet taller than the screen is `max-h-full` and its content scrolls inside once expanded (source: pkg:src/components/MBottomSheetScaffold.vue:280-282; pkg:src/components/MBottomSheetScaffold.vue:289; pkg:src/components/MBottomSheetScaffold.vue:312).
- No height on the parent: the root is `h-full`, so a parent without a height collapses the screen and the sheet (source: pkg:src/components/MBottomSheetScaffold.vue:276).
- The default value of `v-model` is `partial`, not `hidden`; a hidden sheet needs `skipHiddenState` set to false, otherwise the requested `hidden` falls back to `partial` (source: pkg:src/components/MBottomSheetScaffold.vue:33-36; pkg:src/components/MBottomSheetScaffold.vue:59-65; pkg:src/__tests__/MBottomSheetScaffold.test.ts:67-75).
- Native scrolling of the sheet is off until it is fully expanded, and the sheet is `touch-none`: put scrollable lists in `#sheet` and expect that the first drag moves the sheet rather than the list (source: pkg:src/components/MBottomSheetScaffold.vue:84-86; pkg:src/components/MBottomSheetScaffold.vue:290).
- Do not use the sheet as a modal: there is no scrim, no Escape and no focus trap (see Behavior and Accessibility).
- Large `peekHeight` (taller than the sheet's content) removes the partial state, so the handle toggles expanded and hidden/none (source: pkg:src/components/MBottomSheetScaffold.vue:54).
- A 28px top corner and elevation 1 follow Compose's `SheetBottomTokens`; the web spec may differ slightly (source: pkg:src/components/MBottomSheetScaffold.vue:284).
- The upstream changelog records a 120Hz drag fix for this sheet; avoid adding `touch-action` rules on elements inside the sheet that allow vertical panning (source: lib@5999b7c:CHANGELOG.md:628).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/overlays/MBottomSheetScaffold.vue; site: https://m3ui.dev/components/overlays/mbottomsheetscaffold.
- No example app uses it (checked `src/examples`).
