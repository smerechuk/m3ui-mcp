---
name: MCheckbox
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Checkbox"
  url: "https://m3.material.io/components/checkbox"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCheckbox }
related: [MSwitch, MRadioGroup, MListItem, MChip]
keywords: [checkbox, check box, tick, select all, indeterminate, mixed, consent, terms, pole wyboru, zaznaczenie, zaznacz wszystko, częściowo zaznaczony, zgoda, regulamin, wiersz tabeli]
sources:
  - "pkg:src/components/MCheckbox.vue:1-122"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:667"
  - "lib@9a05736:CHANGELOG.md:795-796"
  - "lib@9a05736:CHANGELOG.md:851-855"
  - "docs@51b7fdc:src/pages/components/inputs/MCheckbox.vue"
  - "https://m3.material.io/components/checkbox"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "source-read" }
---

## Summary

A boolean checkbox with a checked, an indeterminate and a disabled state, four color roles and a label (prop or slot),
built on a native `<input type="checkbox">` hidden inside a wrapping `<label>`.

## Usage

### When to use

- Zero or more independent yes/no choices, or one agreement that is applied on save (consent, "select this row").
- Row selection in lists and tables: use `ariaLabel` when there is no visible text (source: pkg:src/components/MCheckbox.vue:76; lib@9a05736:CHANGELOG.md:667).
- "Select all" over a list, with `indeterminate` for the partial state.

### When not to use

- A setting that takes effect immediately: use `MSwitch`.
- Exactly one choice out of several: use `MRadioGroup` (or `MSegmentedButton`, `MSelect` for long lists).
- Filtering by tags: `MChip` is the M3 pattern.
- M3 guidance: https://m3.material.io/components/checkbox

## Anatomy and variants

- An 18px box with a 2px border and a check (or `remove` icon when `indeterminate`) inside a 40px circular state layer
  (source: pkg:src/components/MCheckbox.vue:60; pkg:src/components/MCheckbox.vue:98-111). The label sits next to it in `text-body-large` (source: pkg:src/components/MCheckbox.vue:114-120).
- `color`: `primary` (default), `secondary`, `tertiary`, `error`. Only primary and error exist in M3's tokens; the other
  two are a library extension (source: pkg:src/components/MCheckbox.vue:30-39).
- States: unchecked, checked, indeterminate, disabled. Indeterminate wins over `modelValue` for the icon: it shows `remove`
  and the checked colors (source: pkg:src/components/MCheckbox.vue:90; pkg:src/components/MCheckbox.vue:102-107).

## Behavior

- **v-model**: the input's `change` emits `update:modelValue` with `!modelValue`; the component holds no state of its own
  (source: pkg:src/components/MCheckbox.vue:71-78). Without a parent that updates `modelValue`, nothing visibly changes.
- **Indeterminate is display only.** The prop never changes by itself, and clicking an indeterminate checkbox emits the
  inverse of `modelValue`, not "checked" (source: pkg:src/components/MCheckbox.vue:77; pkg:src/components/MCheckbox.vue:107). The parent owns the rule
  (typically: indeterminate when some but not all rows are selected).
- **Label**: `label` or the default slot; the slot replaces the prop (source: pkg:src/components/MCheckbox.vue:114-120).
  Because the input is inside a `<label>`, clicking the text toggles it.
- **Keyboard**: Tab focuses the native input; Space toggles (native checkbox behavior, inferred from source: pkg:src/components/MCheckbox.vue:71-78).
  A 2px secondary-colored focus ring shows for keyboard focus only (source: pkg:src/components/MCheckbox.vue:92-95).
- **Hover/press**: 8% / 12% state layer driven by `group-hover`/`group-active` on the label, so hovering the text counts too (source: pkg:src/components/MCheckbox.vue:87-91; lib@9a05736:CHANGELOG.md:822).
- **Disabled**: the native input is disabled, the state layer and focus ring are not rendered, colors drop to
  `on-surface` at 38% (source: pkg:src/components/MCheckbox.vue:75; pkg:src/components/MCheckbox.vue:87; pkg:src/components/MCheckbox.vue:93; pkg:src/components/MCheckbox.vue:99-103).
- **Attributes**: the root is a single `<label>`, so `class`/`style` land on it and not on the input (inferred from source: pkg:src/components/MCheckbox.vue:51).
- No `name`, `value` or `required` props: it is not meant for native form submission, bind state with v-model
  (source: pkg:dist/api.json).

## Styling

- Colors come from M3 roles through Tailwind utilities: `border-primary bg-primary text-on-primary` when checked,
  `border-on-surface-variant` when not, `bg-on-surface` state layer (source: pkg:src/components/MCheckbox.vue:34-47; pkg:src/components/MCheckbox.vue:100-104).
  Change the role through `color`, or retheme globally through the palette (`useColorPalette`, in Nuxt `useM3ColorPalette`), not with per-instance classes.
- The 40px circle uses a negative margin of 11px so the visible 18px box lines up with neighbors; do not add padding around
  the component to "fix" alignment (source: pkg:src/components/MCheckbox.vue:56-60).
- Text size is fixed to `text-body-large`; use the slot for custom label content.

## Accessibility

- The input is a real checkbox, labelled by the wrapping `<label>` (text or slot). With no visible text set `ariaLabel`;
  it is written to the input's `aria-label` (source: pkg:src/components/MCheckbox.vue:76).
