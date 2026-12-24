---
name: MRating
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRating }
related: [MSlider, MSegmentedButton, MIcon]
keywords: [rating, stars, star rating, review, score, feedback, half star]
sources:
  - "pkg:src/components/MRating.vue:1-230"
  - "pkg:src/__tests__/MRating.test.ts:20-70"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1529-1531"
  - "lib@cdd6293:CHANGELOG.md:1540-1541"
  - "docs@e5c48b9:src/pages/components/inputs/MRating.vue"
  - "pkg:src/composables/_useFieldValidation.ts:96"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "test-read" }
---

## Summary

A star (or any Material Symbol icon) rating that can be set by click, drag or keyboard, or shown read-only with exact
fractions such as an average of 4.3. It is not an M3 spec component; it is built from M3 primitives.

## Usage

### When to use

- Collecting a short score on a fixed scale (1 to 5) such as a product or service rating.
- Displaying an average or a stored rating with `readonly` (fractions render exactly).

### When not to use

- A numeric value with an arbitrary range: `MSlider`.
- A small set of named choices (bad, ok, good): `MSegmentedButton` or `MRadioGroup`, which have visible text.
- Anything that must be read aloud with a name (the interactive control has no accessible name by default, see Accessibility).

## Anatomy and variants

- A row of `max` icons (default 5, `star`), each `size + 4` px wide, with an outlined glyph in `on-surface-variant` and a filled
  glyph clipped to the fill fraction on top of it (source: pkg:src/components/MRating.vue:188-228).
- `icon` takes any Material Symbol name (`favorite`, `bolt`, ...), `color` takes one of the four roles or any CSS color
  string (source: pkg:src/components/MRating.vue:41-49; pkg:src/components/MRating.vue:202-226).
- `size` is the icon size in px (default 28); a 40px circular state layer appears under the item the pointer is over (source: pkg:src/components/MRating.vue:195-201).
- `halfIncrements` lets a click on the left half of an icon pick x.5; fractions in `modelValue` render exactly with or without it
  (source: pkg:src/components/MRating.vue:68-72; pkg:src/components/MRating.vue:87; pkg:src/__tests__/MRating.test.ts:20-52).
- Modes: interactive (default), `readonly` (display only) and `disabled` (dimmed, no interaction) (source: pkg:src/components/MRating.vue:51).

## Behavior

- **v-model** is a number. It emits only when the value changes, so clicking the current value again keeps it (it does not toggle to 0)
  (source: pkg:src/components/MRating.vue:95-98; pkg:src/__tests__/MRating.test.ts:33-43; lib@cdd6293:CHANGELOG.md:1541).
- **Pointer**: press picks the value under the pointer and starts a drag with pointer capture; moving while pressed keeps emitting;
  dragging left past the first icon emits 0 (right-to-left aware). That is the only pointer path to an empty rating
  (source: pkg:src/components/MRating.vue:74-122; lib@cdd6293:CHANGELOG.md:1530).
- **Hover preview**: with a mouse, the stars preview the value under the pointer while it is not pressed; touch has no hover preview
  (source: pkg:src/components/MRating.vue:109-126).
- **Keyboard** (focus on the root): Arrow Up and Arrow Right add one step, Arrow Down and Arrow Left subtract one (left and right swap in
  right-to-left), Home goes to 0, End to `max`. The step is 1, or 0.5 with `halfIncrements`, and the result is snapped to that grid
  and clamped (source: pkg:src/components/MRating.vue:128-158; pkg:src/__tests__/MRating.test.ts:53-61; lib@cdd6293:CHANGELOG.md:1531).
