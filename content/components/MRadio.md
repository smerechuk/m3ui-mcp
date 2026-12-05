---
name: MRadio
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Radio button"
  url: "https://m3.material.io/components/radio-button"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRadio }
related: [MRadioGroup, MCheckbox, MSegmentedButton, MSelect]
keywords: [radio, radio button, single choice, option, one of many, custom layout]
sources:
  - "pkg:src/components/MRadio.vue:1-175"
  - "pkg:src/components/MRadioGroup.vue:1-116"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:1010"
  - "lib@ed784d6:CHANGELOG.md:1036"
  - "lib@ed784d6:CHANGELOG.md:1066"
  - "docs@a6729cf:src/pages/components/inputs/MRadioGroup.vue"
  - "https://m3.material.io/components/radio-button"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A single radio button for when you lay out the options yourself: it is selected when `modelValue` equals its `value`, and
selecting it sets the shared v-model to that `value`.

## Usage

### When to use

- Options need a custom layout, extra content next to each radio, or per-option grouping that `MRadioGroup` cannot express.
- You want to share one ref between radios placed in different containers (source: pkg:dist/api.json).

### When not to use

- A plain list of options: `MRadioGroup` renders the radios, the label, the layout, the `radiogroup` role and `MForm` validation (`rules`, `required`, `name`) for you (source: pkg:src/components/MRadioGroup.vue:85-115).
- More than about five options or little space: `MSelect`; two to five mutually exclusive actions in a row: `MSegmentedButton`.
- Several independent choices: `MCheckbox`.
- M3 guidance: https://m3.material.io/components/radio-button

## Anatomy and variants

- A 20px SVG ring (r=8, stroke 2) with an inner dot (r=4.5) that scales in, inside a 40px circular state layer
  (source: pkg:src/components/MRadio.vue:94; pkg:src/components/MRadio.vue:132-153).
- `description` (since 1.11.0): a second line under the label in `text-body-medium text-on-surface-variant`, linked to the input with `aria-describedby`; the ring then aligns to the top (source: pkg:src/components/MRadio.vue:25-26; pkg:src/components/MRadio.vue:39; pkg:src/components/MRadio.vue:158-160; lib@ed784d6:CHANGELOG.md:53).
- `color`: `primary` (default), `secondary`, `tertiary`, `error`: the color of the selected ring and dot
  (source: pkg:src/components/MRadio.vue:46-51).
- Unselected ring is `on-surface-variant` and darkens to `on-surface` on hover, press and keyboard focus
  (source: pkg:src/components/MRadio.vue:73-77).

## Behavior

- **Selection is by identity**: a radio is checked when `modelValue === value` (strict equality), so object values must be the
  same reference and `1` does not match `'1'` (source: pkg:src/components/MRadio.vue:43).
- **v-model**: the native `change` event emits `update:modelValue` with `value`. A radio that is already selected emits
  nothing, because the browser fires no change for it (inferred from source: pkg:src/components/MRadio.vue:102-111).
- **Not grouped natively**: the input has no `name` attribute, so the browser treats each radio as its own group. Every
  radio is a Tab stop and the arrow keys do not move the selection; exclusivity comes only from the shared v-model
  (inferred from source: pkg:src/components/MRadio.vue:102-111).
- **Click target**: the row is a `<label for=id>` with an id from Vue's `useId`, so the text selects the radio too
  (source: pkg:src/components/MRadio.vue:36; pkg:src/components/MRadio.vue:81-85).
- **Disabled**: the native input is disabled and the whole row is drawn at 38% opacity; the state layer is not rendered
  (source: pkg:src/components/MRadio.vue:85; pkg:src/components/MRadio.vue:109; pkg:src/components/MRadio.vue:113).
- **Focus**: there is no ring; keyboard focus raises the state layer to 8% and darkens the unselected ring, following the
  M3 radio tokens that define no focus indicator (source: pkg:src/components/MRadio.vue:88-92; pkg:src/components/MRadio.vue:114; lib@ed784d6:CHANGELOG.md:1036).
- No slots: the label is text only (`label` prop) (source: pkg:dist/api.json).
- **Root and attributes**: the root is one `<label class="group inline-flex gap-3 select-none">`, `items-center` (or `items-start` when a `description` shows, since 1.11.0). Since 1.11.0 `class`, `style` and `data-*` stay on it and every other attribute (`id`, `aria-label`, native listeners) goes to the `<input>`. The input is `sr-only` inside a 40px `-m-2.5` circle (source: pkg:src/components/MRadio.vue:15; pkg:src/components/MRadio.vue:42; pkg:src/components/MRadio.vue:81-86; pkg:src/components/MRadio.vue:94; pkg:src/components/MRadio.vue:103).
- **No validation of its own**: `MRadio` has no `required`, `error`, `rules` or `name` (and does not register with an `MForm`); put it in an `MRadioGroup` for form validation (source: pkg:src/components/MRadio.vue:17-33).
- **Re-clicking the selected radio** does nothing (no `change` event), so a radio cannot be used as a toggle off; a list that must allow "no choice" needs a separate "none" option or your own click handler (inferred from source: pkg:src/components/MRadio.vue:102-111).

## Styling

- Colors are M3 roles through Tailwind utilities (`text-primary`, `bg-on-surface`, ...); change the role with `color`,
  or retheme through the palette, not with per-instance classes (source: pkg:src/components/MRadio.vue:46-62).
