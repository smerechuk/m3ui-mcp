---
name: MTransition
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Transition patterns"
  url: "https://m3.material.io/styles/motion/transitions/transition-patterns"
  expressive: false
since: "0.9.2"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTransition }
related: [MContainerTransform, MTabs, MNavigationBar, MStepper]
keywords: [transition, shared axis, fade through, navigation transition, view switch]
sources:
  - "docs@e5c48b9:src/examples/clock/ClockExample.vue:154-156"
  - "pkg:src/components/MTransition.vue:1-150"
  - "pkg:src/composables/_springAnimation.ts:28-85"
  - "pkg:src/__tests__/MTransition.test.ts:15-58"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1340"
  - "lib@cdd6293:CHANGELOG.md:1403"
  - "docs@e5c48b9:src/pages/components/utility/MTransition.vue"
  - "https://m3.material.io/styles/motion/transitions/transition-patterns"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTransition` implements Material 3's `shared-axis` (horizontal slide + fade for forward/back flows) and `fade-through` (fade-out then scale-in fade-in for unrelated destinations) view transitions, wrapping Vue's `<Transition :css="false">` and playing sampled spring physics as compositor-driven Web Animations while both views overlap in a clipped single-cell CSS grid (source: pkg:src/components/MTransition.vue:3-11; pkg:src/components/MTransition.vue:46-150).

## Usage

### When to use

- Stepper screens, wizards, or drill-down subviews with directional forward/back hierarchy (`type="shared-axis"`, toggling `reverse` when going back) (source: pkg:src/components/MTransition.vue:3-20; https://m3.material.io/styles/motion/transitions/transition-patterns).
- Top-level tab or bottom-navigation destination switches without spatial continuity (`type="fade-through"`) (source: pkg:src/components/MTransition.vue:5-6; https://m3.material.io/styles/motion/transitions/transition-patterns).
- `<RouterView v-slot="{ Component, route }">` transitions when paired with `:key="route.path"` (source: pkg:src/components/MTransition.vue:6-7).

### When not to use

- Expanding a card, list item, or FAB into a full detail panel: use `MContainerTransform`.
- List item insert/remove animations inside a list: use Vue `<TransitionGroup>` or built-in list animations (`MDragDropList`, `MTransferList`).

## Anatomy and variants

- Wrapper: `<div class="m3-transition isolate grid overflow-hidden">` containing Vue's `<Transition :css="false" :appear="appear">` around the default slot (source: pkg:src/components/MTransition.vue:130-141).
- Grid overlap rule (`.m3-transition > *`): forces both entering and leaving children into `grid-area: 1 / 1` with `min-width: 0` so both views overlap without layout jumping during simultaneous enter/leave (source: pkg:src/components/MTransition.vue:144-149; pkg:src/__tests__/MTransition.test.ts:16-26).
- `type`: `"shared-axis"` (default, horizontal 20% slide with `90` ms opacity fade delayed by `50` ms) or `"fade-through"` (leaving view fades out in `90` ms while scaling to `1.05`; entering view scales from `0.8` to `1` and fades in over `210` ms after a `90` ms delay) (source: pkg:src/components/MTransition.vue:26-33; pkg:src/components/MTransition.vue:91-121).
- `reverse` (default `false`): in `shared-axis` mode, entering view slides from `-20%` instead of `+20%` and receives `z-index: -1` so it enters underneath the leaving view; leaving view slides out to `+20%` (source: pkg:src/components/MTransition.vue:98-121).
- `appear` (default `false`): forwards to Vue's `<Transition :appear>` to animate the initially mounted child as well (source: pkg:src/components/MTransition.vue:21; pkg:src/components/MTransition.vue:133).

## Behavior

- Spring sampling: motion transforms (`translateX()` or `scale()`) sample a non-bouncing spring (`dampingRatio: 1`, `stiffness: 400`) into 60Hz keyframes via `sampleSpring()` and play them with `Element.animate()` via `playSamples()`, ensuring smooth compositor playback even while a new route/view mounts (source: pkg:src/components/MTransition.vue:25; pkg:src/components/MTransition.vue:46-76; pkg:src/composables/_springAnimation.ts:28-82).
- Simultaneous overlap: unlike Vue's `out-in` transition mode, `<Transition>` runs enter and leave concurrently in the same CSS grid cell; inline `transform`, `opacity`, and `zIndex` are cleared once both Web Animations finish or are cancelled (source: pkg:src/components/MTransition.vue:85-93; pkg:src/components/MTransition.vue:131-140).
- RTL: the shared-axis slide direction is mirrored for a right-to-left page (the entering view comes from the left), decided per element with `isRtl(el)` when the transition starts (source: pkg:src/components/MTransition.vue:78-82).
- The root has no height: the grid cell takes the taller of the two views, and while they overlap `overflow-hidden` clips anything that sticks out of that box (a shadow, a focus ring or a popup of a view at its edge); give the views inner padding for that (source: pkg:src/components/MTransition.vue:130; pkg:src/components/MTransition.vue:144-149).
- Rapid switching: enter and leave cancellation hooks invoke the stored finish callback to cancel active Web Animations cleanly and avoid stuck elements (source: pkg:src/components/MTransition.vue:44; pkg:src/components/MTransition.vue:66-74; pkg:src/components/MTransition.vue:123-125).

## Styling

- Root element applies `isolate grid overflow-hidden` so sliding views are clipped at the container boundary (`SizeTransform(clip = true)`) (source: pkg:src/components/MTransition.vue:129-130).
- Give the root element explicit sizing or flex classes when used inside flex/page layouts; children are direct grid items in `1 / 1`, so give each keyed view an opaque background if transparent overlap would show the outgoing view underneath during `shared-axis` (inferred from source: pkg:src/components/MTransition.vue:146-149).

## Accessibility

- Purely visual transition wrapper: does not move focus or announce view changes; manage focus and live regions in the swapped views or route handler (inferred from source: pkg:src/components/MTransition.vue:128-142).
- Note: `MTransition` does **not** check `prefersReducedMotion()` before calling `playSamples()`/`el.animate()`, so animations still run unless suppressed externally (inferred from source: pkg:src/components/MTransition.vue:48-76).

## SSR / Nuxt

- Safe under SSR: `<Transition :css="false">` enter and leave hooks only run in the browser; server rendering outputs the single active child inside `.m3-transition` (source: pkg:src/components/MTransition.vue:130-141).
- Auto-imported in Nuxt as `<MTransition>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransition, MButton } from '@m3ui-vue/m3ui-vue'