- The input is visually hidden (`sr-only`) but focusable. It stays inside the relative span on purpose: a hoisted
  input made the browser scroll a distant ancestor to the extreme on click (source: pkg:src/components/MCheckbox.vue:62-70; lib@9a05736:CHANGELOG.md:796).
- Indeterminate is not exposed to assistive technology: the input receives neither `indeterminate` nor `aria-checked="mixed"`,
  so a screen reader reads "not checked" (inferred from source: pkg:src/components/MCheckbox.vue:71-77). Add a text
  summary ("3 z 10 zaznaczonych") next to a select-all box.
- Touch target is the 40px circle plus the label text; M3 asks for 48px (source: pkg:src/components/MCheckbox.vue:60). For
  phone lists make the whole row the target (`MListItem` with the checkbox in a slot).
- No `M3Locale` keys are used by this component (inferred from source: pkg:src/components/MCheckbox.vue:1-122).

## SSR / Nuxt

- Renders the same on the server and the client: no mounted hook, no browser APIs, no generated ids (source: pkg:src/components/MCheckbox.vue:8-48).
- Nuxt: auto-registered as `<MCheckbox>` by `@m3ui-vue/nuxt` (all components from `api.json`, same name).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const accepted = ref(false)
</script>

<template>
  <MCheckbox v-model="accepted" label="Akceptuję regulamin" />
</template>
```

### Typical: colors, disabled and a rich label

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const notifyEmail = ref(true)
const notifySms = ref(false)
const destructive = ref(false)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MCheckbox v-model="notifyEmail" label="Powiadomienia e-mail" />
    <MCheckbox v-model="notifySms" color="tertiary" label="Powiadomienia SMS" />
    <MCheckbox v-model="destructive" color="error">
      Usuń także historię <strong>bezpowrotnie</strong>
    </MCheckbox>
    <MCheckbox :model-value="false" disabled label="Niedostępne w tym planie" />
  </div>
</template>
```

### Advanced: select all with indeterminate

The parent derives `indeterminate` and `modelValue` from the selection; the component only reports clicks.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 'a', label: 'Pozycja A' },
  { id: 'b', label: 'Pozycja B' },
  { id: 'c', label: 'Pozycja C' },
]
const selected = ref<string[]>([])

const allSelected = computed(() => selected.value.length === items.length)
const someSelected = computed(() => selected.value.length > 0 && !allSelected.value)

function toggleAll(value: boolean) {
  selected.value = value ? items.map(i => i.id) : []
}
function toggleOne(id: string, value: boolean) {
  selected.value = value ? [...selected.value, id] : selected.value.filter(x => x !== id)
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <MCheckbox
      :model-value="allSelected"
      :indeterminate="someSelected"
      label="Zaznacz wszystkie"
      @update:model-value="toggleAll"
    />
    <p class="text-body-small text-on-surface-variant">Zaznaczono {{ selected.length }} z {{ items.length }}</p>
    <MCheckbox
      v-for="item in items"
      :key="item.id"
      :model-value="selected.includes(item.id)"
      :label="item.label"
      @update:model-value="toggleOne(item.id, $event)"
    />
  </div>
</template>
```

### Nuxt: row checkbox without visible text

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ rowLabel: string }>()
const picked = defineModel<boolean>({ default: false })
</script>

<template>
  <MCheckbox v-model="picked" :aria-label="`Zaznacz: ${rowLabel}`" />
</template>
```

### Scenario: pick list on a phone

Whole-row target; the checkbox is decorative-sized, the row carries the name. The parent passes real rows, the component
holds no sample data.

```vue
<!-- nuxt -->
<script setup lang="ts">
interface PickRow { id: string; name: string }

defineProps<{ rows: PickRow[] }>()
const picked = defineModel<string[]>({ default: () => [] })

function toggle(id: string, value: boolean) {
  picked.value = value ? [...picked.value, id] : picked.value.filter(x => x !== id)
}
</script>

<template>
  <ul class="flex flex-col">
    <li v-for="row in rows" :key="row.id" class="min-h-14 flex items-center">
      <MCheckbox
        class="w-full py-3"
        :model-value="picked.includes(row.id)"
        :label="row.name"
        @update:model-value="toggle(row.id, $event)"
      />
    </li>
  </ul>
</template>
```

## Pitfalls

- Clicking an indeterminate checkbox sets the model to `!modelValue`. If your "select all" reads `modelValue === false`
  while partially selected, the first click selects everything, which is usually right, but make sure `modelValue` is the
  "all selected" flag (source: pkg:src/components/MCheckbox.vue:77).
- `indeterminate` is not announced to screen readers (see Accessibility); say it in text.
- Passing a non-boolean to `modelValue` (for example `undefined` from an unset field) renders unchecked and the next
  click emits `true`; coerce with `!!value` or give the ref a default (inferred from source: pkg:src/components/MCheckbox.vue:75; pkg:src/components/MCheckbox.vue:77).
- `label` is ignored when the default slot is filled (source: pkg:src/components/MCheckbox.vue:119).
- Do not nest an interactive element (link, button) inside the label slot: a click on it also toggles the checkbox,
  because the whole `<label>` is the click target (inferred from source: pkg:src/components/MCheckbox.vue:51).
- Since 0.8.0 the touch and state-layer size is 40px, not the 48px it had in 0.7.1 (source: lib@9a05736:CHANGELOG.md:795).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mcheckbox
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MCheckbox.vue
- Used by example apps: mail, flick, recipes, store (selection in lists, share dialog, filters).