- The dot animation is a scoped CSS rule (`m3-radio-dot`, 150 ms) with the transform origin pinned to the dot's own box
  (source: pkg:src/components/MRadio.vue:165-174). It is not reachable from outside; do not override it.
- Spacing between the ring and text is `gap-3`; the 40px circle uses a negative margin so the visible ring aligns with
  neighbors (source: pkg:src/components/MRadio.vue:84; pkg:src/components/MRadio.vue:94).

## Accessibility

- A real `<input type="radio">` named by its `<label>` (the `label` prop). With no `label` the radio has no accessible
  name and there is no `ariaLabel` prop; since 1.11.0 an `aria-label` attribute reaches the input and names it
  (inferred from source: pkg:src/components/MRadio.vue:81-111).
- Without a shared `name`, screen readers do not announce "1 of 3" and arrow-key navigation inside the group does not
  work (inferred from source: pkg:src/components/MRadio.vue:102-111). `MRadioGroup` has the same limit for the radios (it does not pass a `name` to them), but it supplies the `role="radiogroup"` with `aria-label`; for loose `MRadio`s wrap them in an element with
  `role="radiogroup"` and an `aria-labelledby` pointing at a visible heading (source: pkg:src/components/MRadioGroup.vue:86-95; pkg:src/components/MRadioGroup.vue:101-111).
- The ring SVG is `aria-hidden` (source: pkg:src/components/MRadio.vue:136).
- Touch target is the 40px circle plus the clickable label (source: pkg:src/components/MRadio.vue:94).

## SSR / Nuxt

- Server and client render the same markup; the id comes from Vue's `useId`, which is stable across SSR and hydration
  (source: pkg:src/components/MRadio.vue:11; pkg:src/components/MRadio.vue:36).
- Nuxt: auto-registered as `<MRadio>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRadio } from '@m3ui-vue/m3ui-vue'

const size = ref('m')
</script>

<template>
  <div class="flex flex-col gap-2">
    <MRadio v-model="size" value="s" label="Mały" />
    <MRadio v-model="size" value="m" label="Średni" />
    <MRadio v-model="size" value="l" label="Duży" />
  </div>
</template>
```

### Typical: group semantics and a disabled option

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRadio } from '@m3ui-vue/m3ui-vue'

const delivery = ref<'courier' | 'locker' | 'pickup'>('courier')
</script>

<template>
  <div role="radiogroup" aria-labelledby="delivery-heading" class="flex flex-col gap-2">
    <h3 id="delivery-heading" class="text-label-large text-on-surface-variant">Dostawa</h3>
    <MRadio v-model="delivery" value="courier" label="Kurier" />
    <MRadio v-model="delivery" value="locker" label="Paczkomat" color="secondary" />
    <MRadio v-model="delivery" value="pickup" label="Odbiór osobisty" disabled />
  </div>
</template>
```

### Advanced: options with their own content

`MRadio` is the right tool when each option carries more than a label. The radio keeps the selection logic; the
surrounding card is yours.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MRadio } from '@m3ui-vue/m3ui-vue'

interface Plan { id: string; name: string; description: string }

const plans: Plan[] = [
  { id: 'basic', name: 'Podstawowy', description: 'Jedno stanowisko' },
  { id: 'team', name: 'Zespołowy', description: 'Do dziesięciu stanowisk' },
]
const selected = ref<string>(plans[0].id)
</script>

<template>
  <div role="radiogroup" aria-label="Plan" class="grid gap-3 sm:grid-cols-2">
    <MCard v-for="plan in plans" :key="plan.id" class="p-4">
      <MRadio v-model="selected" :value="plan.id" :label="plan.name" :description="plan.description" />
    </MCard>
  </div>
</template>
```

### Scenario: carrier choice, Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ carriers: { id: string; name: string }[] }>()
const carrierId = defineModel<string | null>({ default: null })
</script>

<template>
  <div role="radiogroup" aria-labelledby="carrier-heading" class="flex flex-col gap-1">
    <h3 id="carrier-heading" class="text-label-large text-on-surface-variant">Przewoźnik</h3>
    <MRadio
      v-for="carrier in props.carriers"
      :key="carrier.id"
      v-model="carrierId"
      :value="carrier.id"
      :label="carrier.name"
    />
  </div>
</template>
```

## Pitfalls

- No native grouping and no group role: add `role="radiogroup"` and a label yourself (see Accessibility), or use
  `MRadioGroup` (which also does not add the role, see its card).
- Strict equality: a `v-model` of `'1'` and `value` of `1` never match; the radio stays unselected
  (source: pkg:src/components/MRadio.vue:43).
- `value` is required and `modelValue` is required: omitting either leaves every radio unselected or selected together
  when both are `undefined` (inferred from source: pkg:src/components/MRadio.vue:18-22; pkg:src/components/MRadio.vue:43).
- The component has no state of its own: without a parent that stores the emitted value, the selection never changes.
- Disabled state dims the whole row including the text; do not add your own opacity on top
  (source: pkg:src/components/MRadio.vue:85; lib@ed784d6:CHANGELOG.md:1010).

## Demo

- No demo page of its own: the docs repo has only the `MRadioGroup` page file (it shows `MRadioGroup` alone), while upstream's `llms.txt` generator lists `MRadio` as a separate entry hosted by the
  group page. m3ui.dev: https://m3ui.dev/components/inputs/mradio.md (the group demo: https://m3ui.dev/components/inputs/mradiogroup), GitHub:
  https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MRadioGroup.vue
- Used by example apps (through `MRadioGroup`): forge, store.
