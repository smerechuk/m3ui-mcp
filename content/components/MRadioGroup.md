---
name: MRadioGroup
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Radio button"
  url: "https://m3.material.io/components/radio-button"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRadioGroup }
related: [MRadio, MSegmentedButton, MSelect, MCheckbox]
keywords: [radio group, radio buttons, single choice, options, one of many, row, column, grupa radio, wybór jednej opcji, opcje, lista opcji, poziomo, pionowo]
sources:
  - "pkg:src/components/MRadioGroup.vue:1-52"
  - "pkg:src/components/MRadio.vue:1-144"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:854"
  - "docs@51b7fdc:src/pages/components/inputs/MRadioGroup.vue"
  - "https://m3.material.io/components/radio-button"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "source-read" }
---

## Summary

A group of `MRadio` buttons built from an `options` array that share one selected value, with an optional group label and
a column or row layout.

## Usage

### When to use

- A short, fixed list (two to five) where every option should be visible and exactly one must be chosen.
- A settings choice with a visible label such as size, priority or delivery method.

### When not to use

- Options need custom content or layout: use `MRadio` directly.
- Long lists: `MSelect`; a compact row of actions: `MSegmentedButton`.
- Multiple selections: `MCheckbox` (one per option).
- M3 guidance: https://m3.material.io/components/radio-button

## Anatomy and variants

- A wrapper `div` with an optional label `span` (`text-label-large text-on-surface-variant`) above a flex container of
  `MRadio` rows (source: pkg:src/components/MRadioGroup.vue:34-50).
- `direction`: `column` (default) or `row`; the row layout wraps (`flex-wrap`) with a `gap-4` (source: pkg:src/components/MRadioGroup.vue:36-39).
- `color` and `disabled` apply to every radio; an option can also be disabled on its own with `disabled: true` in the
  option object (source: pkg:src/components/MRadioGroup.vue:46-47).
- Each option is `{ label: string, value: unknown, disabled?: boolean }` (source: pkg:src/components/MRadioGroup.vue:9-13).

## Behavior

- **v-model**: the group passes `modelValue` down and re-emits the radios' `update:modelValue` with the chosen option's
  `value` (source: pkg:src/components/MRadioGroup.vue:43; pkg:src/components/MRadioGroup.vue:48).
- **Identity comparison**: each radio is selected when `modelValue === option.value` (strict equality)
  (source: pkg:src/components/MRadio.vue:28).
- **Keys**: rows are keyed by `String(opt.value)`, so option values must have distinct string forms
  (source: pkg:src/components/MRadioGroup.vue:42).
- **Disabled**: `disabled || !!opt.disabled` per option (source: pkg:src/components/MRadioGroup.vue:47).
- **Keyboard**: inherited from `MRadio`: native radios without a shared `name`, so each is a Tab stop and arrows do not move
  the selection (inferred from source: pkg:src/components/MRadio.vue:83-90).
- No slots and no events other than `update:modelValue` (source: pkg:dist/api.json).

## Styling

- The group has no styling props beyond `direction` and `color`; layout gaps are fixed (`gap-2` between label and
  options, `gap-4` between options) (source: pkg:src/components/MRadioGroup.vue:34-39).
- Pass `class` to place the group; it lands on the root `div` (inferred from source: pkg:src/components/MRadioGroup.vue:34).
- Per-radio appearance (state layer, dot) is described on `MRadio`.

## Accessibility

- The group renders no `role="radiogroup"` and the label is a plain `span` with no `aria-labelledby` link
  (source: pkg:src/components/MRadioGroup.vue:34-35). Screen readers announce each radio by its own label only.
- Fix from outside: wrap the component in an element with `role="radiogroup"` and `aria-labelledby` pointing at a
  visible heading, and omit `label` to avoid reading the title twice.
- No native `name`, so no "1 of 3" announcement and no arrow-key navigation inside the group
  (inferred from source: pkg:src/components/MRadio.vue:83-90).
- Touch target per option: 40px circle plus the clickable label text (source: pkg:src/components/MRadio.vue:75).

## SSR / Nuxt

- Pure render of `MRadio`s; ids come from `useId` and are SSR-stable (source: pkg:src/components/MRadio.vue:27).
- Nuxt: auto-registered as `<MRadioGroup>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRadioGroup } from '@m3ui-vue/m3ui-vue'

const size = ref('md')
const options = [
  { label: 'Mały', value: 'sm' },
  { label: 'Średni', value: 'md' },
  { label: 'Duży', value: 'lg' },
]
</script>

<template>
  <MRadioGroup v-model="size" :options="options" label="Rozmiar" />
</template>
```

### Typical: row layout, color and a disabled option

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRadioGroup } from '@m3ui-vue/m3ui-vue'

const priority = ref<'low' | 'normal' | 'high'>('normal')
const options = [
  { label: 'Niski', value: 'low' },
  { label: 'Normalny', value: 'normal' },
  { label: 'Pilny', value: 'high' },
  { label: 'Natychmiast', value: 'now', disabled: true },
]
</script>

<template>
  <MRadioGroup
    v-model="priority"
    :options="options"
    direction="row"
    color="tertiary"
    label="Priorytet"
  />
</template>
```

### Advanced: accessible group role, non-string values and a reaction

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MRadioGroup } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Karton', value: 1 },
  { label: 'Koperta', value: 2 },
  { label: 'Paleta', value: 3 },
]
const packagingId = ref<number | null>(1)

watch(packagingId, id => {
  console.info('wybrano opakowanie', id)
})
</script>

<template>
  <div role="radiogroup" aria-labelledby="packaging-title" class="flex flex-col gap-2">
    <h3 id="packaging-title" class="text-title-small">Opakowanie</h3>
    <MRadioGroup v-model="packagingId" :options="options" />
  </div>
</template>
```

### Scenario: options built from real data, Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ methods: { id: string; name: string; unavailable?: boolean }[] }>()
const methodId = defineModel<string | null>({ default: null })

const options = computed(() =>
  props.methods.map(m => ({ label: m.name, value: m.id, disabled: m.unavailable })),
)
</script>

<template>
  <MRadioGroup v-model="methodId" :options="options" label="Sposób wysyłki" />
</template>
```

## Pitfalls

- Typing `value` as a number and storing the model as a string (or the reverse) leaves nothing selected; keep both the
  same type (source: pkg:src/components/MRadio.vue:28).
- Two options whose values stringify the same (for example `1` and `'1'`, or two plain objects) collide on the Vue key
  and render incorrectly (inferred from source: pkg:src/components/MRadioGroup.vue:42).
- Object values must be the same references the model holds; rebuilding the options array with new objects on every
  render breaks the selected state (inferred from source: pkg:src/components/MRadio.vue:28).
- The `label` prop is only visual; it is not an accessible group name (see Accessibility).
- `options` is required and `v-model` is required; an empty `options` array renders only the label.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mradiogroup
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MRadioGroup.vue
- Used by example apps: forge (settings code), store (checkout).
