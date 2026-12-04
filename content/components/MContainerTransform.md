---
name: MContainerTransform
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Transition patterns"
  url: "https://m3.material.io/styles/motion/transitions/transition-patterns"
  expressive: false
since: "1.1.4"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MContainerTransform }
related: [useContainerTransform, MDialog, MSideSheet, MBottomSheet, MTransition, MCard]
keywords: [container transform, morph, expand, hero transition, shared element, dialog, fullscreen, animacja przejścia, transformacja kontenera, powiększenie karty, przejście widoku]
sources:
  - "pkg:src/components/MContainerTransform.vue:1-321"
  - "pkg:src/composables/useContainerTransform.ts:1-59"
  - "pkg:src/composables/_containerTransform.ts:1-179"
  - "pkg:src/composables/_useEscapeStack.ts:1-35"
  - "pkg:src/composables/_useScrollLock.ts:1-41"
  - "pkg:src/__tests__/MContainerTransform.test.ts:59-279"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:508-510"
  - "docs@a6d865f:src/pages/components/utility/MContainerTransform.vue"
  - "https://m3.material.io/styles/motion/transitions/transition-patterns"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MContainerTransform` implements Material's container transform motion pattern: a trigger element (card, list row, image, or FAB) morphs its bounds, corner radius, and surface into an expanded view and shrinks back on close (source: pkg:src/components/MContainerTransform.vue:3-8). It supports inline single-trigger usage via `#default` and `#expanded` slots or multi-trigger grids via a `useContainerTransform()` `controller` (source: pkg:src/components/MContainerTransform.vue:7-11; pkg:src/composables/useContainerTransform.ts:31-41).

## Usage

### When to use

