---
name: MSlider
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Sliders"
  url: "https://m3.material.io/components/sliders"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSlider }
related: [MSeekBar, MNumberField, MRating, MProgressBar]
keywords: [slider, range, range slider, centered, volume, brightness, value picker, drag, track, thumb]
sources:
  - "pkg:src/components/MSlider.vue:1-1027"
  - "pkg:src/__tests__/MSlider.test.ts:71-195"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1146"
  - "lib@cdd6293:CHANGELOG.md:1229-1230"
  - "lib@cdd6293:CHANGELOG.md:1713-1716"
  - "lib@cdd6293:CHANGELOG.md:1775-1778"
  - "docs@e5c48b9:src/pages/components/inputs/MSlider.vue"
  - "https://m3.material.io/components/sliders"
  - "pkg:src/styles/theme.css:6-11"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "test-read" }
---

## Summary

The M3 Expressive slider: a rounded track with a vertical bar thumb and a gap around it, in standard, centered or range
(two thumbs) form, horizontal or vertical, five sizes, built as a custom element (not a native range input).

## Usage

### When to use

- Choosing a value or a range on a bounded scale where approximate input is fine (volume, brightness, price range).
- Immediate preview of an adjustable setting, because `update:modelValue` fires continuously while dragging
  (source: pkg:src/components/MSlider.vue:480-497).

### When not to use

- Exact numbers or quantities (counts of items, weights): use `MNumberField`; dragging is imprecise on a phone.
- Playback position of media: use `MSeekBar`.
- Showing progress that the user cannot change: `MProgressBar`.
- Rating by stars: `MRating`.
- M3 guidance: https://m3.material.io/components/sliders

## Anatomy and variants

- **Variants** (`variant`): `standard` (fill from the start), `centered` (fill from the value 0, see Pitfalls), `range`
  (two thumbs, `v-model` is `[low, high]`) (source: pkg:src/components/MSlider.vue:23-78; pkg:src/components/MSlider.vue:168).
- **Sizes** (`size`, default `xs`): track thickness 16, 28, 54, 72, 96px and bar-thumb height 44, 40, 62, 78, 98px for
  `xs`, `sm`, `md`, `lg`, `xl` (source: pkg:src/components/MSlider.vue:267-289). M3 Expressive's published tokens differ for the
  middle sizes (see conflicts in the material-web notes).
- **Orientation**: `horizontal` (default) or `vertical`; vertical fills the parent height with a 160px minimum and the
  value grows upward (source: pkg:src/components/MSlider.vue:825-830).
- **Stops**: `stops` draws a dot per step and makes the thumb snap from step to step; otherwise the thumb follows the
  pointer smoothly and settles on its step on release (source: pkg:src/components/MSlider.vue:157; pkg:src/__tests__/MSlider.test.ts:89-110; lib@cdd6293:CHANGELOG.md:1146).
