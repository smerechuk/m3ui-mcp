---
name: MCircleProgressBar
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Progress indicators"
  url: "https://m3.material.io/components/progress-indicators/overview"
  expressive: true
since: "0.4.7"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCircleProgressBar }
related: [MProgressBar, MLoadingIndicator, MSpinner, MStatCard, MPageProgress]
keywords: [circular progress, ring, progress ring, donut, percent, determinate, indeterminate, wavy, gauge]
sources:
  - "pkg:src/components/MCircleProgressBar.vue"
  - "pkg:src/__tests__/MProgressBar.test.ts"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/feedback/MCircleProgressBar.vue"
  - "https://m3.material.io/components/progress-indicators/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A ring-shaped progress indicator: a smooth `circle` arc or the Expressive `wavy` ring that bumps like a wave and relaxes to a circle near 0% and 100%; determinate with a percentage label, indeterminate as a spinning arc, with optional centred content and a text label (source: pkg:src/components/MCircleProgressBar.vue:2-7; pkg:src/components/MCircleProgressBar.vue:15-58).

## Usage

### When to use

- Progress with a known percentage where a bar does not fit: a stat card, an avatar frame, a small tile, a timer (source: pkg:src/components/MCircleProgressBar.vue:17-18; pkg:src/components/MCircleProgressBar.vue:6).
- Put an icon, avatar or short text in the middle through the default slot (source: pkg:src/components/MCircleProgressBar.vue:6; pkg:src/components/MCircleProgressBar.vue:342-347).

### When not to use

- Pure "please wait" without a value: `MLoadingIndicator` (the Expressive shape-morphing indicator) or `MSpinner` are lighter. `indeterminate` here works but renders the same arc for both variants (source: pkg:src/components/MCircleProgressBar.vue:19-20).
- A wide, in-flow progress (steps, uploads in lists): `MProgressBar`.
- A page transition: `MPageProgress`.

## Anatomy and variants

