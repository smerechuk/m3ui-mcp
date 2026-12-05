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
keywords: [select, dropdown, drop down, combobox, listbox, options, picker, exposed dropdown menu, modal select, status]
sources:
  - "pkg:src/components/MSelect.vue:20-75"
  - "pkg:src/components/MSelect.vue:77-192"
  - "pkg:src/components/MSelect.vue:244-317"
  - "pkg:src/components/MSelect.vue:321-431"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:292"
  - "lib@ed784d6:CHANGELOG.md:564"
  - "lib@ed784d6:CHANGELOG.md:616-617"
  - "lib@ed784d6:CHANGELOG.md:648"
  - "lib@ed784d6:CHANGELOG.md:971"
  - "lib@ed784d6:CHANGELOG.md:993"
  - "docs@a6729cf:src/pages/components/inputs/MSelect.vue"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/composables/_useFollowAnchor.ts:8-97"
  - "pkg:src/composables/_fieldLayout.ts:37"
  - "pkg:src/composables/_splitAttrs.ts"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A single-value dropdown in the M3 text-field style: a 56px field that opens a listbox of options below it ("docked") or a
centered dialog ("modal"). The options are an array of `{ label, value, disabled? }` and the value can be of any type.

## Usage

### When to use

- Choosing exactly one value from a short or medium list that is known up front: status, carrier, warehouse, unit.
- On a phone use `mode="modal"` so the list is a centered dialog (at most 384px wide, `max-w-sm`, with 16px of margin to
  the screen edge) with large rows instead of a small popup (source: pkg:src/components/MSelect.vue:42-43;
  pkg:src/components/MSelect.vue:377-381; pkg:src/components/MSelect.vue:403).

### When not to use

- Two to five options that should stay visible: `MSegmentedButton` or `MRadioGroup`.
- A long list where the user must search by typing: `MAutocomplete`. Several values: `MMultiSelect`.
- An action menu (commands, not a value): `MMenu`.
- A form that needs native submission or browser autofill: this is a custom combobox, not a `<select>`; bind state with
  v-model (source: pkg:src/components/MSelect.vue:263-283).
- M3 guidance: https://m3.material.io/components/menus/overview

## Anatomy and variants

- A trigger `<div role="combobox">` showing the selected label, a floating label, an optional clear button and a rotating
  `arrow_drop_down` icon, with `hint` or `errorLabel` below (source: pkg:src/components/MSelect.vue:244-317).
- `variant`: `filled` (default) or `outlined`, with the same field chrome as `MTextField`
  (source: pkg:src/components/MSelect.vue:197-224).
- `mode="docked"`: an elevated panel (`surface-container`, `shadow-elevation-2`, max height 240px) teleported to `body`,
  as wide as the field, opening below or above depending on space; the selected option has a check icon and a
  `secondary-container` fill (source: pkg:src/components/MSelect.vue:107-125; pkg:src/components/MSelect.vue:330-370).
- `mode="modal"`: a scrim and a 28px-corner dialog with the label (or `placeholder`) as title, a close button, and
  radio-style rows (source: pkg:src/components/MSelect.vue:373-430).
- `SelectOption`: `label` (text shown), `value` (any type), `disabled` (shown dimmed and not selectable)
  (source: pkg:src/components/MSelect.vue:20-24; pkg:src/components/MSelect.vue:137-142).

## Behavior

- **Value matching** uses `===`, and for objects a `JSON.stringify` comparison, so equal-looking objects match
  (source: pkg:src/components/MSelect.vue:95-99). `null`, `undefined` and the empty string count as "no value"; `0` and
  `false` are real values (source: pkg:src/components/MSelect.vue:101).
- **v-model** emits the option's `value` on selection; the clear button (`clearable`) emits `null`
  (source: pkg:src/components/MSelect.vue:137-142; pkg:src/components/MSelect.vue:296; lib@ed784d6:CHANGELOG.md:292).
- **Opening**: click, Enter or Space on the trigger toggles it; clicking outside or Escape closes it
  (source: pkg:src/components/MSelect.vue:127-135; pkg:src/components/MSelect.vue:144-147; pkg:src/components/MSelect.vue:155-163).
- **Arrow keys while open change the value immediately**: ArrowDown and ArrowUp emit the next or previous enabled option
  and wrap around; they do not just move a highlight, and Enter then closes the list (source: pkg:src/components/MSelect.vue:164-176).
  There is no Home, End or type-ahead (source: pkg:src/components/MSelect.vue:155-177).
