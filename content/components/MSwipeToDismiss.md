---
name: MSwipeToDismiss
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.9.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSwipeToDismiss }
related: [vSwipe, MList, MListItem, MCard, MSnackbar]
keywords: [swipe to dismiss, swipe action, gesture, archive, delete, list row]
sources:
  - "pkg:src/components/MSwipeToDismiss.vue:1-247"
  - "pkg:src/components/MListItem.vue:305-309"
  - "pkg:src/composables/_useSegmentRuns.ts:1-26"
  - "pkg:src/__tests__/MSwipeToDismiss.test.ts:15-104"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:759"
  - "docs@a6729cf:src/pages/components/utility/MSwipeToDismiss.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MSwipeToDismiss` is a Vue port of Jetpack Compose's `SwipeToDismissBox`: it wraps a row or card so users can swipe it horizontally (`start-to-end` or `end-to-start`) to reveal a `#background` action layer and dismiss it, staying dismissed until `v-model` returns to `'settled'` or `reset()` is called (source: pkg:src/components/MSwipeToDismiss.vue:3-14; pkg:src/components/MSwipeToDismiss.vue:230-246).

## Usage

### When to use

- Mobile or handheld scanner list items (alerts, tasks, messages) with quick swipe-to-archive or swipe-to-delete actions, typically paired with an undo toast/snackbar (source: pkg:src/components/MSwipeToDismiss.vue:3-6).
- Rows that need a directional revealed `#background` responding to live swipe `direction`, `target`, and `progress` (`0` to `1`) (source: pkg:src/components/MSwipeToDismiss.vue:9-11; pkg:src/components/MSwipeToDismiss.vue:240-242).

### When not to use

- Detecting simple swipe events on any element without sliding content and background reveal: use the `v-swipe` directive.
- Reordering items vertically: use `MDragDropList`.

## Anatomy and variants

- Root (`class="relative touch-pan-y overflow-hidden"`): reserves vertical touch scrolling while capturing horizontal drags (source: pkg:src/components/MSwipeToDismiss.vue:105-106; pkg:src/components/MSwipeToDismiss.vue:239).
- Background layer (`<div class="absolute inset-0 flex">`): renders `#background` with `{ direction, target, progress }`, where `direction` is the current drag side (`'settled' | 'start-to-end' | 'end-to-start'`), `target` is the anchor it would settle into upon a slow release, and `progress` is `abs(offset) / width` clamped to `[0, 1]` (source: pkg:src/components/MSwipeToDismiss.vue:56-65; pkg:src/components/MSwipeToDismiss.vue:240-242).
- Foreground layer: wraps `#default` and translates horizontally via `translateX()` (RTL-aware via computed CSS `direction`) (source: pkg:src/components/MSwipeToDismiss.vue:67-70; pkg:src/components/MSwipeToDismiss.vue:214; pkg:src/components/MSwipeToDismiss.vue:243-245).
- Direction toggles: `startToEnd` and `endToStart` (both default `true`) independently allow or block swiping in each reading direction (source: pkg:src/components/MSwipeToDismiss.vue:23-26; pkg:src/components/MSwipeToDismiss.vue:148-150; pkg:src/__tests__/MSwipeToDismiss.test.ts:71-76).

## Behavior

- Gesture recognition: ignores non-primary mouse buttons, `disabled` state, and already-dismissed states (`settled !== 'settled'`); waits for `> 8` px movement and abandons the drag if vertical movement exceeds horizontal movement (`abs(dy) > SLOP && abs(dy) > abs(dx)`) so page scrolling works normally (source: pkg:src/components/MSwipeToDismiss.vue:107; pkg:src/components/MSwipeToDismiss.vue:118-147).
- Threshold & fling: dismisses if dragged past `threshold` (default `56` px) or if released with a fling velocity `>= 125` px/s (measured over the last 100 ms, zeroed if pointer stopped > 40 ms before release) (source: pkg:src/components/MSwipeToDismiss.vue:109; pkg:src/components/MSwipeToDismiss.vue:164-192; pkg:src/__tests__/MSwipeToDismiss.test.ts:46-69).
- Snap animation: settles into `0`, `+width`, or `-width` over `300` ms using Compose's `FastOutSlowIn` easing via `requestAnimationFrame()` (source: pkg:src/components/MSwipeToDismiss.vue:72-88).
- Events & immediate undo: when settling at a new `SwipeToDismissValue`, emits `update:modelValue` and (for non-`'settled'` states) `dismiss`; if a `@dismiss` handler synchronously resets `v-model` back to `'settled'`, the next tick detects the prop difference and animates it smoothly back (source: pkg:src/components/MSwipeToDismiss.vue:90-100; pkg:src/__tests__/MSwipeToDismiss.test.ts:78-93).
- Click suppression: suppresses the trailing `click` event in capture phase after a completed drag so releasing over a button inside `#default` does not trigger a click (source: pkg:src/components/MSwipeToDismiss.vue:204-210).
- Exposed methods: `reset()` animates back to `'settled'`, and `dismiss(dir)` animates to `'start-to-end'` or `'end-to-start'` (source: pkg:src/components/MSwipeToDismiss.vue:230-235).

