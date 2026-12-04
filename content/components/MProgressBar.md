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
  - "pkg:src/styles/theme.css:391"
  - "pkg:package.json:83-84"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/feedback/MProgressBar.vue"
  - "https://m3.material.io/components/progress-indicators/overview"
verified: { by: "audit-1.10.1", at: "2026-12-02", method: "source-read" }
---

## Summary

A horizontal progress bar that fills the width of its parent: determinate (`value` 0 to 100), indeterminate (no `value`, or `indeterminate`), in a flat `linear` style or the M3 Expressive `wavy` style, with an optional text label above it (source: pkg:src/components/MProgressBar.vue:2-5; pkg:src/components/MProgressBar.vue:8-26).

## Usage

### When to use

- Progress whose end is known: a multi-item operation ("12 of 30 lines collected"), an upload, an import. Pass the percentage as `value` (source: pkg:src/components/MProgressBar.vue:10-11).
- Work of unknown length inside a card, list header or form: omit `value` (source: pkg:src/components/MProgressBar.vue:28).
- Wavy variant for an emphasised, long-running task where the screen would otherwise look idle (inferred from source: pkg:src/components/MProgressBar.vue:395-405).

### When not to use

- Route or page transitions: `MPageProgress` is pinned to the viewport edge and driven by `usePageProgress`.
- A compact or round indicator: `MCircleProgressBar` (with value), `MLoadingIndicator` or `MSpinner` (indeterminate only).
- Content loading where the layout is known: `MSkeleton` communicates structure better than a bar.
- Do not use `value` to encode a count out of a total without converting it: the prop is always a percentage, not a fraction (source: pkg:src/components/MProgressBar.vue:29).

## Anatomy and variants

