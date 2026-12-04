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
keywords: [slider, range, range slider, centered, volume, brightness, value picker, drag, track, thumb, suwak, zakres, głośność, jasność, przeciągnij, wartość, przedział]
sources:
  - "pkg:src/components/MSlider.vue:1-786"
  - "pkg:src/__tests__/MSlider.test.ts:71-190"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:434"
  - "lib@63e26b0:CHANGELOG.md:517-518"
  - "lib@63e26b0:CHANGELOG.md:1001-1004"
  - "lib@63e26b0:CHANGELOG.md:1063-1066"
  - "docs@a6d865f:src/pages/components/inputs/MSlider.vue"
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
  (source: pkg:src/components/MSlider.vue:296-312).

### When not to use

- Exact numbers or quantities (counts of items, weights): use `MNumberField`; dragging is imprecise on a phone.
- Playback position of media: use `MSeekBar`.
- Showing progress that the user cannot change: `MProgressBar`.
- Rating by stars: `MRating`.
- M3 guidance: https://m3.material.io/components/sliders

## Anatomy and variants

- **Variants** (`variant`): `standard` (fill from the start), `centered` (fill from the value 0, see Pitfalls), `range`
  (two thumbs, `v-model` is `[low, high]`) (source: pkg:src/components/MSlider.vue:12-63; pkg:src/components/MSlider.vue:124).
- **Sizes** (`size`, default `xs`): track thickness 16, 28, 54, 72, 96px and bar-thumb height 44, 40, 62, 78, 98px for
  `xs`, `sm`, `md`, `lg`, `xl` (source: pkg:src/components/MSlider.vue:181-193). M3 Expressive's published tokens differ for the
  middle sizes (see conflicts in the material-web notes).
- **Orientation**: `horizontal` (default) or `vertical`; vertical fills the parent height with a 160px minimum and the
  value grows upward (source: pkg:src/components/MSlider.vue:584-589).
- **Stops**: `stops` draws a dot per step and makes the thumb snap from step to step; otherwise the thumb follows the
  pointer smoothly and settles on its step on release (source: pkg:src/components/MSlider.vue:113; pkg:src/__tests__/MSlider.test.ts:84-105; lib@63e26b0:CHANGELOG.md:434).
