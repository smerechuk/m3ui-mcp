---
name: MSelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSelect }
related: [MAutocomplete, MMultiSelect, MRadioGroup, MSegmentedButton, MMenu, MTextField]
keywords: [select, dropdown, drop down, combobox, listbox, options, picker, exposed dropdown menu, modal select, lista rozwijana, lista wyboru, wybór, opcje, rozwijane menu, pole wyboru, magazyn, status]
sources:
  - "pkg:src/components/MSelect.vue:16-71"
  - "pkg:src/components/MSelect.vue:73-181"
  - "pkg:src/components/MSelect.vue:233-305"
  - "pkg:src/components/MSelect.vue:309-419"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:80"
  - "lib@9a05736:CHANGELOG.md:352"
  - "lib@9a05736:CHANGELOG.md:404-405"
  - "lib@9a05736:CHANGELOG.md:436"
  - "lib@9a05736:CHANGELOG.md:759"
  - "lib@9a05736:CHANGELOG.md:781"
  - "docs@51b7fdc:src/pages/components/inputs/MSelect.vue"
  - "https://m3.material.io/components/menus/overview"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A single-value dropdown in the M3 text-field style: a 56px field that opens a listbox of options below it ("docked") or a
centered dialog ("modal"). The options are an array of `{ label, value, disabled? }` and the value can be of any type.

## Usage

### When to use

- Choosing exactly one value from a short or medium list that is known up front: status, carrier, warehouse, unit.
- On a phone use `mode="modal"` so the list is a centered dialog (at most 384px wide, `max-w-sm`, with 16px of margin to
  the screen edge) with large rows instead of a small popup (source: pkg:src/components/MSelect.vue:38-39;
  pkg:src/components/MSelect.vue:365-369; pkg:src/components/MSelect.vue:391).

### When not to use

- Two to five options that should stay visible: `MSegmentedButton` or `MRadioGroup`.
- A long list where the user must search by typing: `MAutocomplete`. Several values: `MMultiSelect`.
- An action menu (commands, not a value): `MMenu`.
- A form that needs native submission or browser autofill: this is a custom combobox, not a `<select>`; bind state with
  v-model (source: pkg:src/components/MSelect.vue:252-272).
- M3 guidance: https://m3.material.io/components/menus/overview

## Anatomy and variants

- A trigger `<div role="combobox">` showing the selected label, a floating label, an optional clear button and a rotating
  `arrow_drop_down` icon, with `hint` or `errorLabel` below (source: pkg:src/components/MSelect.vue:233-305).
- `variant`: `filled` (default) or `outlined`, with the same field chrome as `MTextField`
  (source: pkg:src/components/MSelect.vue:186-213).
- `mode="docked"`: an elevated panel (`surface-container`, `shadow-elevation-2`, max height 240px) teleported to `body`,
  as wide as the field, opening below or above depending on space; the selected option has a check icon and a
  `secondary-container` fill (source: pkg:src/components/MSelect.vue:103-114; pkg:src/components/MSelect.vue:318-358).
- `mode="modal"`: a scrim and a 28px-corner dialog with the label (or `placeholder`) as title, a close button, and
  radio-style rows (source: pkg:src/components/MSelect.vue:361-418).
- `SelectOption`: `label` (text shown), `value` (any type), `disabled` (shown dimmed and not selectable)
  (source: pkg:src/components/MSelect.vue:16-20; pkg:src/components/MSelect.vue:126-131).

## Behavior

- **Value matching** uses `===`, and for objects a `JSON.stringify` comparison, so equal-looking objects match
  (source: pkg:src/components/MSelect.vue:91-95). `null`, `undefined` and the empty string count as "no value"; `0` and
  `false` are real values (source: pkg:src/components/MSelect.vue:97).
- **v-model** emits the option's `value` on selection; the clear button (`clearable`) emits `null`
  (source: pkg:src/components/MSelect.vue:126-131; pkg:src/components/MSelect.vue:285; lib@9a05736:CHANGELOG.md:80).