- Expanding a card, list item, thumbnail, or FAB into its detail view so the user retains spatial continuity between the trigger and the destination (source: https://m3.material.io/styles/motion/transitions/transition-patterns; pkg:src/components/MContainerTransform.vue:3-4).
- Opening one shared detail panel from many cards or rows in a grid by binding a `controller` from `useContainerTransform()` and calling `controller.open($event, item)` (source: pkg:src/composables/useContainerTransform.ts:31-58).
- Opening non-modal floating panels (such as a corner chat box or side panel) using `mode="custom"` and `:scrim="false"` (source: pkg:src/components/MContainerTransform.vue:29-42).

### When not to use

- Standard confirmations, alerts, or forms with no spatial origin element: use `MDialog` or `MConfirmDialog`.
- Route or tab transitions between peer views without a persistent source container: use `MTransition`.
- Persistent edge sheets that always slide from a viewport edge: use `MSideSheet` or `MBottomSheet`.

## Anatomy and variants

- Anchor wrapper: `<span class="contents">` around `#default` providing `{ open, isOpen }`; omitted when `#default` is not provided and driven by `controller` (source: pkg:src/components/MContainerTransform.vue:272-274).
- Teleported overlay (`<Teleport to="body">`): fixed backdrop container containing an optional scrim (`scrim`, 32% black opacity), a shadow wrapper, an animated clip container, a cloned ghost of the source element during transition, and the `role="dialog"` panel wrapping `#expanded` with `{ close, item }` (source: pkg:src/components/MContainerTransform.vue:275-305; pkg:src/composables/_containerTransform.ts:23).
- `mode`: `"fullscreen"` (default, fills viewport with `inset-0`), `"dialog"` (centered panel constrained to `min(maxWidth, calc(100% - 48px))`, `maxWidth` default `"560px"`, 28px border radius, elevation 3), or `"custom"` (no preset inset or radius; positioned and sized via classes passed to the component, for example `bottom-4 end-4 w-80 h-96`; logical `start`/`end` utilities follow the page direction) (source: pkg:src/components/MContainerTransform.vue:33-36; pkg:src/components/MContainerTransform.vue:268; pkg:src/components/MContainerTransform.vue:296; pkg:src/components/MContainerTransform.vue:315-319).
- `scrim` (default `true`): renders the dimmed backdrop, enables body scroll lock, and sets `aria-modal="true"`; when `false`, the backdrop is `pointer-events-none` and the page stays interactive (source: pkg:src/components/MContainerTransform.vue:245; pkg:src/components/MContainerTransform.vue:276-293).

## Behavior

- Transition engine: ports Android `MaterialContainerTransform` defaults (`500` ms open, `400` ms close on the two-segment emphasized curve, uniform scale fit-to-width or fit-to-height without stretching, clip-path morphing, and Android fade/mask thresholds), pre-sampling frames into Web Animations on the compositor (source: pkg:src/composables/_containerTransform.ts:4-25; pkg:src/composables/_containerTransform.ts:131-165).
- Source cloning: while transitioning, the source element is hidden (`visibility: hidden`) and a `cloneNode(true)` ghost (`aria-hidden="true"`, `inert`) copies its CSS custom properties (`--*`, preserving `MScheme` colors) and typography styles (source: pkg:src/components/MContainerTransform.vue:75-95; pkg:src/components/MContainerTransform.vue:112-116).
- Interruptible reversal: opening or closing while an animation is running reverses the active Web Animations in place (`animation.reverse()` with `fill: 'both'`) instead of jumping (source: pkg:src/components/MContainerTransform.vue:148-153; pkg:src/components/MContainerTransform.vue:173-198; pkg:src/__tests__/MContainerTransform.test.ts:128-149).
- Dismissal: pressing Escape closes via the library's Escape stack; clicking the scrim closes in `"dialog"` and `"custom"` modes unless `persistent` is `true` (scrim click never closes `"fullscreen"` mode); when `scrim` is `false` and `persistent` is `false`, a `pointerdown` outside both the panel and the source element closes it (source: pkg:src/components/MContainerTransform.vue:246-258; pkg:src/components/MContainerTransform.vue:282; pkg:src/composables/_useEscapeStack.ts:1-35; pkg:src/__tests__/MContainerTransform.test.ts:160-209).
- `closeOnBack` (default `true`): integrates with the browser `CloseWatcher` API (when available) so Android back closes the panel without touching router history (source: pkg:src/components/MContainerTransform.vue:213-227; pkg:src/__tests__/MContainerTransform.test.ts:226-259).
- Reduced motion or zero-sized elements skip the Web Animation and open/close immediately (source: pkg:src/components/MContainerTransform.vue:132; pkg:src/components/MContainerTransform.vue:183-186; pkg:src/components/MContainerTransform.vue:200-204).

## Styling

- `defineOptions({ inheritAttrs: false })` forwards fallthrough attributes (`class`, `style`) to the inner `role="dialog"` panel rather than the anchor wrapper (source: pkg:src/components/MContainerTransform.vue:23; pkg:src/components/MContainerTransform.vue:288-297).
- Default surface styling (`.m3-ct-panel` with `var(--color-surface)` / `var(--color-on-surface)`, and `.m3-ct-dialog` with `var(--color-surface-container-high)`, `28px` radius, and `var(--shadow-elevation-3)`) is placed inside `@layer base`, so Tailwind utility classes passed on the component override them in every `mode` (source: pkg:src/components/MContainerTransform.vue:309-320; pkg:src/__tests__/MContainerTransform.test.ts:173-187).
- During transition, the clip container cuts off `box-shadow`, so the parent layer temporarily applies a `drop-shadow` filter when the panel has a computed shadow (source: pkg:src/components/MContainerTransform.vue:105-110).

## Accessibility

- The expanded panel has `role="dialog"`, `tabindex="-1"`, optional `aria-label` from `label`, and `aria-modal="true"` when `scrim` is `true` (source: pkg:src/components/MContainerTransform.vue:291-294).
- On open, focus moves into the panel (`preventScroll: true`); on close, focus returns to the source element if focus was inside the panel or on `document.body` (source: pkg:src/components/MContainerTransform.vue:127; pkg:src/components/MContainerTransform.vue:182; pkg:src/components/MContainerTransform.vue:201).
- Pass a meaningful `label` so screen readers announce the dialog name (inferred from source: pkg:src/components/MContainerTransform.vue:37; pkg:src/components/MContainerTransform.vue:293).

## SSR / Nuxt

- Safe under SSR: only the `#default` slot renders during server rendering (`mounted` starts `false`), and the teleported overlay mounts only on the client after opening (source: pkg:src/components/MContainerTransform.vue:63; pkg:src/components/MContainerTransform.vue:275-276; lib@63e26b0:CHANGELOG.md:508).
- Auto-imported in Nuxt as `<MContainerTransform>` and `useM3ContainerTransform` (for `useContainerTransform`).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MContainerTransform, MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContainerTransform label="Details">
    <template #default="{ open }">
      <MButton @click="open">Open details</MButton>
    </template>
    <template #expanded="{ close }">
      <div class="p-6">
        <h2 class="text-headline-small">Details</h2>
        <MButton class="mt-4" variant="tonal" @click="close">Close</MButton>
      </div>
    </template>
  </MContainerTransform>
</template>
```

### Typical: dialog mode with v-model:open

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MContainerTransform, MCard, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MContainerTransform v-model:open="open" mode="dialog" max-width="480px" label="Edit note">
    <template #default="{ open: expand }">
      <MCard class="cursor-pointer p-4" @click="expand">
        <p class="text-title-medium">Warehouse note</p>
        <p class="text-body-medium text-on-surface-variant">Click to expand and edit</p>
      </MCard>
    </template>
    <template #expanded="{ close }">
      <div class="p-6">
        <h2 class="text-title-large">Edit note</h2>
        <p class="mt-2 text-body-medium text-on-surface-variant">Dialog content stays centered on desktop.</p>
        <div class="mt-6 flex justify-end gap-2">
          <MButton variant="text" @click="close">Cancel</MButton>
          <MButton @click="close">Save</MButton>
        </div>
      </div>
    </template>
  </MContainerTransform>
</template>
```

### Advanced: shared controller across a list of cards

```vue
<script setup lang="ts">
import { MContainerTransform, MCard, MButton, useContainerTransform } from '@m3ui-vue/m3ui-vue'

interface Order {
  id: string
  number: string
  items: number
}

const orders: Order[] = [
  { id: '1', number: 'ZK-1042', items: 4 },
  { id: '2', number: 'ZK-1043', items: 12 },
]

const detail = useContainerTransform<Order>()
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <MCard
      v-for="order in orders"
      :key="order.id"
      class="cursor-pointer p-4"
      @click="detail.open($event, order)"
    >
      <p class="text-title-medium">{{ order.number }}</p>
      <p class="text-body-small text-on-surface-variant">{{ order.items }} pozycji</p>
    </MCard>
  </div>

  <MContainerTransform :controller="detail" mode="dialog" label="Podgląd zamówienia">
    <template #expanded="{ close, item }">
      <div class="p-6">
        <h2 class="text-headline-small">{{ item?.number }}</h2>
        <p class="mt-2 text-body-medium">Pozycje: {{ item?.items }}</p>
        <MButton class="mt-6" @click="close">Zamknij</MButton>
      </div>
    </template>
  </MContainerTransform>
</template>
```

### Nuxt: non-modal custom corner panel

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <MContainerTransform
    v-model:open="open"
    mode="custom"
    :scrim="false"
    label="Szybka pomoc"
    class="end-4 bottom-4 h-72 w-80 rounded-xl bg-surface-container-high p-4 shadow-elevation-3"
  >
    <template #default="{ open: expand }">
      <MButton variant="tonal" icon="help" @click="expand">Pomoc</MButton>
    </template>
    <template #expanded="{ close }">
      <div class="flex h-full flex-col justify-between">
        <p class="text-title-medium">Skróty skanera</p>
        <MButton variant="text" @click="close">Zamknij</MButton>
      </div>
    </template>
  </MContainerTransform>
</template>
```

## Pitfalls

- `mode="custom"` does not add positioning or sizing classes (`inset-0` is omitted); without classes like `inset-y-0 end-0 w-96` or `bottom-4 end-4 w-80 h-96`, the panel has no explicit placement (source: pkg:src/components/MContainerTransform.vue:29-31; pkg:src/components/MContainerTransform.vue:296).
- Scrim clicks do not close `mode="fullscreen"` even when `persistent` is `false`; in fullscreen mode only Escape, `close()`, `CloseWatcher`, or `v-model:open` closes it (source: pkg:src/components/MContainerTransform.vue:282).
- The `#default` slot wrapper uses `class="contents"` and reads its first element child as the animation origin: pass a single root element inside `#default`, not bare text or multiple sibling elements (inferred from source: pkg:src/components/MContainerTransform.vue:65; pkg:src/components/MContainerTransform.vue:272).
- **The expanded view exists only while open**: the teleported overlay (rendered only while `mounted` is true, `fixed inset-0 z-50`) is created when it opens and removed after the closing animation, so `#expanded` content loses its state (form values, scroll position, requests) on every close. Keep state in the parent or in the `item` (source: pkg:src/components/MContainerTransform.vue:122-130; pkg:src/components/MContainerTransform.vue:275-305).
- **Calling `open()` on an open controller does not animate again**: `show()` runs only when `isOpen` flips from `false` to `true`, so a second `controller.open($event, other)` swaps `item` (and `source`) without a new transform, and the first source stays hidden until close; call `close()` first, or let the expanded view show one item at a time (inferred from source: pkg:src/components/MContainerTransform.vue:229-237; pkg:src/composables/useContainerTransform.ts:50-54).
- **`v-model:open="true"` on first render has no origin**: `openModel` is watched with `immediate: true`; at setup the anchor element is not rendered yet, so it opens without a source to grow from (no transform, no ghost). The server HTML and the first client render are closed either way (`mounted` starts `false`), so there is no hydration mismatch; open from a click for the animation (source: pkg:src/components/MContainerTransform.vue:63-65; pkg:src/components/MContainerTransform.vue:239-244).
- **The panel scrolls and is absolutely positioned**: it is `absolute overflow-y-auto` inside a fixed layer, so in `custom` mode a missing width/height gives an auto-sized, top-left panel, and tall content scrolls inside the panel only when you also give it a height or `max-h-*` (source: pkg:src/components/MContainerTransform.vue:295-298).
- Elements with `id` inside `#default` have `id` stripped from the temporary cloned ghost during transition so duplicate IDs do not appear in the DOM (source: pkg:src/components/MContainerTransform.vue:77-78).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MContainerTransform.vue; site: https://m3ui.dev/components/utility/mcontainertransform.
- Not used directly in any upstream example app in `docs@a6d865f`.