- **Icon and thumbIcon**: `icon` is a Material Symbol at the start of the track (it replaces the start dot and the thumb covers it when the value is near the start);
  in `standard` and `range` it switches to the inactive-track color as soon as the value is above `min`, so it stays legible on the fill (the prop's JSDoc says "hides", the code recolors it);
  `thumbIcon` replaces the bar thumb with an icon (source: pkg:src/components/MSlider.vue:198; pkg:src/components/MSlider.vue:675-688; pkg:src/components/MSlider.vue:203-207; lib@63e26b0:CHANGELOG.md:1063-1065).
- **Color**: `color` (`primary`, `secondary`, `tertiary`, `error`); `fillColor` and `thumbColor` accept any CSS color or a
  CSS variable and override `color` for the fill and the thumb separately (source: pkg:src/components/MSlider.vue:209-231).
- **Label row**: `label` on the left, `showValue` on the right (`lo – hi` for range) (source: pkg:src/components/MSlider.vue:547-550; pkg:src/components/MSlider.vue:567-572).
- **Tooltip**: `showTooltip` shows the value in an inverse-surface bubble above the thumb (to the left of it when vertical) only while dragging
  (source: pkg:src/components/MSlider.vue:538-545; pkg:src/components/MSlider.vue:552-562; pkg:src/components/MSlider.vue:776-778).

## Behavior

- **v-model**: a number, or `[low, high]` for `variant="range"`. The component only emits; the parent must write the value
  back (source: pkg:src/components/MSlider.vue:65; pkg:src/components/MSlider.vue:96-102).
- **Step and clamp**: every emitted value is rounded to `step` from `min` and clamped to `[min, max]`
  (source: pkg:src/components/MSlider.vue:240-243).
- **Pointer**: pressing the track emits the pressed value at once and starts a drag; `pointermove`, `pointerup` and
  `pointercancel` are attached to `window` for the drag and removed on release and on unmount
  (source: pkg:src/components/MSlider.vue:265-294; pkg:src/components/MSlider.vue:314-321). The track has `touch-none`, so touch dragging does not scroll the page
  (source: pkg:src/components/MSlider.vue:584).
- **Range thumbs** never cross: the start thumb stays within `[min, end]`, the end within `[start, max]`; a press picks the
  thumb on its side, and two overlapping thumbs wait for the direction of the first move
  (source: pkg:src/components/MSlider.vue:254-264; pkg:src/__tests__/MSlider.test.ts:130-155; lib@63e26b0:CHANGELOG.md:517).
- **Keyboard (standard, centered)**: the track is the focusable slider; Arrow Right and Up add one `step`, Arrow Left and
  Down subtract one, Home and End jump to `min` and `max`. There is no Page Up/Down. In a horizontal slider inside a
  right-to-left page (since 1.9.0) the Left and Right arrows swap direction and the track is drawn mirrored
  (source: pkg:src/components/MSlider.vue:363-370; pkg:src/components/MSlider.vue:289-290).
- **Keyboard (range)**: each thumb is a slider of its own with the same keys, limited by the other thumb
  (source: pkg:src/components/MSlider.vue:337-351; pkg:src/__tests__/MSlider.test.ts:156-173).
- **Focus look**: the bar thumb narrows to 2dp while dragging or focused; a keyboard ring takes the thumb's color
  (source: pkg:src/components/MSlider.vue:499-501; lib@63e26b0:CHANGELOG.md:518). A press on a range thumb does not show the
  ring until a key is used (source: pkg:src/__tests__/MSlider.test.ts:174-190).
- **Disabled**: pointer and keys are ignored; the fill and thumb become on-surface at 38%, the inactive track at 12%
  (source: pkg:src/components/MSlider.vue:228-238; lib@63e26b0:CHANGELOG.md:1002).
- **Measuring**: the track length is read in a mounted hook and kept current by a `ResizeObserver`; it is used to hide a
  stop dot or an inactive piece that no longer fits near the ends (source: pkg:src/components/MSlider.vue:147-164; pkg:src/__tests__/MSlider.test.ts:30-70).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, exposed `validate()`/`resetValidation()` and a payload-less `blur` event emitted when focus leaves the root. A numeric `modelValue` is never "empty" (0 counts as a value), so `required` on a plain slider never fails; for a range `[min, max]` it is also non-empty. `name` is not rendered to the DOM; it registers the field in `MForm`. The error message shows under the track with `aria-invalid` and `aria-describedby` on the track (source: pkg:src/components/MSlider.vue:36-44; pkg:src/components/MSlider.vue:90-110; pkg:src/components/MSlider.vue:629-632).
- `modelValue` is always required and must be a number (or a `[low, high]` pair for `variant="range"`); for range the component sorts a reversed pair for display but only ever emits `[low, high]`. Values are snapped to `step` relative to `min` and clamped, with `toFixed(10)` to avoid float noise (source: pkg:src/components/MSlider.vue:136-142; pkg:src/components/MSlider.vue:280-283; pkg:src/components/MSlider.vue:298-305).

## Styling

- Track and thumb colors are M3 roles via CSS variables: active `var(--color-primary)` (or the chosen role), inactive
  always `secondary-container` regardless of `color` (source: pkg:src/components/MSlider.vue:208-238; lib@63e26b0:CHANGELOG.md:1001).
- To use a brand color not in the four roles, set `fillColor` and `thumbColor` (CSS color or `var(--...)`) instead of
  overriding classes; keep enough contrast against `secondary-container` (source: pkg:src/components/MSlider.vue:209-231).
- Dimensions come from a fixed per-size table; the component is `w-full` horizontally, so constrain its width with a
  wrapper and give a vertical slider a parent with a definite height (source: pkg:src/components/MSlider.vue:584-589).
- The track hit area is larger than the visible track (46 to 100px) so thumbs are easier to grab
  (source: pkg:src/components/MSlider.vue:182-193).
- Layout contract: the root is `div.flex.select-none` (`flex-col gap-1` horizontal; vertical `h-full flex-col items-center`), so `class`/`style` go to that root; the interactive area is `w-full` with a fixed `hitArea` height (46 to 100px depending on `size`) horizontally, or `height: 100%` with `min-height: 160px` and a `hitArea` width vertically. In a flex row give the slider `flex-1 min-w-0`; in an auto-height parent a vertical slider collapses to 160px (source: pkg:src/components/MSlider.vue:613-637).

## Accessibility

- Standard and centered: the track element has `role="slider"`, `tabindex="0"`, `aria-valuenow`, `aria-valuemin`,
  `aria-valuemax`, `aria-orientation` and `aria-disabled` when disabled (source: pkg:src/components/MSlider.vue:576-583; pkg:src/components/MSlider.vue:584).
- Range: the track is `role="group"` with the `label` as its `aria-label`; each thumb is its own `role="slider"` named by the
  locale keys `sliderRangeStart` and `sliderRangeEnd` (source: pkg:src/components/MSlider.vue:576-578; pkg:src/components/MSlider.vue:749-758).
- A standard or centered slider gets no `aria-label` from `label`; `label` is a visible text only and is not linked to the
  slider (inferred from source: pkg:src/components/MSlider.vue:576-578). There is no `aria-valuetext` either, so units are
  not announced. Attributes passed to the component land on the outer wrapper, not on the slider element.
- Touch: thumb bar is 4 to 6px wide but the hit area is the whole 46 to 100px band; use `size="md"` or larger on phones
  (source: pkg:src/components/MSlider.vue:181-193).
- Dragging on a screen reader is not required: keys move the value (see Behavior).

## SSR / Nuxt

- Renders on the server with the thumb at its value; the track length is unknown until mounted, so the near-end piece
  trimming only applies after hydration (source: pkg:src/components/MSlider.vue:142-164).
- Window listeners are added only inside a pointer handler, so there is no server-side `window` access
  (source: pkg:src/components/MSlider.vue:265-294).
- Nuxt: auto-registered as `<MSlider>`.
- On the server `trackLen` is 0 (it is measured in `onMounted` and kept by a `ResizeObserver`), so the track pieces and stop dots are drawn with the "no measurement" fallbacks (infinite room) and may change (a hidden end piece, hidden dots) right after hydration. This is a visual correction after mount, not a hydration error (source: pkg:src/components/MSlider.vue:187-219; pkg:src/components/MSlider.vue:170-181).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const volume = ref(40)
</script>

<template>
  <MSlider v-model="volume" label="Głośność" show-value />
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
      label="Jakość"
      :min="1"
      :max="5"
      :step="1"
      stops
      show-value
      size="md"
    />
    <MSlider
      v-model="brightness"
      label="Jasność ekranu"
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
const summary = computed(() => `${price.value[0]} do ${price.value[1]} zł`)
</script>

<template>
  <div class="flex max-w-md flex-col gap-8">
    <div>
      <MSlider
        v-model="price"
        variant="range"
        label="Przedział cen"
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
      label="Korekta"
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
    label="Ciemność wydruku etykiety"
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
  `standard`; use a symmetric scale such as -50..50 (source: pkg:src/components/MSlider.vue:124).
- `variant="range"` needs a tuple `[low, high]`. A single number as `modelValue` makes the thumbs NaN
  (inferred from source: pkg:src/components/MSlider.vue:96-102). A reversed pair is sorted for display but the next emit is ordered
  (source: pkg:src/components/MSlider.vue:96-102; pkg:src/components/MSlider.vue:254-258).
- With `stops`, more than 28 interior steps draw no dots at all, and the end dots are not drawn either; widen `step` or drop `stops`
  (source: pkg:src/components/MSlider.vue:358-376; pkg:src/components/MSlider.vue:719-732).
- The `label` prop does not name a standard slider for assistive technology (see Accessibility). Add a visible heading
  and keep the wording self-explanatory.
- The value is emitted on every pointer move; debounce expensive saves (`useDebounce`, in Nuxt `useM3Debounce`) and apply the final value after the
  drag, as there is no separate "change end" event (source: pkg:dist/api.json).
- A disabled standard slider stays in the tab order (`tabindex` is still 0) and only reports `aria-disabled`
  (inferred from source: pkg:src/components/MSlider.vue:577; pkg:src/components/MSlider.vue:582).
- Vertical sliders collapse to the 160px minimum if the parent has no height.
- A slider inside a scrollable list can feel grabby on touch because the whole hit band disables native scrolling
  (source: pkg:src/components/MSlider.vue:584).
- Before 1.10.2 the mirrored track and value label followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@63e26b0:CHANGELOG.md:11; pkg:src/components/MSlider.vue:634). The keyboard and pointer math already read `dir`, so the thumb moved against the finger.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mslider
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MSlider.vue
- Used by example apps: photo (adjust, filters, layers panels), music and flick (volume), desktop, store, roadmap, maxflow.
