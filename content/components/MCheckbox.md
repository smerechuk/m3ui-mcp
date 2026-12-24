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
keywords: [checkbox, check box, tick, select all, indeterminate, mixed, consent, terms]
sources:
  - "pkg:src/components/MCheckbox.vue:1-207"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1522"
  - "lib@cdd6293:CHANGELOG.md:1650-1651"
  - "lib@cdd6293:CHANGELOG.md:1706-1710"
  - "docs@e5c48b9:src/pages/components/inputs/MCheckbox.vue"
  - "https://m3.material.io/components/checkbox"
  - "pkg:src/composables/_useFieldValidation.ts:200"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

A boolean checkbox with a checked, an indeterminate and a disabled state, four color roles and a label (prop or slot),
built on a native `<input type="checkbox">` hidden inside a wrapping `<label>`.

## Usage

### When to use

- Zero or more independent yes/no choices, or one agreement that is applied on save (consent, "select this row").
- Row selection in lists and tables: use `ariaLabel` when there is no visible text (source: pkg:src/components/MCheckbox.vue:107; lib@cdd6293:CHANGELOG.md:1522).
- "Select all" over a list, with `indeterminate` for the partial state.

### When not to use

- A setting that takes effect immediately: use `MSwitch`.
- Exactly one choice out of several: use `MRadioGroup` (or `MSegmentedButton`, `MSelect` for long lists).
- Filtering by tags: `MChip` is the M3 pattern.
- M3 guidance: https://m3.material.io/components/checkbox

## Anatomy and variants

- An 18px box with a 2px border and a check (or `remove` icon when `indeterminate`) inside a 40px circular state layer
  (source: pkg:src/components/MCheckbox.vue:84; pkg:src/components/MCheckbox.vue:175-195). The label sits next to it in `text-body-large` (source: pkg:src/components/MCheckbox.vue:199-205).
- `description` (since 1.11.0): a second line under the label in `text-body-medium text-on-surface-variant`, linked to the input with `aria-describedby`; the box then aligns to the top (source: pkg:src/components/MCheckbox.vue:32-33; pkg:src/components/MCheckbox.vue:96; pkg:src/components/MCheckbox.vue:286-294; lib@cdd6293:CHANGELOG.md:696).
- `color`: `primary` (default), `secondary`, `tertiary`, `error`. Only primary and error exist in M3's tokens; the other
  two are a library extension (source: pkg:src/components/MCheckbox.vue:40-49).
- States: unchecked, checked, indeterminate, disabled. Indeterminate wins over `modelValue` for the icon: it shows `remove`
  and the checked colors (source: pkg:src/components/MCheckbox.vue:164; pkg:src/components/MCheckbox.vue:180-185).

## Behavior

- **v-model**: the input's `change` emits `update:modelValue` with `!modelValue`; the component holds no state of its own
  (source: pkg:src/components/MCheckbox.vue:102-109). Without a parent that updates `modelValue`, nothing visibly changes.
- **Indeterminate is display only.** The prop never changes by itself, and clicking an indeterminate checkbox emits the
  inverse of `modelValue`, not "checked" (source: pkg:src/components/MCheckbox.vue:108; pkg:src/components/MCheckbox.vue:185). The parent owns the rule
  (typically: indeterminate when some but not all rows are selected).
- **Label**: `label` or the default slot; the slot replaces the prop (source: pkg:src/components/MCheckbox.vue:199-205).
  Because the input is inside a `<label>`, clicking the text toggles it.
- **Keyboard**: Tab focuses the native input; Space toggles (native checkbox behavior, inferred from source: pkg:src/components/MCheckbox.vue:102-109).
  A 2px secondary-colored focus ring shows for keyboard focus only (source: pkg:src/components/MCheckbox.vue:166-169).
- **Hover/press**: 8% hover / 10% press and keyboard focus state layer (12% pressed before 1.10.0), plus a centered press ripple since 1.10.0, driven by `group-hover`/`group-active` on the label, so hovering the text counts too (source: pkg:src/components/MCheckbox.vue:118-165; lib@cdd6293:CHANGELOG.md:1677).
- **Disabled**: the native input is disabled, the state layer and focus ring are not rendered, colors drop to
  `on-surface` at 38% (source: pkg:src/components/MCheckbox.vue:106; pkg:src/components/MCheckbox.vue:118; pkg:src/components/MCheckbox.vue:167; pkg:src/components/MCheckbox.vue:176-181).