## Styling

- Put surface backgrounds (`bg-surface`, `bg-surface-container-low`) on the element inside `#default` (such as `MListItem` or `MCard`); the foreground wrapper itself has no background, so transparent foreground content would show `#background` underneath (inferred from source: pkg:src/components/MSwipeToDismiss.vue:239-245).
- Style `#background` conditionally using `target !== 'settled'` or `progress` for color shifts and icon alignment on each side (source: pkg:src/components/MSwipeToDismiss.vue:241; pkg:src/__tests__/MSwipeToDismiss.test.ts:19).

## Accessibility

- Swipe gestures have no built-in keyboard alternative on `MSwipeToDismiss` itself; provide an explicit button or menu action inside or next to the row for keyboard and screen-reader users (inferred from source: pkg:src/components/MSwipeToDismiss.vue:238-246).
- Respects CSS `direction: rtl` by inverting drag sign, anchor offsets, and `translateX()` direction on mount (source: pkg:src/components/MSwipeToDismiss.vue:68; pkg:src/components/MSwipeToDismiss.vue:132; pkg:src/components/MSwipeToDismiss.vue:214).

## SSR / Nuxt

- `ssr: caveats`: element width and RTL `direction` are measured on mount; if `modelValue` starts as `'start-to-end'` or `'end-to-start'`, the foreground stays at `translateX(0)` in SSR HTML until client mount (source: pkg:src/components/MSwipeToDismiss.vue:213-222). With the default `'settled'` state, SSR renders cleanly.
- Auto-imported in Nuxt as `<MSwipeToDismiss>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeToDismiss, MListItem, MIcon } from '@m3ui-vue/m3ui-vue'

const visible = ref(true)
</script>

<template>
  <MSwipeToDismiss v-if="visible" @dismiss="visible = false">
    <template #background>
      <div class="flex flex-1 items-center justify-end bg-error-container px-4 text-on-error-container">
        <MIcon name="delete" />
      </div>
    </template>
    <MListItem class="bg-surface" title="Swipe me left or right" />
  </MSwipeToDismiss>
</template>
```

### Typical: two-sided actions with progress feedback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeToDismiss, MListItem, MIcon } from '@m3ui-vue/m3ui-vue'

type DismissState = NonNullable<InstanceType<typeof MSwipeToDismiss>['$props']['modelValue']>

const state = ref<DismissState>('settled')

function onDismiss(dir: 'start-to-end' | 'end-to-start') {
  console.log('Swiped:', dir)
}
</script>

<template>
  <MSwipeToDismiss v-model="state" @dismiss="onDismiss">
    <template #background="{ direction, target }">
      <div
        class="flex flex-1 items-center px-4 transition-colors"
        :class="
          direction === 'start-to-end'
            ? target === 'start-to-end'
              ? 'justify-start bg-primary-container text-on-primary-container'
              : 'justify-start bg-surface-container-high text-on-surface-variant'
            : target === 'end-to-start'
              ? 'justify-end bg-error-container text-on-error-container'
              : 'justify-end bg-surface-container-high text-on-surface-variant'
        "
      >
        <MIcon :name="direction === 'start-to-end' ? 'archive' : 'delete'" />
      </div>
    </template>
    <MListItem
      class="bg-surface"
      title="Order #4821"
      subtitle="Swipe right to archive, left to delete"
    />
  </MSwipeToDismiss>
