---
name: MProgressBar
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Progress indicators"
  url: "https://m3.material.io/components/progress-indicators/overview"
  expressive: true
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MProgressBar }
related: [MCircleProgressBar, MLoadingIndicator, MSpinner, MPageProgress, MSkeleton]
keywords: [progress bar, linear progress, determinate, indeterminate, wavy, loading bar, upload progress, percent, pasek postępu, postęp, ładowanie, wskaźnik postępu, procent, nieokreślony, falisty]
sources:
  - "pkg:src/components/MProgressBar.vue"
  - "pkg:src/__tests__/MProgressBar.test.ts"
  - "pkg:src/styles/theme.css:338"
  - "pkg:package.json:83-84"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/feedback/MProgressBar.vue"
  - "https://m3.material.io/components/progress-indicators/overview"
verified: { by: "c13-feedback", at: "2026-11-27", method: "test-read" }
---

## Summary

A horizontal progress bar that fills the width of its parent: determinate (`value` 0 to 100), indeterminate (no `value`, or `indeterminate`), in a flat `linear` style or the M3 Expressive `wavy` style, with an optional text label above it (source: pkg:src/components/MProgressBar.vue:2-4; pkg:src/components/MProgressBar.vue:7-25).

## Usage

### When to use

- Progress whose end is known: a multi-item operation ("12 of 30 lines collected"), an upload, an import. Pass the percentage as `value` (source: pkg:src/components/MProgressBar.vue:9-10).
- Work of unknown length inside a card, list header or form: omit `value` (source: pkg:src/components/MProgressBar.vue:27).
- Wavy variant for an emphasised, long-running task where the screen would otherwise look idle (inferred from source: pkg:src/components/MProgressBar.vue:239-248).

### When not to use

- Route or page transitions: `MPageProgress` is pinned to the viewport edge and driven by `usePageProgress`.
- A compact or round indicator: `MCircleProgressBar` (with value), `MLoadingIndicator` or `MSpinner` (indeterminate only).
- Content loading where the layout is known: `MSkeleton` communicates structure better than a bar.
- Do not use `value` to encode a count out of a total without converting it: the prop is always a percentage, not a fraction (source: pkg:src/components/MProgressBar.vue:28).

## Anatomy and variants