- **Opening**: click, Enter or Space on the trigger toggles it; clicking outside or Escape closes it
  (source: pkg:src/components/MSelect.vue:116-124; pkg:src/components/MSelect.vue:133-136; pkg:src/components/MSelect.vue:144-152).
- **Arrow keys while open change the value immediately**: ArrowDown and ArrowUp emit the next or previous enabled option
  and wrap around; they do not just move a highlight, and Enter then closes the list (source: pkg:src/components/MSelect.vue:153-165).
  There is no Home, End or type-ahead (source: pkg:src/components/MSelect.vue:144-166).
- **Escape stack**: Escape that closes the list stops the event so a dialog around the select stays open; the modal mode
  joins the library's Escape stack (source: pkg:src/components/MSelect.vue:145-151; pkg:src/components/MSelect.vue:170; lib@9a05736:CHANGELOG.md:352).
- **Scrolling closes the docked list**: any scroll outside the panel closes it, which includes page scroll on a phone
  (source: pkg:src/components/MSelect.vue:138-142; pkg:src/components/MSelect.vue:174-177).
- **Position** is computed once when it opens; the panel does not follow the field if the layout moves
  (source: pkg:src/components/MSelect.vue:103-124).
- **Modal** locks page scroll while open (a counted lock shared by all modal surfaces) (source: pkg:src/components/MSelect.vue:168; lib@9a05736:CHANGELOG.md:436).
- **Empty `options`** shows `noResultsText`, defaulting to the locale key `noResults` (source: pkg:src/components/MSelect.vue:101; pkg:src/components/MSelect.vue:352-357).
- **Attributes**: the root is a fragment (field plus a teleport), so the component forwards `class`, `style` and other
  attributes to the field `<div>` (source: pkg:src/components/MSelect.vue:22-24; pkg:src/components/MSelect.vue:233; lib@9a05736:CHANGELOG.md:759).

## Styling

- Field and panel use M3 tokens (`surface-container-highest`, `surface-container`, `secondary-container`, `primary`,
  `error`, scrim at 32%) inside the component (source: pkg:src/components/MSelect.vue:186-229; pkg:src/components/MSelect.vue:324-340; pkg:src/components/MSelect.vue:365).
- Size the field with a class on the component (`class="w-64"` is forwarded to the field `<div>`): without it the width
  follows the content, including the selected label's length (source: pkg:src/components/MSelect.vue:233; lib@9a05736:CHANGELOG.md:759).
- The docked panel sits at `z-500` and the modal at `z-50`, the same level as `MDialog`, so check stacking when
  opening a modal select over another overlay (inferred from source: pkg:src/components/MSelect.vue:324; pkg:src/components/MSelect.vue:365).
- `fieldBg` fixes the outlined label cut-out on unusual backgrounds (source: pkg:src/components/MSelect.vue:54-57).

## Accessibility

- The trigger is `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` when open,
  `aria-labelledby` from the label, `aria-required`, `aria-invalid` and `aria-disabled`; it is focusable (tabindex 0)
  (source: pkg:src/components/MSelect.vue:253-264; lib@9a05736:CHANGELOG.md:404).
- The list is `role="listbox"` of `role="option"` with `aria-selected` and `aria-disabled`; the modal is a labelled
  `role="dialog"` with `aria-modal` (source: pkg:src/components/MSelect.vue:320-333; pkg:src/components/MSelect.vue:368-390).
- `aria-activedescendant` points at the selected option, not at a highlighted one (source: pkg:src/components/MSelect.vue:260).
- Focus from the keyboard shows the M3 focused field (2dp primary indicator) instead of the browser outline
  (source: pkg:src/components/MSelect.vue:82-85; lib@9a05736:CHANGELOG.md:405).
- Clear and close buttons are named from the locale keys `clear` and `close` (source: pkg:src/components/MSelect.vue:281; pkg:src/components/MSelect.vue:377).
- The error text is a plain `<p>` without `role="alert"` (inferred from source: pkg:src/components/MSelect.vue:304).

## SSR / Nuxt