- **Attributes** (since 1.11.0): `class`, `style` and `data-*` go on the root `<label>`; everything else (`id`, `aria-label`, `aria-describedby`, `form`, native listeners) on the `<input type="checkbox">`, with your `aria-describedby` merged with the description and error ids (source: pkg:src/components/MCheckbox.vue:20; pkg:src/components/MCheckbox.vue:93-96; pkg:src/components/MCheckbox.vue:176; pkg:src/components/MCheckbox.vue:209).
- Form props: `name` and `required` are passed to the native `<input type="checkbox">` (and `required` adds a red asterisk after the label), but there is no `value` prop, so a native form post sends `on` when checked. Bind state with v-model (source: pkg:src/components/MCheckbox.vue:208-223; pkg:src/components/MCheckbox.vue:292).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `error` (boolean or message) and `errorLabel`. `required` means the box must be checked, and only works with `rules` or inside `MForm`. The message is a `<span role="alert">` inside the label under the text (the box moves to the text's first line), linked by `aria-describedby`; the input has `aria-invalid`. Events: `update:modelValue` and `blur` (with the `FocusEvent`). `validate()` and `resetValidation()` are exposed (source: pkg:src/components/MCheckbox.vue:22-90; pkg:src/components/MCheckbox.vue:179; pkg:src/components/MCheckbox.vue:219-222; pkg:src/components/MCheckbox.vue:286-296).

## Styling

- Colors come from M3 roles through Tailwind utilities: `border-primary bg-primary text-on-primary` when checked,
  `border-on-surface-variant` when not, `bg-on-surface` state layer (source: pkg:src/components/MCheckbox.vue:44-69; pkg:src/components/MCheckbox.vue:178-182).
  Change the role through `color`, or retheme globally through the palette (`useColorPalette`, in Nuxt `useM3ColorPalette`), not with per-instance classes.
- The 40px circle uses a negative margin of 11px so the visible 18px box lines up with neighbors; do not add padding around
  the component to "fix" alignment (source: pkg:src/components/MCheckbox.vue:80-84).
- Text size is fixed to `text-body-large`; use the slot for custom label content.
- Layout contract: the root is `<label class="group inline-flex gap-2 select-none">`, content-wide, `items-center` (or `items-start` while an error message or, since 1.11.0, a `description` shows). The 40px state-layer span has `-m-[11px] shrink-0`, so the label's box is visually 18px but the hover/ripple circle overhangs by 11px on every side, and neighbouring elements need at least that much space or the circle overlaps them. The text is `<span class="flex flex-col">` with no `truncate`/`nowrap`: a long label wraps onto several lines next to the box, which stays `shrink-0` (source: pkg:src/components/MCheckbox.vue:176-197; pkg:src/components/MCheckbox.vue:286-296).

## Accessibility

- The input is a real checkbox, labelled by the wrapping `<label>` (text or slot). With no visible text set `ariaLabel`;
  it is written to the input's `aria-label` (source: pkg:src/components/MCheckbox.vue:107).
- The input is visually hidden (`sr-only`) but focusable. It stays inside the relative span on purpose: a hoisted
  input made the browser scroll a distant ancestor to the extreme on click (source: pkg:src/components/MCheckbox.vue:86-101; lib@cdd6293:CHANGELOG.md:1651).
- Indeterminate is not exposed to assistive technology: the input receives neither `indeterminate` nor `aria-checked="mixed"`,
  so a screen reader reads "not checked" (inferred from source: pkg:src/components/MCheckbox.vue:102-108). Add a text
  summary ("3 of 10 selected") next to a select-all box.
- Touch target is the 40px circle plus the label text; M3 asks for 48px (source: pkg:src/components/MCheckbox.vue:84). For
  phone lists make the whole row the target (`MListItem` with the checkbox in a slot).
- No `M3Locale` keys are used by this component (inferred from source: pkg:src/components/MCheckbox.vue:1-207).

## SSR / Nuxt

- Renders the same on the server and the client: no browser APIs during setup. The only generated id is the error message id from `useId()`, which is stable in Nuxt; validation runs in `onMounted`, so no error appears in the server HTML (source: pkg:src/components/MCheckbox.vue:74-87; pkg:src/composables/_useFieldValidation.ts:96; pkg:src/composables/_useFieldValidation.ts:200).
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
  <MCheckbox v-model="accepted" label="I accept the terms" />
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
    <MCheckbox v-model="notifyEmail" label="Email notifications" />
    <MCheckbox v-model="notifySms" color="tertiary" label="Text message notifications" />
    <MCheckbox v-model="destructive" color="error">
      Also delete the history <strong>permanently</strong>
    </MCheckbox>
    <MCheckbox :model-value="false" disabled label="Not available on this plan" />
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
  { id: 'a', label: 'Item A' },
  { id: 'b', label: 'Item B' },
  { id: 'c', label: 'Item C' },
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
      label="Select all"
      @update:model-value="toggleAll"
    />
    <p class="text-body-small text-on-surface-variant">Selected {{ selected.length }} of {{ items.length }}</p>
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
  <MCheckbox v-model="picked" :aria-label="`Select: ${rowLabel}`" />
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
  "all selected" flag (source: pkg:src/components/MCheckbox.vue:108).
- `indeterminate` is not announced to screen readers (see Accessibility); say it in text.
- Passing a non-boolean to `modelValue` (for example `undefined` from an unset field) renders unchecked and the next
  click emits `true`; coerce with `!!value` or give the ref a default (inferred from source: pkg:src/components/MCheckbox.vue:106; pkg:src/components/MCheckbox.vue:108).
- `label` is ignored when the default slot is filled (source: pkg:src/components/MCheckbox.vue:204).
- Do not nest an interactive element (link, button) inside the label slot: a click on it also toggles the checkbox,
  because the whole `<label>` is the click target (inferred from source: pkg:src/components/MCheckbox.vue:75).
- Since 0.8.0 the touch and state-layer size is 40px, not the 48px it had in 0.7.1 (source: lib@cdd6293:CHANGELOG.md:1650).
- `modelValue` is a required `boolean`, not an array: for a group of values bind one `MCheckbox` per item (the library has no checkbox-group); `undefined` renders as unchecked but `null` is a type error (source: pkg:src/components/MCheckbox.vue:25).
- `disabled` is read as `disabled || form disabled` (an `MForm` with `disabled` disables the checkbox) (source: pkg:src/composables/_useFieldValidation.ts:98).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mcheckbox
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MCheckbox.vue
- Used by example apps: mail, flick, recipes, store (selection in lists, share dialog, filters).