</template>
```

### Advanced: handheld task list with confirm-and-reset via ref

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeToDismiss, MListItem, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

interface PickTask {
  id: string
  sku: string
  location: string
}

const tasks = ref<PickTask[]>([
  { id: '1', sku: 'KUBEK-BIA-01', location: 'A-01-03' },
  { id: '2', sku: 'TALERZ-CZ-02', location: 'B-04-01' },
])
const lastRemoved = ref<PickTask | null>(null)

function handleSwipe(task: PickTask, dir: 'start-to-end' | 'end-to-start') {
  if (dir === 'start-to-end') {
    lastRemoved.value = task
    tasks.value = tasks.value.filter((t) => t.id !== task.id)
  }
}

function undoRemove() {
  if (!lastRemoved.value) return
  tasks.value.unshift(lastRemoved.value)
  lastRemoved.value = null
}
</script>

<template>
  <div class="space-y-2">
    <div v-if="lastRemoved" class="flex items-center justify-between rounded-lg bg-surface-container p-3">
      <span class="text-body-medium">Pominięto {{ lastRemoved.sku }}</span>
      <MButton variant="text" size="sm" @click="undoRemove">Cofnij</MButton>
    </div>

    <MSwipeToDismiss
      v-for="task in tasks"
      :key="task.id"
      :end-to-start="false"
      @dismiss="(dir) => handleSwipe(task, dir)"
    >
      <template #background="{ target }">
        <div
          class="flex flex-1 items-center gap-2 px-4"
          :class="target === 'start-to-end' ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high'"
        >
          <MIcon name="skip_next" />
          <span class="text-label-large">Pomiń</span>
        </div>
      </template>
      <MListItem
        class="bg-surface"
        :title="task.sku"
        :subtitle="`Lokalizacja: ${task.location}`"
      />
    </MSwipeToDismiss>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const status = ref<'settled' | 'start-to-end' | 'end-to-start'>('settled')
</script>

<template>
  <MSwipeToDismiss v-model="status">
    <template #background>
      <div class="flex flex-1 items-center justify-end bg-error-container px-4 text-on-error-container">
        <MIcon name="delete" />
      </div>
    </template>
    <MListItem class="bg-surface" title="Powiadomienie magazynowe" />
  </MSwipeToDismiss>
</template>
```

## Pitfalls

- Foreground content must have an opaque background (like `bg-surface` on `MListItem` or `MCard`); otherwise the `#background` slot bleeds through at rest (inferred from source: pkg:src/components/MSwipeToDismiss.vue:240-245).
- Once dismissed (`'start-to-end'` or `'end-to-start'`), pointer gestures are intentionally disabled until `modelValue` returns to `'settled'` or `reset()` is called—users cannot swipe an already-dismissed row back by hand (source: pkg:src/components/MSwipeToDismiss.vue:5; pkg:src/components/MSwipeToDismiss.vue:119-120).
- "Controlled" means an `onUpdate:modelValue` listener is present on the component (`v-model` or `@update:model-value`). With only `:model-value="x"` it behaves uncontrolled: it keeps its own settled state and does not snap back when your handler refuses the change (source: pkg:src/components/MSwipeToDismiss.vue:44-45; pkg:src/components/MSwipeToDismiss.vue:99).
- The swipe starts from a `pointerdown` anywhere in the row, including on buttons and inputs inside `#default`, and works with a mouse too; after a completed drag one click is swallowed through a flag that is cleared only by the next `click`. When the browser sends no click after a touch drag (it usually does not), that flag stays set and the next real tap on the row after `reset()` is swallowed once; keep controls outside the row's drag area or accept the first tap being lost (inferred from source: pkg:src/components/MSwipeToDismiss.vue:116-129; pkg:src/components/MSwipeToDismiss.vue:155-162; pkg:src/components/MSwipeToDismiss.vue:204-210).
- The root is `overflow-hidden` with `touch-pan-y`; a focus ring or shadow on the row that extends past the root's box is clipped (source: pkg:src/components/MSwipeToDismiss.vue:239-245).
- Inside `MList` the wrapper's root `<div>` sits between the `<ul>` and each `MListItem` (`<li role="listitem">`): an HTML validator flags `ul > div > li`, but `MList` and `MListItem` set `role="list"` / `role="listitem"` explicitly, so screen readers still get a list (the `<div>` has no role). Do not use `segmented` there: its runs count only direct children with `role="listitem"`, so every wrapped row is cut off; use `dividers` or no separators (inferred from source: pkg:src/components/MListItem.vue:305-309; pkg:src/composables/_useSegmentRuns.ts:1-26).
- `MSwipeToDismiss` does **not** remove the item from your list or collapse its height automatically; remove the item or reset `v-model` in `@dismiss` (source: pkg:src/components/MSwipeToDismiss.vue:5-6).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MSwipeToDismiss.vue; site: https://m3ui.dev/components/utility/mswipetodismiss.
- Used by example apps: `flick`, `mail`, `recipes` (https://m3ui.dev/examples).