- `variant="linear"` (default): rounded active bar plus a rounded track that starts a fixed 4px gap after the bar (M3 "track active space"); height equals `thickness` (default 4) (source: pkg:src/components/MProgressBar.vue:367-393; lib@63e26b0:CHANGELOG.md:982).
- `variant="wavy"`: the active part is an animated sine wave (amplitude 2.5px, period 20px), the track follows after a 4px gap, and a small stop dot sits at the far right. The wave flattens into a straight line at or below 10% and at 100%, and re-appears with an eased 500 ms transition when the value crosses 10% (source: pkg:src/components/MProgressBar.vue:45-50; pkg:src/components/MProgressBar.vue:304-312; pkg:src/components/MProgressBar.vue:396-449).
- Indeterminate linear: a 40%-wide bar sliding along the track in 1.6 s (source: pkg:src/components/MProgressBar.vue:389-392; pkg:src/components/MProgressBar.vue:460-464). The theme file defines another animation under the same name (see Pitfalls).
- Indeterminate wavy (since 1.10.0): M3's two wavy lines running along the track over a 1750 ms cycle, their heads and tails on emphasized-accelerate keyframes, with the track filling the rest 4px away from the lines; the lines' wave moves one wavelength per second. It is drawn by a `requestAnimationFrame` loop into two SVG paths; before 1.10.0 it was a scrolling wave strip (source: pkg:src/components/MProgressBar.vue:59-77; pkg:src/components/MProgressBar.vue:209-255; pkg:src/components/MProgressBar.vue:451-455; lib@63e26b0:CHANGELOG.md:26).
- Mirroring: both variants carry `m3-rtl:-scale-x-100`, so on a `dir="rtl"` page the bar fills from the right (source: pkg:src/components/MProgressBar.vue:369; pkg:src/components/MProgressBar.vue:399; lib@63e26b0:CHANGELOG.md:59).
- `label` renders `label-small` text above the bar; it is plain text, not linked to the bar by ARIA (source: pkg:src/components/MProgressBar.vue:364).
- M3 mapping: linear progress indicator with the modern gapped track; wavy is the Expressive form (source: https://m3.material.io/components/progress-indicators/overview).

## Behavior

- Controlled only by props; there are no events, no model binding and no exposed members (source: pkg:dist/api.json).
- `value` is clamped to 0–100; `undefined` means indeterminate even without `indeterminate` (source: pkg:src/components/MProgressBar.vue:28-29).
- Linear: the bar width and track position animate through a 300 ms CSS transition on every `value` change (source: pkg:src/components/MProgressBar.vue:380-387).
- Wavy determinate: a `requestAnimationFrame` loop smooths the displayed value exponentially (time constant 130 ms, about 300 ms to settle) and scrolls the wave leftwards; the loop starts on mount (indeterminate or determinate), restarts on `variant` changes and stops on unmount (source: pkg:src/components/MProgressBar.vue:148-301; pkg:src/components/MProgressBar.vue:334-359).
- Wavy, indeterminate to a value (since 1.10.0): the lines on the track keep running and leave it at up to 2.5x speed (a line that has not entered yet is skipped), then the bar grows from the empty track into the value over 500 ms while the stop dot scales in. Going back to indeterminate restarts the cycle (source: pkg:src/components/MProgressBar.vue:59-77; pkg:src/components/MProgressBar.vue:163-193; pkg:src/components/MProgressBar.vue:237-255; pkg:src/components/MProgressBar.vue:270-280; pkg:src/components/MProgressBar.vue:355-359; lib@63e26b0:CHANGELOG.md:26).
- The linear variant has no loop: its indeterminate state is a CSS animation (source: pkg:src/components/MProgressBar.vue:389-392).
- Not interactive: no focus, no keyboard handling.

## Styling

- `color`: `primary` (default), `secondary`, `tertiary`, `error`, any `*-container` role name, or any CSS colour (a hex value or `rgb(...)`) (source: pkg:src/components/MProgressBar.vue:14-15; pkg:src/components/MProgressBar.vue:31-32).
- Status colours: `success` and `warning` are not accepted names. Only `primary`, `secondary`, `tertiary`, `error` and names ending in `-container` become `var(--color-<name>)`; any other string is written as a raw CSS colour, so `color="success"` is an invalid colour and the bar is not drawn. Pass `color="var(--color-success)"` (the library's `success` role) or `color="var(--color-warning)"` once you define that role yourself (see the `color` foundation card); with a `var()` or CSS colour the default track is the bar colour at 24 % via `color-mix` (source: pkg:src/components/MProgressBar.vue:31-42).
- `trackColor`: a role or CSS colour. Defaults: the role's `-container` colour, or the bar colour mixed to 24% for a CSS colour (source: pkg:src/components/MProgressBar.vue:16-17; pkg:src/components/MProgressBar.vue:34-42; pkg:src/__tests__/MProgressBar.test.ts:13-26).
- Both colours are published as CSS custom properties `--m3-progress-bar` and `--m3-progress-track` on the root element; the parts read them, so a parent can restyle without props (source: pkg:src/components/MProgressBar.vue:41; pkg:src/components/MProgressBar.vue:363; pkg:src/__tests__/MProgressBar.test.ts:28-32).
- `thickness` is a stroke height in px (default 4 for both variants). A wavy bar is taller than `thickness` by twice the wave amplitude (`2 * 2.5px`, so its height is `5px + thickness`) (source: pkg:src/components/MProgressBar.vue:53-55).
- The bar is `w-full`; set the width on a wrapper, not on the bar (source: pkg:src/components/MProgressBar.vue:369; pkg:src/components/MProgressBar.vue:398).
- Prefer role colours: they follow dark mode and the palette. Use a CSS colour only over images or coloured surfaces (source: pkg:src/components/MProgressBar.vue:14).

## Accessibility

- Both variants set `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow` (omitted when indeterminate) (source: pkg:src/components/MProgressBar.vue:372-375; pkg:src/components/MProgressBar.vue:401-404).
- There is no `aria-label` or `aria-labelledby`, and `label` is not connected to the bar, so a screen reader announces an unnamed progress bar. Pass `aria-label` as a fallthrough attribute: attribute inheritance is not disabled, so it lands on the root `div`, not on the element carrying the role. Treat the accessible name as a known gap and keep the surrounding text meaningful (searched the file for `aria-label` and `aria-labelledby`: none) (inferred from source: pkg:src/components/MProgressBar.vue:362-375).
- Reduced motion: a `prefers-reduced-motion: reduce` rule stops the CSS indeterminate animation of the linear variant; the `requestAnimationFrame` animations of the wavy variant (determinate and indeterminate) do not check the preference (source: pkg:src/components/MProgressBar.vue:466-470); the file has no `matchMedia` call.
- Do not convey state by colour alone; pair `error` colour with text (https://m3.material.io/components/progress-indicators/overview).

## SSR / Nuxt

- Auto-imported as `<MProgressBar>` (source: pkg:dist/api.json).
- Linear: pure template, same markup on server and client (inferred from source: pkg:src/components/MProgressBar.vue:367-393).
- Wavy: the animation (determinate or indeterminate) starts in `onMounted`; the server HTML has an empty wave path and a clip-path of `inset(0 100% 0 0)`, so the active wave appears only after hydration (source: pkg:src/components/MProgressBar.vue:145; pkg:src/components/MProgressBar.vue:340-344; pkg:src/components/MProgressBar.vue:409-413). Hence `ssr: caveats`.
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

- `value` is 0–100; passing `0.4` shows 0.4%. Convert fractions yourself (source: pkg:src/components/MProgressBar.vue:10-11; pkg:src/components/MProgressBar.vue:29).
- Omitting `value` silently makes the bar indeterminate, including while a computed value is briefly `undefined` (source: pkg:src/components/MProgressBar.vue:28).
- The wavy wave hides at 100% and at or below 10%, so a nearly complete wavy bar looks flat; this is the animation, not a bug (source: pkg:src/components/MProgressBar.vue:304-312).
- Height is not exactly `thickness` for `wavy`; reserve `thickness + 5` px or the layout will jump when you swap variants (source: pkg:src/components/MProgressBar.vue:54-55).
- The indeterminate wavy lines are drawn from the measured width of the root; `thickness` sets both the stroke and the gap to the track (`4px + thickness` clear space around the lines) (inferred from source: pkg:src/components/MProgressBar.vue:209-235).
- The determinate wavy wave is 1600px wide, enough for typical containers; wider containers would show the end of the wave. The indeterminate lines follow the real width (inferred from source: pkg:src/components/MProgressBar.vue:45-57; pkg:src/components/MProgressBar.vue:212).
- A wavy bar that switches from indeterminate to a `value` waits for the running lines to leave the track (up to about 1.2 s at normal speed) before it grows; a value set at the same time is not visible until then (inferred from source: pkg:src/components/MProgressBar.vue:69-75; pkg:src/components/MProgressBar.vue:176-183).
- Two different `@keyframes m3-progress-indeterminate` exist: the component's own (`left: -40%` to `100%`, in `dist/styles.css`) and one in `src/styles/theme.css` (`left: -50%` to `110%` with a pause, exported as `@m3ui-vue/m3ui-vue/theme`). When an app loads both, the one declared later wins, so the indeterminate linear motion can differ from this card (source: pkg:src/components/MProgressBar.vue:461-464; pkg:src/styles/theme.css:391-395; pkg:package.json:83-84).
- `MProgressBar` tests cover colour handling only; the wave animation and thresholds are not under test (source: pkg:src/__tests__/MProgressBar.test.ts:12-42).
- History: before 0.8.0 the linear variant had no gap between bar and track and wavy defaulted to thickness 3; code copied from older docs may assume that (source: lib@63e26b0:CHANGELOG.md:982).
- Before 1.10.2 the mirrored fill followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@63e26b0:CHANGELOG.md:11; pkg:src/components/MProgressBar.vue:369).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MProgressBar.vue; site: https://m3ui.dev/components/feedback/mprogressbar.
- Example apps that use it: `dashboard`, `desktop`, `feed`, `files`, `maxflow`, `recipes`, `roadmap` (https://m3ui.dev/examples).