- **Readonly and disabled** ignore pointer and keys (source: pkg:src/components/MRating.vue:100-101; pkg:src/__tests__/MRating.test.ts:62-70).
- `modelValue` is clamped to `0..max` for display (source: pkg:src/components/MRating.vue:62-66).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()`/`resetValidation()` and a payload-less `blur`. Emptiness is `!value`, so a rating of `0` fails `required`; validation is switched off for `readonly` as well as `disabled`. `name` is not rendered to the DOM (source: pkg:src/components/MRating.vue:41-59; pkg:src/components/MRating.vue:76-99).

## Styling

- Role colors map to `text-primary` and similar classes; any other `color` string is applied as an inline CSS color (so a hex or
  `var(--...)` works) (source: pkg:src/components/MRating.vue:41-49).
- The unselected glyph is `on-surface-variant`; disabled uses on-surface at 38% for both glyphs (source: pkg:src/components/MRating.vue:213; pkg:src/components/MRating.vue:223).
- Size is a prop; do not scale with CSS transforms (the pointer math uses each item's measured rectangle) (inferred from source: pkg:src/components/MRating.vue:74-91).
- The focus ring is a secondary-colored 2px ring on the root, keyboard focus only (source: pkg:src/components/MRating.vue:171).
- Layout contract: the component is a fragment: an `inline-flex` root `div` (`inheritAttrs: false`, `$attrs` on that `div`, so `class`/`style`/`aria-label` land on the stars row) followed, only when there is an error, by a `<p role="alert" class="mt-1 ...">` sibling. Each item is `shrink-0` and `size + 4` px square, so the row is `max * (size + 4) + gaps` wide and never wraps or shrinks: 5 stars at the default `size` 28 take 160 px plus gaps (source: pkg:src/components/MRating.vue:57; pkg:src/components/MRating.vue:223-251; pkg:src/components/MRating.vue:284-285).
- An `aria-label` you pass lands on the root `div`, but in readonly mode the component sets its own `aria-label` ("value / max") after `$attrs`, so a custom label is overridden there (source: pkg:src/components/MRating.vue:225-230).

## Accessibility

- Interactive: the root has `role="slider"`, `tabindex="0"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` such
  as "3 / 5" (source: pkg:src/components/MRating.vue:165; pkg:src/components/MRating.vue:173-180). There is no `aria-label`, so the slider has no
  name of its own; attributes you pass (`aria-label`, `aria-labelledby`) land on the root and name it (inferred from source: pkg:src/components/MRating.vue:169-180).
- Read-only: `role="img"` with `aria-label` of the same "value / max" text, not focusable (source: pkg:src/components/MRating.vue:173-175).
- The text format is fixed to "value / max" and is not localized (inferred from source: pkg:src/components/MRating.vue:165). For other
  wording set your own `aria-label` and put a visible text next to the stars (for example "4.3 (128 reviews)").
- Touch: each item is `size + 4` px (32px at the default); use `size` of 36 or more for phone-first forms (source: pkg:src/components/MRating.vue:193).
- `touch-pan-y` keeps vertical scrolling over the stars; horizontal drag rates (source: pkg:src/components/MRating.vue:172).

## SSR / Nuxt

- Server and client render the same fills from `modelValue`; layout does not depend on measurement until a pointer event
  (source: pkg:src/components/MRating.vue:68-72; pkg:src/components/MRating.vue:74-91).
- Nuxt: auto-registered as `<MRating>`.
- The row uses `getComputedStyle` only in pointer/keyboard handlers; the server HTML is plain spans. The error `<p>` uses `useId()` through the shared validation, stable in Nuxt (source: pkg:src/components/MRating.vue:119-122; pkg:src/components/MRating.vue:171-174; pkg:src/composables/_useFieldValidation.ts:96).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRating } from '@m3ui-vue/m3ui-vue'

const score = ref(0)
</script>

<template>
  <MRating v-model="score" aria-label="Your rating" />
</template>
```

### Typical: half stars, custom icon and color

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRating } from '@m3ui-vue/m3ui-vue'

const quality = ref(3.5)
const love = ref(4)
</script>

<template>
  <div class="flex flex-col gap-4">
    <MRating v-model="quality" half-increments aria-label="Quality" />
    <MRating v-model="love" icon="favorite" color="error" :size="36" :max="5" aria-label="Like" />
  </div>
</template>
```

### Advanced: read-only average next to an editable rating

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MRating } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ average: number; votes: number }>()
const emit = defineEmits<{ submit: [score: number] }>()

const mine = ref(0)
const averageLabel = computed(() => `${props.average.toFixed(1)} (${props.votes})`)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2">
      <MRating :model-value="average" readonly :size="20" />
      <span class="text-body-medium text-on-surface-variant">{{ averageLabel }}</span>
    </div>
    <MRating v-model="mine" half-increments aria-label="Your rating" />
    <MButton :disabled="mine === 0" @click="emit('submit', mine)">Submit rating</MButton>
  </div>
</template>
```

### Nuxt: reusable field

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ label: string }>()
const value = defineModel<number>({ default: 0 })
</script>

<template>
  <div class="flex items-center gap-3">
    <span class="text-label-large">{{ label }}</span>
    <MRating v-model="value" :aria-label="label" />
  </div>
</template>
```

## Pitfalls

- An interactive rating has no accessible name; always pass `aria-label` or `aria-labelledby` (see Accessibility).
- There is no way to clear a rating by clicking the same star (by design); offer a "Clear" action or tell users to drag left, which is not
  discoverable (source: pkg:src/components/MRating.vue:78-81; pkg:src/__tests__/MRating.test.ts:33-43).
- `halfIncrements` changes only input; to display fractions you do not need it. A stored 4.3 shows 30% of the fifth star with `readonly`
  (source: pkg:src/components/MRating.vue:68-72; pkg:src/__tests__/MRating.test.ts:28-31).
- Keyboard keys apply to the whole component: Arrow Left and Right change the value, they do not move focus between stars
  (source: pkg:src/components/MRating.vue:128-158).
- The "3 / 5" text is not localized; the component has no `M3Locale` keys (inferred from source: pkg:src/components/MRating.vue:165).
- The 0.8.6 rebuild changed the default look (outlined empty icons in `on-surface-variant`); older screenshots differ
  (source: lib@cdd6293:CHANGELOG.md:1529).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mrating
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MRating.vue
- Used by example apps: store (product rating).