The closed field renders on the server; the panel and modal sit behind `v-if` inside a `Teleport to="body"` and are only
rendered after the user opens them. Its document and scroll listeners are added after mount (source: pkg:src/components/MSelect.vue:174-177;
pkg:src/components/MSelect.vue:309-319). Auto-imported in Nuxt as `<MSelect>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Sztuki', value: 'pcs' },
  { label: 'Kartony', value: 'box' },
]
const unit = ref<string | null>(null)
</script>

<template>
  <MSelect v-model="unit" :options="options" label="Jednostka" />
</template>
```

### Typical: outlined, clearable, disabled option, error

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Kurier', value: 'courier' },
  { label: 'Paczkomat', value: 'locker' },
  { label: 'Odbiór własny', value: 'pickup', disabled: true },
]
const carrier = ref<string | null>(null)
const submitted = ref(false)
const missing = computed(() => submitted.value && carrier.value === null)
</script>

<template>
  <MSelect
    v-model="carrier"
    :options="options"
    label="Sposób dostawy"
    variant="outlined"
    leading-icon="local_shipping"
    clearable
    required
    :error="missing"
    error-label="Wybierz sposób dostawy"
    class="w-72"
  />
  <button type="button" @click="submitted = true">Zapisz</button>
</template>
```

### Advanced: object values, a dynamic list and a modal on small screens

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

interface Warehouse { id: string; name: string }

const props = defineProps<{ warehouses: Warehouse[]; compact: boolean }>()
const selected = defineModel<Warehouse | null>({ default: null })

// Object values are compared by their JSON form, so the selection survives a reloaded list.
const options = computed(() => props.warehouses.map((w) => ({ label: w.name, value: w })))
</script>

<template>
  <MSelect
    v-model="selected"
    :options="options"
    label="Magazyn"
    :mode="compact ? 'modal' : 'docked'"
    no-results-text="Brak magazynów"
    clearable
  />
</template>
```

### Scenario: status filter on the phone

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ statuses: { id: number; name: string }[] }>()
const statusId = defineModel<number | null>({ default: null })
</script>

<template>
  <MSelect
    v-model="statusId"
    :options="statuses.map((s) => ({ label: s.name, value: s.id }))"
    label="Status zamówienia"
    mode="modal"
    clearable
  />
</template>
```

## Pitfalls

- `placeholder` is not shown in the field: the docked trigger renders only the selected label, and `placeholder` is
  used only as the modal's title when there is no `label`. Use `label` as the prompt (inferred from source:
  pkg:src/components/MSelect.vue:34-35; pkg:src/components/MSelect.vue:271; pkg:src/components/MSelect.vue:376).
- Arrow keys commit the value as you move, so an `@update:model-value` handler with side effects (a request, a
  navigation) runs for every step; apply the choice on a button or on closing (source: pkg:src/components/MSelect.vue:153-165).
- A model value that is not in `options` still counts as set (the label floats) but shows an empty text; reset it when
  the list changes (inferred from source: pkg:src/components/MSelect.vue:97-100; pkg:src/components/MSelect.vue:271).
- Page scroll closes the docked list; on touch screens prefer `mode="modal"` (source: pkg:src/components/MSelect.vue:138-142).
- Only `null`, `undefined` and `''` read as "no value" (the field shows no text and its label stays down); `0` and `false`
  are real values. An option whose value is `''` can be chosen and gets its check mark in the list, but the field then
  looks empty, so do not use `''` for a real choice (source: pkg:src/components/MSelect.vue:79; pkg:src/components/MSelect.vue:97;
  pkg:src/components/MSelect.vue:271).
- Options with equal object content are indistinguishable (JSON comparison): give each object a unique field
  (source: pkg:src/components/MSelect.vue:91-95).
- The option key is the array index; reordering a list while it is open can reuse the wrong row (inferred from source:
  pkg:src/components/MSelect.vue:330).
- Before 1.4.1 the clear button emitted `undefined`; it now emits `null` (source: lib@9a05736:CHANGELOG.md:80).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mselect
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MSelect.vue
- Used by example apps: automations, circuits, floor, maxflow, photo, roadmap, shifts, store, travel.