- `variant="linear"` (default): rounded active bar plus a rounded track that starts a fixed 4px gap after the bar (M3 "track active space"); height equals `thickness` (default 4) (source: pkg:src/components/MProgressBar.vue:211-237; lib@9a05736:CHANGELOG.md:839).
- `variant="wavy"`: the active part is an animated sine wave (amplitude 2.5px, period 20px), the track follows after a 4px gap, and a small stop dot sits at the far right. The wave flattens into a straight line at or below 10% and at 100%, and re-appears with an eased 500 ms transition when the value crosses 10% (source: pkg:src/components/MProgressBar.vue:44-49; pkg:src/components/MProgressBar.vue:155-163; pkg:src/components/MProgressBar.vue:240-291).
- Indeterminate linear: a 40%-wide bar sliding left to right in 1.6 s; indeterminate wavy: a scrolling wave strip, 0.9 s per period (source: pkg:src/components/MProgressBar.vue:233-236; pkg:src/components/MProgressBar.vue:293-315; pkg:src/components/MProgressBar.vue:321-329). The theme file defines another animation under the same name (see Pitfalls).
- `label` renders `label-small` text above the bar; it is plain text, not linked to the bar by ARIA (source: pkg:src/components/MProgressBar.vue:208).
- M3 mapping: linear progress indicator with the modern gapped track; wavy is the Expressive form (source: https://m3.material.io/components/progress-indicators/overview).

## Behavior

- Controlled only by props; there are no events, no model binding and no exposed members (source: pkg:dist/api.json).
- `value` is clamped to 0–100; `undefined` means indeterminate even without `indeterminate` (source: pkg:src/components/MProgressBar.vue:27-28).
- Linear: the bar width and track position animate through a 300 ms CSS transition on every `value` change (source: pkg:src/components/MProgressBar.vue:224-231).
- Wavy determinate: a `requestAnimationFrame` loop smooths the displayed value exponentially (time constant 130 ms, about 300 ms to settle) and scrolls the wave leftwards; the loop starts on mount, restarts on `variant` or indeterminate changes and stops on unmount (source: pkg:src/components/MProgressBar.vue:105-152; pkg:src/components/MProgressBar.vue:185-203).
- Switching to `indeterminate` stops the loop; the CSS strip takes over (source: pkg:src/components/MProgressBar.vue:200-203).
- Not interactive: no focus, no keyboard handling.

## Styling

- `color`: `primary` (default), `secondary`, `tertiary`, `error`, any `*-container` role name, or any CSS colour (a hex value or `rgb(...)`) (source: pkg:src/components/MProgressBar.vue:13-14; pkg:src/components/MProgressBar.vue:30-31).
- `trackColor`: a role or CSS colour. Defaults: the role's `-container` colour, or the bar colour mixed to 24% for a CSS colour (source: pkg:src/components/MProgressBar.vue:15-16; pkg:src/components/MProgressBar.vue:33-41; pkg:src/__tests__/MProgressBar.test.ts:12-25).
- Both colours are published as CSS custom properties `--m3-progress-bar` and `--m3-progress-track` on the root element; the parts read them, so a parent can restyle without props (source: pkg:src/components/MProgressBar.vue:40; pkg:src/components/MProgressBar.vue:207; pkg:src/__tests__/MProgressBar.test.ts:27-31).
- `thickness` is a stroke height in px (default 4 for both variants). A wavy bar is taller than `thickness` by twice the wave amplitude (`2 * 2.5px`, so its height is `5px + thickness`) (source: pkg:src/components/MProgressBar.vue:52-54).
- The bar is `w-full`; set the width on a wrapper, not on the bar (source: pkg:src/components/MProgressBar.vue:213; pkg:src/components/MProgressBar.vue:242).
- Prefer role colours: they follow dark mode and the palette. Use a CSS colour only over images or coloured surfaces (source: pkg:src/components/MProgressBar.vue:13).

## Accessibility

- Both variants set `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow` (omitted when indeterminate) (source: pkg:src/components/MProgressBar.vue:216-219; pkg:src/components/MProgressBar.vue:244-247).
- There is no `aria-label` or `aria-labelledby`, and `label` is not connected to the bar, so a screen reader announces an unnamed progress bar. Pass `aria-label` as a fallthrough attribute: attribute inheritance is not disabled, so it lands on the root `div`, not on the element carrying the role. Treat the accessible name as a known gap and keep the surrounding text meaningful (searched the file for `aria-label` and `aria-labelledby`: none) (inferred from source: pkg:src/components/MProgressBar.vue:206-219).
- Reduced motion: a `prefers-reduced-motion: reduce` rule stops the CSS indeterminate animations; the `requestAnimationFrame` wave animation of the determinate wavy variant does not check the preference (source: pkg:src/components/MProgressBar.vue:331-337); the file has no `matchMedia` call.
- Do not convey state by colour alone; pair `error` colour with text (https://m3.material.io/components/progress-indicators/overview).

## SSR / Nuxt

- Auto-imported as `<MProgressBar>` (source: pkg:dist/api.json).
- Linear: pure template, same markup on server and client (inferred from source: pkg:src/components/MProgressBar.vue:211-237).
- Wavy determinate: the animation starts in `onMounted`; the server HTML has an empty wave path and a clip-path of `inset(0 100% 0 0)`, so the active wave appears only after hydration (source: pkg:src/components/MProgressBar.vue:102; pkg:src/components/MProgressBar.vue:191-193; pkg:src/components/MProgressBar.vue:252-256). Hence `ssr: caveats`.
- No peer dependencies.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MProgressBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MProgressBar :value="40" />
</template>
```

### Typical: label, colour and count conversion

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MProgressBar } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ done: number; total: number }>()

// value is a percentage 0-100, not a fraction
const percent = computed(() => (props.total > 0 ? (props.done / props.total) * 100 : 0))
</script>

<template>
  <!-- the name goes on a wrapper: an aria-label on MProgressBar lands on its root div, which has no role -->
  <div class="w-full max-w-sm" role="group" aria-label="Postęp zbierania">
    <MProgressBar
      :value="percent"
      color="secondary"
      :label="`${done} z ${total} pozycji`"
    />
  </div>
</template>
```

### Advanced: wavy bar for a long task, switching to indeterminate

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

const percent = ref<number | undefined>(undefined) // undefined = unknown length
const running = ref(false)

async function run(upload: (onProgress: (p: number) => void) => Promise<void>) {
  running.value = true
  percent.value = undefined
  try {
    await upload((p) => { percent.value = p })
  } finally {
    running.value = false
    percent.value = undefined
  }
}

const bar = computed(() => ({
  variant: 'wavy' as const,
  value: percent.value,
  color: 'primary' as const,
}))
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <MProgressBar v-if="running" v-bind="bar" label="Wysyłanie pliku" />
    <MButton variant="filled" :disabled="running" @click="run(async () => {})">Wyślij</MButton>
  </div>
</template>
```

### Over a photo: CSS colour and translucent track

```vue
<script setup lang="ts">
import { MProgressBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MProgressBar :value="65" color="#fff" track-color="rgb(255 255 255 / 0.35)" />
</template>
```

### Scenario: progress of a picking list on the phone

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ collected: number; total: number }>()
const percent = computed(() => (props.total ? (props.collected / props.total) * 100 : 0))
</script>

<template>
  <div role="group" aria-label="Postęp zbierania">
    <MProgressBar :value="percent" :label="`Zebrano ${collected} z ${total}`" />
  </div>
</template>
```

## Pitfalls

- `value` is 0–100; passing `0.4` shows 0.4%. Convert fractions yourself (source: pkg:src/components/MProgressBar.vue:9-10; pkg:src/components/MProgressBar.vue:28).
- Omitting `value` silently makes the bar indeterminate, including while a computed value is briefly `undefined` (source: pkg:src/components/MProgressBar.vue:27).
- The wavy wave hides at 100% and at or below 10%, so a nearly complete wavy bar looks flat; this is the animation, not a bug (source: pkg:src/components/MProgressBar.vue:155-163).
- Height is not exactly `thickness` for `wavy`; reserve `thickness + 5` px or the layout will jump when you swap variants (source: pkg:src/components/MProgressBar.vue:53-54).
- The indeterminate wavy strip is built with a fixed thickness of 3 in its static path while the stroke width follows `thickness` (inferred from source: pkg:src/components/MProgressBar.vue:58-67; pkg:src/components/MProgressBar.vue:306-311).
- The wavy wave is 1600px wide, enough for typical containers; wider containers would show the end of the wave (inferred from source: pkg:src/components/MProgressBar.vue:44-56).
- Two different `@keyframes m3-progress-indeterminate` exist: the component's own (`left: -40%` to `100%`, in `dist/styles.css`) and one in `src/styles/theme.css` (`left: -50%` to `110%` with a pause, exported as `@m3ui-vue/m3ui-vue/theme`). When an app loads both, the one declared later wins, so the indeterminate linear motion can differ from this card (source: pkg:src/components/MProgressBar.vue:326-329; pkg:src/styles/theme.css:338-342; pkg:package.json:83-84).
- `MProgressBar` tests cover colour handling only; the wave animation and thresholds are not under test (source: pkg:src/__tests__/MProgressBar.test.ts:11-41).
- History: before 0.8.0 the linear variant had no gap between bar and track and wavy defaulted to thickness 3; code copied from older docs may assume that (source: lib@9a05736:CHANGELOG.md:839).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/feedback/MProgressBar.vue; site: https://m3ui.dev/components/feedback/mprogressbar.
- Example apps that use it: `dashboard`, `desktop`, `feed`, `files`, `maxflow`, `recipes`, `roadmap` (https://m3ui.dev/examples).