- `variant="wavy"` (default): a wavy ring of 12 bumps over a track; the wave amplitude is 5.5% of the radius, scrolls along the ring, has no amplitude (a plain circular arc) at or below 10%, and at 100% closes the gap and collapses to a plain circle (source: pkg:src/components/MCircleProgressBar.vue:74; pkg:src/components/MCircleProgressBar.vue:97-106; pkg:src/components/MCircleProgressBar.vue:295-313).
- `variant="circle"`: a track circle plus a round-capped arc whose `stroke-dasharray` follows `value` with a 300 ms ease transition, starting at 12 o'clock (source: pkg:src/components/MCircleProgressBar.vue:313-326).
- Indeterminate (both variants identical): a round-capped arc rotating at 1.4 s per turn while its length breathes between 5 and 176 units over 3 s (source: pkg:src/components/MCircleProgressBar.vue:308-313; pkg:src/components/MCircleProgressBar.vue:350).
- Default size is 40px for `circle`, 48px for `wavy` (the wave needs room); `thickness` defaults to 4px (source: pkg:src/components/MCircleProgressBar.vue:60-61; pkg:src/components/MCircleProgressBar.vue:51-57; lib@cdd6293:CHANGELOG.md:1695).
- A percentage label (`NN%`) is drawn in the ring when the indicator is determinate and there is no default slot; font size 11px under 60px diameter, 14px otherwise (source: pkg:src/components/MCircleProgressBar.vue:327-340).
- `label` is a `label-small` caption above the ring (not below, despite the prop's doc comment) (source: pkg:src/components/MCircleProgressBar.vue:296).
- M3 mapping: circular progress indicator; wavy is the Expressive form (source: https://m3.material.io/components/progress-indicators/overview).

## Behavior

- Props only: no events, no model binding, no exposed members (source: pkg:dist/api.json).
- `value` is clamped to 0–100 and treated as 0 when missing; `indeterminate` is a separate flag, so omitting `value` without `indeterminate` shows a 0% ring (unlike `MProgressBar`) (source: pkg:src/components/MCircleProgressBar.vue:60; pkg:src/components/MCircleProgressBar.vue:299-306).
- Wavy: a `requestAnimationFrame` loop smooths the arc (time constant 130 ms), fades the wave in when the value crosses 10% (500 ms), and on reaching 100% closes the gap (300 ms) and then collapses the wave into a circle (800 ms); leaving 100% restores both in 400 ms (source: pkg:src/components/MCircleProgressBar.vue:74-106; pkg:src/components/MCircleProgressBar.vue:220-244).
- The loop starts on mount only for wavy and determinate, restarts when `variant` or `indeterminate` change and is cancelled on unmount; the arc mask and track are updated through template refs (`setAttribute`), while the wave path is a reactive `ref` re-assigned on every frame (source: pkg:src/components/MCircleProgressBar.vue:106-138; pkg:src/components/MCircleProgressBar.vue:220-243; pkg:src/components/MCircleProgressBar.vue:256-291).
- Not interactive.
- Indeterminate to determinate (wavy only): when `indeterminate` turns off, the component reads the spinning arc's computed transform and dash values (`getComputedStyle`), then rotates the ring into alignment with the start of the track while the sweep eases into the value, over 300 to 600 ms. This runs in a watcher on the client; `variant="circle"` has no handoff: its indeterminate elements are replaced by the determinate ones (source: pkg:src/components/MCircleProgressBar.vue:106-138; pkg:src/components/MCircleProgressBar.vue:270-291).

## Styling

- `color`: `primary` (default), `secondary`, `tertiary`, `error`, a `*-container` role, or any CSS colour (source: pkg:src/components/MCircleProgressBar.vue:21-22; pkg:src/components/MCircleProgressBar.vue:63-64).
- Status colours: only `primary`, `secondary`, `tertiary`, `error` and names ending in `-container` are turned into `var(--color-<name>)`. Every other string goes to `stroke` untouched, so `color="success"` or `color="warning"` is an invalid colour and the ring is not drawn (the track then also falls back to an invalid `color-mix`). Use `color="var(--color-success)"`, or `color="var(--color-warning)"` once you define that role yourself (see the `color` foundation card); a CSS colour or `var()` gets an automatic track of that colour at 24 % (source: pkg:src/components/MCircleProgressBar.vue:63-73).
- `trackColor`: role or CSS colour; default is the role's `-container` colour, or the ring colour at 24% for a CSS colour (source: pkg:src/components/MCircleProgressBar.vue:23-28; pkg:src/components/MCircleProgressBar.vue:65-73; pkg:src/__tests__/MProgressBar.test.ts:41-46).
- Colours are applied as inline `stroke` styles on the SVG shapes. Unlike `MProgressBar` there are no CSS custom properties to override (source: pkg:src/components/MCircleProgressBar.vue:299-325).
- `size` is the diameter in px; the SVG uses a 100x100 viewBox, so stroke `thickness` is in viewBox units, scaled with the size (inferred from source: pkg:src/components/MCircleProgressBar.vue:299-301).
- The percentage text uses `--font-sans` and weight 600 in the ring colour (source: pkg:src/components/MCircleProgressBar.vue:330-336; lib@cdd6293:CHANGELOG.md:1577).
- Custom slot content is centred in an `absolute inset-0` flex layer; size it to fit inside the ring (source: pkg:src/components/MCircleProgressBar.vue:342-347).

## Accessibility

- The `svg` carries `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow` (omitted when indeterminate) (source: pkg:src/components/MCircleProgressBar.vue:299-306).
- No accessible name: `label` is a sibling `span`, not a label of the SVG. Attributes you pass to the component land on the outer wrapper `div`, not on the SVG, so name the context in surrounding text or wrap the component in an element with `role="group"` and `aria-label` (inferred from source: pkg:src/components/MCircleProgressBar.vue:293-306).
- The percentage inside the SVG is the visible value; slot content replaces it, so keep the value readable elsewhere when you use the slot.
- No `prefers-reduced-motion` handling: the rotating arc and the wave animation always run (searched for `matchMedia` and `reduce`, none) (inferred from source: pkg:src/components/MCircleProgressBar.vue:247-291; pkg:src/components/MCircleProgressBar.vue:350).

## SSR / Nuxt

- Auto-imported as `<MCircleProgressBar>` (source: pkg:dist/api.json).
- The animation starts in `onMounted`. On the server the wavy ring is rendered with a zero-length mask, so the active arc is missing until hydration while the track and the `NN%` label are present; `circle` and indeterminate render a complete static arc (source: pkg:src/components/MCircleProgressBar.vue:256-262; pkg:src/components/MCircleProgressBar.vue:313; pkg:src/components/MCircleProgressBar.vue:313-326). Hence `ssr: caveats`.
- The SVG mask id comes from `useId()`, which is stable between server and client (source: pkg:src/components/MCircleProgressBar.vue:291; pkg:src/components/MCircleProgressBar.vue:313).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCircleProgressBar :value="72" />
</template>
```

### Typical: smooth circle with a caption

```vue
<script setup lang="ts">
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

defineProps<{ percent: number }>()
</script>

<template>
  <MCircleProgressBar
    :value="percent"
    variant="circle"
    color="tertiary"
    :size="64"
    label="Fill level"
  />
</template>
```

### Advanced: content inside the ring, wavy and finishing at 100%

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCircleProgressBar, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

const value = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

function start() {
  value.value = 0
  clearInterval(timer)
  timer = setInterval(() => {
    value.value = Math.min(100, value.value + 10)
    if (value.value === 100) clearInterval(timer)
  }, 400)
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <MCircleProgressBar :value="value" :size="96" :thickness="6">
      <!-- slot hides the percentage label -->
      <MIcon name="inventory_2" />
    </MCircleProgressBar>
    <MButton variant="tonal" @click="start">Start</MButton>
  </div>
</template>
```

### Indeterminate

```vue
<script setup lang="ts">
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCircleProgressBar indeterminate color="secondary" />
</template>
```

### Scenario: share of orders packed in the shift

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ packed: number; total: number }>()
const percent = computed(() => (props.total ? (props.packed / props.total) * 100 : 0))
</script>

<template>
  <div role="group" aria-label="Packed orders">
    <MCircleProgressBar :value="percent" variant="circle" label="Packed" />
  </div>
</template>
```

## Pitfalls

- `value` is a percentage 0–100, not a fraction (source: pkg:src/components/MCircleProgressBar.vue:17).
- Forgetting `indeterminate` when the value is unknown shows 0%, not a spinner (source: pkg:src/components/MCircleProgressBar.vue:60; pkg:src/components/MCircleProgressBar.vue:310).
- Providing the default slot removes the percentage text; show the value elsewhere if users need the number (source: pkg:src/components/MCircleProgressBar.vue:327-329).
- Below 10% the wavy ring is still a plain arc: the wave bumps only fade in once the value crosses 10% (source: pkg:src/components/MCircleProgressBar.vue:74; pkg:src/components/MCircleProgressBar.vue:97-100).
- `label` is above the ring, while the prop comment in the source says "below the circle" (source: pkg:src/components/MCircleProgressBar.vue:31-32; pkg:src/components/MCircleProgressBar.vue:296).
- `size` below ~40px makes the wavy ring cramped; the library chose 48 for wavy so the wave amplitude does not clip (source: pkg:src/components/MCircleProgressBar.vue:60-61).
- The only automated test covers colours (source: pkg:src/__tests__/MProgressBar.test.ts:40-46).
- Older docs (before 0.8.0) show a flat 80px size and 3px thickness; they no longer apply (source: lib@cdd6293:CHANGELOG.md:1695).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MCircleProgressBar.vue; site: https://m3ui.dev/components/feedback/mcircleprogressbar.
- Example apps that use it: `automations`, `feed`, `recipes` (https://m3ui.dev/examples).