const tab = ref<'a' | 'b'>('a')
</script>

<template>
  <MButton @click="tab = tab === 'a' ? 'b' : 'a'">Switch view</MButton>
  <MTransition type="fade-through" class="mt-4">
    <div :key="tab" class="rounded-lg bg-surface-container p-4">View {{ tab }}</div>
  </MTransition>
</template>
```

### Typical: directional wizard steps with reverse

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransition, MButton } from '@m3ui-vue/m3ui-vue'

const step = ref(1)
const reverse = ref(false)

function go(delta: number) {
  reverse.value = delta < 0
  step.value = Math.min(3, Math.max(1, step.value + delta))
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex gap-2">
      <MButton variant="outlined" :disabled="step === 1" @click="go(-1)">Back</MButton>
      <MButton :disabled="step === 3" @click="go(1)">Next</MButton>
    </div>
    <MTransition type="shared-axis" :reverse="reverse">
      <div :key="step" class="rounded-lg bg-surface-container p-6">
        <h3 class="text-title-medium">Step {{ step }}</h3>
      </div>
    </MTransition>
  </div>
</template>
```

### Advanced: tab views with fade-through

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransition, MTabs } from '@m3ui-vue/m3ui-vue'

const section = ref('pick')
const tabs = [
  { value: 'pick', label: 'Picking' },
  { value: 'pack', label: 'Packing' },
  { value: 'ship', label: 'Shipping' },
]
</script>

<template>
  <div class="space-y-3">
    <MTabs v-model="section" :tabs="tabs" />
    <MTransition type="fade-through">
      <section v-if="section === 'pick'" key="pick" class="rounded-lg bg-surface-container-low p-4">
        List of items to pick from the racks.
      </section>
      <section v-else-if="section === 'pack'" key="pack" class="rounded-lg bg-surface-container-low p-4">
        Weighing and label printing station.
      </section>
      <section v-else key="ship" class="rounded-lg bg-surface-container-low p-4">
        Courier pickup schedule.
      </section>
    </MTransition>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const mode = ref<'list' | 'detail'>('list')
</script>

<template>
  <MTransition type="shared-axis" :reverse="mode === 'list'">
    <div :key="mode" class="rounded-lg bg-surface-container p-4">
      <MButton variant="tonal" @click="mode = mode === 'list' ? 'detail' : 'list'">
        {{ mode === 'list' ? 'Show details' : 'Back to the list' }}
      </MButton>
    </div>
  </MTransition>
</template>
```

## Pitfalls

- Every child passed into `<MTransition>` must have a distinct `key` (or distinct `v-if` / `v-else` tags); Vue's `<Transition>` only supports a single active child at a time and reuses unkeyed elements of the same tag without firing enter or leave hooks (source: pkg:src/components/MTransition.vue:6-10; pkg:src/components/MTransition.vue:131-140).
- Because both views render simultaneously inside `grid-area: 1 / 1`, give each view an opaque background (`bg-surface`, `bg-surface-container`) so text from the entering and leaving views does not bleed through each other during `shared-axis` overlap (inferred from source: pkg:src/components/MTransition.vue:146-149).
- `MTransition` does not check `prefers-reduced-motion` internally; if reduced motion is required on transitions, guard `type` or skip wrapping when `matchMedia('(prefers-reduced-motion: reduce)').matches` is true (inferred from source: pkg:src/components/MTransition.vue:48-76).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MTransition.vue; site: https://m3ui.dev/components/utility/mtransition.
- The `clock` example switches its pages with `<MTransition type="fade-through">` around a keyed `<component :is>` (source: docs@e5c48b9:src/examples/clock/ClockExample.vue:154-156).