- **Escape stack**: Escape that closes the list stops the event so a dialog around the select stays open; the modal mode
  joins the library's Escape stack (source: pkg:src/components/MSelect.vue:156-162; pkg:src/components/MSelect.vue:181; lib@ed784d6:CHANGELOG.md:564).
- **The docked list follows its field**: `useFollowAnchor` re-places the panel on capture-phase `scroll` (outside the panel), `resize`, `visualViewport` changes and a `ResizeObserver` on the field, once per animation frame. It closes only when the field itself is scrolled out of view or hidden by a clipping ancestor, or is disconnected (and then blurs the focused element inside it). Page scroll alone does not close it (source: pkg:src/components/MSelect.vue:183; pkg:src/composables/_useFollowAnchor.ts:8-97).
- **Position**: below the field (fixed, `rect.bottom + 4`), or above when there is less than the list height (at most 240px) below and more above; width equals the field. It is recomputed by the follow-anchor logic above (source: pkg:src/components/MSelect.vue:147-158).
- **Modal** locks page scroll while open (a counted lock shared by all modal surfaces) (source: pkg:src/components/MSelect.vue:179; lib@ed784d6:CHANGELOG.md:648).
- **Empty `options`** shows `noResultsText`, defaulting to the locale key `noResults` (source: pkg:src/components/MSelect.vue:105; pkg:src/components/MSelect.vue:364-369).
- **Attributes**: the root is a fragment (field plus a teleport), so the component forwards `class`, `style` and other
  attributes to the field `<div>` (source: pkg:src/components/MSelect.vue:26-28; pkg:src/components/MSelect.vue:244; lib@ed784d6:CHANGELOG.md:971).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`; the component emits `blur` when focus leaves the field (and the docked list is closed: the check is skipped while `open` is true) and exposes `validate()` / `resetValidation()`. `name` is **not** rendered into the DOM: the trigger is a `<div role="combobox">`, so there is no native `<select>` / form value and no native form submission; `name` only registers the field in `MForm` (source: pkg:src/components/MSelect.vue:92-105; pkg:src/components/MSelect.vue:278-281; pkg:src/components/MSelect.vue:305-324).
- The `blur` event takes no payload here (unlike `MTextField`, whose `blur` carries the `FocusEvent`) (source: pkg:src/components/MSelect.vue:89).
- The docked list closes on `mousedown` outside the field and panel (document listener), not on `click` (source: pkg:src/components/MSelect.vue:177-180; pkg:src/components/MSelect.vue:215-220).

## Styling

- Field and panel use M3 tokens (`surface-container-highest`, `surface-container`, `secondary-container`, `primary`,
  `error`, scrim at 32%) inside the component (source: pkg:src/components/MSelect.vue:197-240; pkg:src/components/MSelect.vue:336-352; pkg:src/components/MSelect.vue:377).
- Size the field with a class on the component (`class="w-64"` is forwarded to the root `<div class="flex flex-col gap-1">`, which also holds the hint/error `<p>`). The root is block-level, so in normal block flow it fills the parent; as an item of a flex row its width follows the content, including the selected label's length, until you give it `w-*` or `flex-1 min-w-0`. The trigger is `flex w-full min-w-0` and the selected text is `truncate`d, so a long label is cut with an ellipsis (and gets a `title` on hover) instead of growing the field (source: pkg:src/components/MSelect.vue:228; pkg:src/components/MSelect.vue:285; pkg:src/components/MSelect.vue:325; pkg:src/composables/_fieldLayout.ts:37).
- The docked panel sits at `z-500` and the modal at `z-50`, the same level as `MDialog`, so check stacking when
  opening a modal select over another overlay (inferred from source: pkg:src/components/MSelect.vue:336; pkg:src/components/MSelect.vue:377).
- `fieldBg` fixes the outlined label cut-out on unusual backgrounds (source: pkg:src/components/MSelect.vue:58-61).

## Accessibility

- The trigger is `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` when open,
  `aria-labelledby` from the label, `aria-required`, `aria-invalid` and `aria-disabled`; it is focusable (tabindex 0)
  (source: pkg:src/components/MSelect.vue:264-275; lib@ed784d6:CHANGELOG.md:616).
- The list is `role="listbox"` of `role="option"` with `aria-selected` and `aria-disabled`; the modal is a labelled
  `role="dialog"` with `aria-modal` (source: pkg:src/components/MSelect.vue:332-345; pkg:src/components/MSelect.vue:380-402).
- `aria-activedescendant` points at the selected option, not at a highlighted one (source: pkg:src/components/MSelect.vue:271).
- Focus from the keyboard shows the M3 focused field (2dp primary indicator) instead of the browser outline
  (source: pkg:src/components/MSelect.vue:86-89; lib@ed784d6:CHANGELOG.md:617).
- Clear and close buttons are named from the locale keys `clear` and `close` (source: pkg:src/components/MSelect.vue:292; pkg:src/components/MSelect.vue:389).
- The error text is a `<p role="alert">` and the trigger has `aria-describedby` to the error or hint `<p>`; the hint `<p>` has no role (source: pkg:src/components/MSelect.vue:309; pkg:src/components/MSelect.vue:358-359).

## SSR / Nuxt

The closed field renders on the server; the panel and modal sit behind `v-if` inside a `Teleport to="body"` and are only
rendered after the user opens them. Its document and scroll listeners are added after mount (source: pkg:src/components/MSelect.vue:185-188;
pkg:src/components/MSelect.vue:321-331). Auto-imported in Nuxt as `<MSelect>`.
- Ids (`id`, `-label`, `-list`, `-opt-N`) derive from `useId()`, stable across server and client. The field `<div>` gets an inline `--field-bg` style for the outlined variant that is `var(--color-surface)` on the server and refined after mount (source: pkg:src/components/MSelect.vue:111-122; pkg:src/components/MSelect.vue:290).
- `modalOpen` / `open` start false and are changed only by user events, so the Teleport is empty during hydration; the component is a fragment (field root + Teleport) with `inheritAttrs: false`. Since 1.11.0 `class`, `style` and `data-*` go on the field root and every other attribute (`id`, `aria-*`, native listeners) on the `role="combobox"` trigger; the component's own `id`, `role`, `tabindex` and ARIA state win over yours, and your `aria-describedby` is merged (source: pkg:src/components/MSelect.vue:31; pkg:src/components/MSelect.vue:112-117; pkg:src/components/MSelect.vue:285; pkg:src/components/MSelect.vue:304-312; pkg:src/composables/_splitAttrs.ts:3-11).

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
  pkg:src/components/MSelect.vue:38-39; pkg:src/components/MSelect.vue:282; pkg:src/components/MSelect.vue:388).
- Arrow keys commit the value as you move, so an `@update:model-value` handler with side effects (a request, a
  navigation) runs for every step; apply the choice on a button or on closing (source: pkg:src/components/MSelect.vue:164-176).
- A model value that is not in `options` still counts as set (the label floats) but shows an empty text; reset it when
  the list changes (inferred from source: pkg:src/components/MSelect.vue:101-104; pkg:src/components/MSelect.vue:282).
- The docked panel is `position: fixed` and re-placed on scroll, but is closed when the field scrolls out of its scroll container; on phones `mode="modal"` is still the more comfortable choice (source: pkg:src/composables/_useFollowAnchor.ts:8-60).
- Only `null`, `undefined` and `''` read as "no value" (the field shows no text and its label stays down); `0` and `false`
  are real values. An option whose value is `''` can be chosen and gets its check mark in the list, but the field then
  looks empty, so do not use `''` for a real choice (source: pkg:src/components/MSelect.vue:83; pkg:src/components/MSelect.vue:101;
  pkg:src/components/MSelect.vue:282).
- Options with equal object content are indistinguishable (JSON comparison): give each object a unique field
  (source: pkg:src/components/MSelect.vue:95-99).
- The option key is the array index; reordering a list while it is open can reuse the wrong row (inferred from source:
  pkg:src/components/MSelect.vue:342).
- Before 1.4.1 the clear button emitted `undefined`; it now emits `null` (source: lib@ed784d6:CHANGELOG.md:292).
- The modal list shows no search field and the docked list is capped at `max-h-60` (240px) and scrolls; for long lists use `MAutocomplete`. The `placeholder` prop is the dialog title fallback only (source: pkg:src/components/MSelect.vue:378; pkg:src/components/MSelect.vue:430).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mselect
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MSelect.vue
- Used by example apps: automations, circuits, floor, maxflow, photo, roadmap, shifts, store, travel.
