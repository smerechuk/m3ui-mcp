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
  - "pkg:src/components/MRadio.vue:1-156"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:992"
  - "docs@b784151:src/pages/components/inputs/MRadioGroup.vue"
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
  (source: pkg:src/components/MRadio.vue:29).
- **Keys**: rows are keyed by `String(opt.value)`, so option values must have distinct string forms
  (source: pkg:src/components/MRadioGroup.vue:42).
- **Disabled**: `disabled || !!opt.disabled` per option (source: pkg:src/components/MRadioGroup.vue:47).
- **Keyboard**: inherited from `MRadio`: native radios without a shared `name`, so each is a Tab stop and arrows do not move
  the selection (inferred from source: pkg:src/components/MRadio.vue:88-95).
- No slots and no events other than `update:modelValue` (source: pkg:dist/api.json).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()` and `resetValidation()`. `blur` has no payload and fires when focus leaves the group. `required` fails while `modelValue` is `null`/`undefined`/`'`; `name` registers the field in `MForm` only. A group-level `disabled` (or disabled `MForm`) disables every radio (source: pkg:src/components/MRadioGroup.vue:35-73; pkg:src/components/MRadioGroup.vue:106).
- Options are keyed by `String(opt.value)`: duplicate values (or objects, all `[object Object]`) produce duplicate keys; use primitive ids as option values (source: pkg:src/components/MRadioGroup.vue:101).

## Styling

- The group has no styling props beyond `direction` and `color`; layout gaps are fixed (`gap-2` between label and
  options, `gap-4` between options) (source: pkg:src/components/MRadioGroup.vue:34-39).
- Pass `class` to place the group; it lands on the root `div` (inferred from source: pkg:src/components/MRadioGroup.vue:34).
- Per-radio appearance (state layer, dot) is described on `MRadio`.
- Layout contract: root `div.flex.flex-col.gap-2` (single root, so `class`, `style` and attributes fall through to it), then a `div.flex.gap-4` that is `flex-col` or `flex-row flex-wrap`. Each `MRadio` is `inline-flex` and content-wide with a `shrink-0` 40px circle and a text span that wraps; the `-m-2.5` on the circle makes the hover area overhang by 10px (source: pkg:src/components/MRadioGroup.vue:84-98; pkg:src/components/MRadio.vue:67-80; pkg:src/components/MRadio.vue:142).

## Accessibility

- The root `div` has `role="radiogroup"`, `aria-label` taken from the `label` prop, `aria-required` when `required`, `aria-invalid` while an error is shown and `aria-describedby` to the error `<p role="alert">`. The visible label `span` itself is not linked by `aria-labelledby`; without a `label` the group has no accessible name, so pass an ARIA label attribute (it falls through to the root `div`, but is overridden by the component's own binding when `label` is set) (source: pkg:src/components/MRadioGroup.vue:84-94; pkg:src/components/MRadioGroup.vue:110-111).
- No native `name`, so no "1 of 3" announcement and no arrow-key navigation inside the group
  (inferred from source: pkg:src/components/MRadio.vue:88-95).
- Touch target per option: 40px circle plus the clickable label text (source: pkg:src/components/MRadio.vue:80).

## SSR / Nuxt

- Pure render of `MRadio`s; ids come from `useId` and are SSR-stable (source: pkg:src/components/MRadio.vue:28).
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
  same type (source: pkg:src/components/MRadio.vue:29).
- Two options whose values stringify the same (for example `1` and `'1'`, or two plain objects) collide on the Vue key
  and render incorrectly (inferred from source: pkg:src/components/MRadioGroup.vue:42).
- Object values must be the same references the model holds; rebuilding the options array with new objects on every
  render breaks the selected state (inferred from source: pkg:src/components/MRadio.vue:29).
- The `label` prop is both the visible title and the group's `aria-label`; the `name` prop is NOT passed to the radios, so there is still no native radio grouping (source: pkg:src/components/MRadioGroup.vue:45; pkg:src/components/MRadioGroup.vue:99-108).
- `options` is required and `v-model` is required; an empty `options` array renders only the label.

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mradiogroup
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MRadioGroup.vue
- Used by example apps: forge (settings code), store (checkout).