- **Icon and thumbIcon**: `icon` is a Material Symbol at the start of the track (it replaces the start dot and the thumb covers it when the value is near the start);
  in `standard` and `range` it switches to the inactive-track color as soon as the value is above `min`, so it stays legible on the fill (the prop's JSDoc says "hides", the code recolors it);
  `thumbIcon` replaces the bar thumb with an icon (source: pkg:src/components/MSlider.vue:294; pkg:src/components/MSlider.vue:922-935; pkg:src/components/MSlider.vue:295; lib@cdd6293:CHANGELOG.md:1775-1777).
- **Color**: `color` (`primary`, `secondary`, `tertiary`, `error`); `fillColor` and `thumbColor` accept any CSS color or a
  CSS variable and override `color` for the fill and the thumb separately (source: pkg:src/components/MSlider.vue:295-308).
- **Label row**: `label` on the left, `showValue` on the right (`lo – hi` for range) (source: pkg:src/components/MSlider.vue:744-747; pkg:src/components/MSlider.vue:765-770).
- **Tooltip**: `showTooltip` shows the value in an inverse-surface bubble above the thumb (to the left of it when vertical) only while dragging
  (source: pkg:src/components/MSlider.vue:736-742; pkg:src/components/MSlider.vue:749-759; pkg:src/components/MSlider.vue:1024).

## Behavior

- **v-model**: a number, or `[low, high]` for `variant="range"`. The component only emits; the parent must write the value
  back (source: pkg:src/components/MSlider.vue:80; pkg:src/components/MSlider.vue:124-130).
- **Step and clamp**: every emitted value is rounded to `step` from `min` and clamped to `[min, max]`
  (source: pkg:src/components/MSlider.vue:366-369).
- **Pointer**: pressing the track emits the pressed value at once and starts a drag; `pointermove`, `pointerup` and
  `pointercancel` are attached to `window` for the drag and removed on release and on unmount
  (source: pkg:src/components/MSlider.vue:399-478; pkg:src/components/MSlider.vue:499-506). The track has `touch-none`, so touch dragging does not scroll the page
  (source: pkg:src/components/MSlider.vue:825).
- **Range thumbs** never cross: the start thumb stays within `[min, end]`, the end within `[start, max]`; a press picks the
  thumb on its side, and two overlapping thumbs wait for the direction of the first move
  (source: pkg:src/components/MSlider.vue:388-398; pkg:src/__tests__/MSlider.test.ts:135-160; lib@cdd6293:CHANGELOG.md:1229).
- **Keyboard (standard, centered)**: the track is the focusable slider; Arrow Right and Up add one `step`, Arrow Left and
  Down subtract one, Home and End jump to `min` and `max`. There is no Page Up/Down. In a horizontal slider inside a
  right-to-left page (since 1.9.0) the Left and Right arrows swap direction and the track is drawn mirrored
  (source: pkg:src/components/MSlider.vue:550-575; pkg:src/components/MSlider.vue:473-474).
- **Keyboard (range)**: each thumb is a slider of its own with the same keys, limited by the other thumb
  (source: pkg:src/components/MSlider.vue:522-536; pkg:src/__tests__/MSlider.test.ts:161-178).
- **Focus look**: the bar thumb narrows to 2dp while dragging or focused; a keyboard ring takes the thumb's color
  (source: pkg:src/components/MSlider.vue:705-707; lib@cdd6293:CHANGELOG.md:1230). A press on a range thumb does not show the
  ring until a key is used (source: pkg:src/__tests__/MSlider.test.ts:179-195).
- **Disabled**: pointer and keys are ignored; the fill and thumb become on-surface at 38%, the inactive track at 12%
  (source: pkg:src/components/MSlider.vue:302-360; lib@cdd6293:CHANGELOG.md:1714).
- **Measuring**: the track length is read in a mounted hook and kept current by a `ResizeObserver`; it is used to hide a
  stop dot or an inactive piece that no longer fits near the ends (source: pkg:src/components/MSlider.vue:210-227; pkg:src/__tests__/MSlider.test.ts:30-70).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, exposed `validate()`/`resetValidation()` and a payload-less `blur` event emitted when focus leaves the root. A numeric `modelValue` is never "empty" (0 counts as a value), so `required` on a plain slider never fails; for a range `[min, max]` it is also non-empty. `name` is not rendered to the DOM; it registers the field in `MForm`. The error message shows under the track with `aria-invalid` and `aria-describedby` on the track (source: pkg:src/components/MSlider.vue:47-55; pkg:src/components/MSlider.vue:118-154; pkg:src/components/MSlider.vue:870-873).
- `modelValue` is always required and must be a number (or a `[low, high]` pair for `variant="range"`); for range the component sorts a reversed pair for display but only ever emits `[low, high]`. Values are snapped to `step` relative to `min` and clamped, with `toFixed(10)` to avoid float noise (source: pkg:src/components/MSlider.vue:199-205; pkg:src/components/MSlider.vue:461-464; pkg:src/components/MSlider.vue:482-489).

## Styling

- Track and thumb colors are M3 roles via CSS variables: active `var(--color-primary)` (or the chosen role), inactive
  always `secondary-container` regardless of `color` (source: pkg:src/components/MSlider.vue:295-360; lib@cdd6293:CHANGELOG.md:1713).
- To use a brand color not in the four roles, set `fillColor` and `thumbColor` (CSS color or `var(--...)`) instead of
  overriding classes; keep enough contrast against `secondary-container` (source: pkg:src/components/MSlider.vue:295-308).
- Dimensions come from a fixed per-size table; the component is `w-full` horizontally, so constrain its width with a
  wrapper and give a vertical slider a parent with a definite height (source: pkg:src/components/MSlider.vue:825-830).
- The track hit area is larger than the visible track (46 to 100px) so thumbs are easier to grab
  (source: pkg:src/components/MSlider.vue:268-289).
- Layout contract: the root is `div.flex.select-none` (`flex-col gap-1` horizontal; vertical `h-full flex-col items-center`), so `class`/`style` go to that root; the interactive area is `w-full` with a fixed `hitArea` height (46 to 100px depending on `size`) horizontally, or `height: 100%` with `min-height: 160px` and a `hitArea` width vertically. In a flex row give the slider `flex-1 min-w-0`; in an auto-height parent a vertical slider collapses to 160px (source: pkg:src/components/MSlider.vue:854-878).

## Accessibility

- Standard and centered: the track element has `role="slider"`, `tabindex="0"`, `aria-valuenow`, `aria-valuemin`,
  `aria-valuemax`, `aria-orientation` and `aria-disabled` when disabled (source: pkg:src/components/MSlider.vue:795-824; pkg:src/components/MSlider.vue:825).
- Range: the track is `role="group"` with the `label` as its `aria-label`; each thumb is its own `role="slider"` named by the
  locale keys `sliderRangeStart` and `sliderRangeEnd` (source: pkg:src/components/MSlider.vue:795-819; pkg:src/components/MSlider.vue:1006-1018).
- A standard or centered slider gets no `aria-label` from `label`; `label` is a visible text only and is not linked to the
  slider (inferred from source: pkg:src/components/MSlider.vue:795-819). There is no `aria-valuetext` either, so units are
  not announced. Attributes passed to the component land on the outer wrapper, not on the slider element.
- Touch: thumb bar is 4 to 6px wide but the hit area is the whole 46 to 100px band; use `size="md"` or larger on phones
  (source: pkg:src/components/MSlider.vue:267-289).
- Dragging on a screen reader is not required: keys move the value (see Behavior).

## SSR / Nuxt

- Renders on the server with the thumb at its value; the track length is unknown until mounted, so the near-end piece
  trimming only applies after hydration (source: pkg:src/components/MSlider.vue:205-227).
- Window listeners are added only inside a pointer handler, so there is no server-side `window` access
  (source: pkg:src/components/MSlider.vue:399-478).
- Nuxt: auto-registered as `<MSlider>`.
- On the server `trackLen` is 0 (it is measured in `onMounted` and kept by a `ResizeObserver`), so the track pieces and stop dots are drawn with the "no measurement" fallbacks (infinite room) and may change (a hidden end piece, hidden dots) right after hydration. This is a visual correction after mount, not a hydration error (source: pkg:src/components/MSlider.vue:283-295; pkg:src/components/MSlider.vue:233-267).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const volume = ref(40)
</script>

<template>
  <MSlider v-model="volume" label="Volume" show-value />
</template>
```

### Typical: stepped, with stops and an icon

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const quality = ref(3)
const brightness = ref(70)
</script>

<template>
  <div class="flex max-w-md flex-col gap-6">
    <MSlider
      v-model="quality"
      label="Quality"
      :min="1"
      :max="5"
      :step="1"
      stops
      show-value
      size="md"
    />
    <MSlider
      v-model="brightness"
      label="Screen brightness"
      icon="brightness_6"
      show-tooltip
      color="tertiary"
    />
  </div>
</template>
```

### Advanced: range and centered, with custom colors

`range` needs a tuple; `centered` anchors at 0, so give it a symmetric scale.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const price = ref<[number, number]>([200, 800])
const offset = ref(0)
const summary = computed(() => `$${price.value[0]} to $${price.value[1]}`)
</script>

<template>
  <div class="flex max-w-md flex-col gap-8">
    <div>
      <MSlider
        v-model="price"
        variant="range"
        label="Price range"
        :min="0"
        :max="1000"
        :step="50"
        size="sm"
        fill-color="var(--color-secondary)"
        thumb-color="var(--color-secondary)"
      />
      <p class="mt-1 text-body-small text-on-surface-variant">{{ summary }}</p>
    </div>
    <MSlider
      v-model="offset"
      variant="centered"
      label="Adjustment"
      :min="-50"
      :max="50"
      show-value
      show-tooltip
    />
  </div>
</template>
```

### Advanced: vertical slider with a thumb icon

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const level = ref(60)
</script>

<template>
  <div class="h-64">
    <MSlider v-model="level" orientation="vertical" size="md" thumb-icon="volume_up" />
  </div>
</template>
```

### Scenario: tolerance for the label printer, Nuxt

Sliders are rare in warehouse flows; a settings screen is a fair fit. Persist through the app's own state composable, not
inside the slider.

```vue
<!-- nuxt -->
<script setup lang="ts">
const darkness = defineModel<number>({ default: 10 })
</script>

<template>
  <MSlider
    v-model="darkness"
    label="Label print darkness"
    :min="1"
    :max="15"
    stops
    show-value
    size="md"
  />
</template>
```

## Pitfalls

- `variant="centered"` anchors the fill at the value 0, not at the middle of `min`..`max`. With `min=0` it behaves like
  `standard`; use a symmetric scale such as -50..50 (source: pkg:src/components/MSlider.vue:168).
- `variant="range"` needs a tuple `[low, high]`. A single number as `modelValue` makes the thumbs NaN
  (inferred from source: pkg:src/components/MSlider.vue:124-130). A reversed pair is sorted for display but the next emit is ordered
  (source: pkg:src/components/MSlider.vue:124-130; pkg:src/components/MSlider.vue:388-392).
- With `stops`, more than 28 interior steps draw no dots at all, and the end dots are not drawn either; widen `step` or drop `stops`
  (source: pkg:src/components/MSlider.vue:544-581; pkg:src/components/MSlider.vue:966-990).
- The `label` prop does not name a standard slider for assistive technology (see Accessibility). Add a visible heading
  and keep the wording self-explanatory.
- The value is emitted on every pointer move; debounce expensive saves (`useDebounce`, in Nuxt `useM3Debounce`) and apply the final value after the
  drag, as there is no separate "change end" event (source: pkg:dist/api.json).
- A disabled standard slider stays in the tab order (`tabindex` is still 0) and only reports `aria-disabled`
  (inferred from source: pkg:src/components/MSlider.vue:816; pkg:src/components/MSlider.vue:823).
- Vertical sliders collapse to the 160px minimum if the parent has no height.
- A slider inside a scrollable list can feel grabby on touch because the whole hit band disables native scrolling
  (source: pkg:src/components/MSlider.vue:825).
- Before 1.10.2 the mirrored track and value label followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@cdd6293:CHANGELOG.md:723; pkg:src/components/MSlider.vue:875). The keyboard and pointer math already read `dir`, so the thumb moved against the finger.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mslider
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MSlider.vue
- Used by example apps: photo (adjust, filters, layers panels), music and flick (volume), desktop, store, roadmap, maxflow.
