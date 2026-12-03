---
name: MSegmentedButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Segmented buttons"
  url: "https://m3.material.io/components/segmented-buttons/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSegmentedButton }
related: [MButtonGroup, MToggleButton, MTabs, MChip]
keywords: [segmented button, segmented control, button group, view switch, filter switch, single select, multi select, choice, przycisk segmentowy, segmenty, przełącznik widoku, filtr, wybór jednokrotny, wybór wielokrotny, opcje]
sources:
  - "pkg:src/components/MSegmentedButton.vue:1-8"
  - "pkg:src/components/MSegmentedButton.vue:10-50"
  - "pkg:src/components/MSegmentedButton.vue:52-93"
  - "pkg:src/__tests__/MSegmentedButton.test.ts:5-9"
  - "pkg:src/directives/vFocusRing.ts:35-40"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:437"
  - "lib@5999b7c:CHANGELOG.md:484"
  - "lib@5999b7c:CHANGELOG.md:943"
  - "material-web@875a8b6:labs/segmentedbuttonset/internal/segmented-button-set.ts:104-107"
  - "https://m3.material.io/components/segmented-buttons/overview"
  - "https://m3.material.io/components/button-groups/overview"
  - "docs@b784151:src/pages/components/buttons/MSegmentedButton.vue"
  - "pkg:src/composables/_useFieldValidation.ts:51-62"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MSegmentedButton` is a row of joined, outlined segments for choosing one or several options out of a small set, driven by an `options` array and a `v-model` (a value, or an array with `multiSelect`) (source: pkg:src/components/MSegmentedButton.vue:10-50).

## Usage

### When to use

- A view or filter switch with two to five short options: day, week, month; all, to pick, to pack (source: https://m3.material.io/components/segmented-buttons/overview).
- Multi-choice filters that should stay visible, with `multiSelect`.
- Dense toolbars and forms where the Expressive `MButtonGroup` would be too large or too playful.

### When not to use

- For the M3 Expressive look (rounded, springy, pill selection, bigger touch targets), use `MButtonGroup` in its connected variant: M3 Expressive lists connected button groups as the successor of segmented buttons (source: https://m3.material.io/components/button-groups/overview).
- Switching between content panels: `MTabs`. A single on/off choice: `MToggleButton` or `MSwitch`.
- Many options or long labels: `MSelect`, or `MChip` filter chips.
- Values that are not strings or numbers: the option `value` type is limited to `string | number` here; `MButtonGroup` accepts any value (source: pkg:src/components/MSegmentedButton.vue:2-6; pkg:src/components/MSegmentedButton.vue:10).

## Anatomy and variants

- Root: an inline-flex `div` with `role="group"`, a full-pill outline (`border-outline`) and clipped overflow; each option is a `<button>` separated by a left border (source: pkg:src/components/MSegmentedButton.vue:53-64).
- Option (`SegmentedOption`): `value`, `label` (required), optional `icon` and `disabled` (source: pkg:src/components/MSegmentedButton.vue:1-8).
- A selected segment shows a check icon in place of its own icon (18px), on a `primary-container` background by default; `color` (`primary`, `secondary`, `tertiary`) switches the selected container and label role (source: pkg:src/components/MSegmentedButton.vue:66-78; pkg:src/components/MSegmentedButton.vue:83-90).
- `density`: `default` is 40px high with `px-6`, `comfortable` 40px with `px-4`, `compact` 32px with `px-3`. There is no `size` prop (source: pkg:src/components/MSegmentedButton.vue:63).
- Segments `grow`, so a stretched group (a flex column, `w-full`) shares the width equally (source: pkg:src/components/MSegmentedButton.vue:61; pkg:src/__tests__/MSegmentedButton.test.ts:5-9; lib@5999b7c:CHANGELOG.md:437).

## Behavior

- Single select (default): a click emits `update:modelValue` with the option's `value`, including when that option is already selected, so the selection cannot be cleared by clicking it again (source: pkg:src/components/MSegmentedButton.vue:38-49).
- `multiSelect`: a click adds or removes the value in a copy of the array and emits it; there is no "at least one" rule (source: pkg:src/components/MSegmentedButton.vue:40-46).
- Disabled options do nothing when clicked and have their label at 38% on-surface and a fainter divider (source: pkg:src/components/MSegmentedButton.vue:39; pkg:src/components/MSegmentedButton.vue:64; pkg:src/components/MSegmentedButton.vue:71-72; lib@5999b7c:CHANGELOG.md:943).
- `v-model` is typed after the options' values (`string` or `number`, or an array of them with `multiSelect`) (source: pkg:src/components/MSegmentedButton.vue:10; lib@5999b7c:CHANGELOG.md:484).
- Hover and press use an 8% hover and 10% press state-layer overlay in the content color (12% pressed before 1.10.0); since 1.10.0 a press ripple as well, and still no shape morph (source: pkg:src/components/MSegmentedButton.vue:61).
- Validation (added after the 1.x card was written): `required`, `rules`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message) and `errorLabel`. `useFieldValidation` runs the rules on mount (client only) but shows the message only after the group loses focus (`focusout` leaves the group, checked in a `setTimeout`), after `validate()`, or on each change with `validateOn="input"`. The group emits `blur` then. `validate()` and `resetValidation()` are exposed (source: pkg:src/components/MSegmentedButton.vue:23-82; pkg:src/composables/_useFieldValidation.ts:51-62; pkg:src/composables/_useFieldValidation.ts:93-211).
- `required` adds a rule only when the group sits in an `MForm` or has its own `rules`; standalone with `required` and no rules it validates nothing (source: pkg:src/composables/_useFieldValidation.ts:114).
- With `multiSelect`, `required` means a non-empty array; a single-select value of `'`/`null` counts as empty by the shared `isEmpty` (source: pkg:src/composables/_useFieldValidation.ts:105-117).
- Inside `MForm` the field registers on mount under `name`, so `name` is needed for schema errors, `values` and external errors (source: pkg:src/composables/_useFieldValidation.ts:251-268).

## Styling

- Colors come from roles; choose with `color`, and `density` for height. The outline uses `border-outline`, the dividers `border-outline` (12% when the option is disabled) (source: pkg:src/components/MSegmentedButton.vue:54; pkg:src/components/MSegmentedButton.vue:64).
- Segments are not independently stylable; to change the look globally, change theme tokens rather than overriding classes.
- `class` and other attributes fall through to the root `div`, so `w-full`, `aria-label` and `data-*` land on the group (inferred from source: pkg:src/components/MSegmentedButton.vue:52-56).
- Layout contract: the root is `inline-flex overflow-hidden rounded-full border border-outline`, content-wide by default. Each segment is `inline-flex grow items-center justify-center` with a fixed height (`h-10`, or `h-8` for `density="compact"`) and horizontal padding (`px-6` default, `px-4` comfortable, `px-3` compact), and has **no** `whitespace-nowrap`, `shrink-0` or `truncate`. In a narrow parent the segments shrink and a long Polish label wraps to a second line that the fixed height and the root's `overflow-hidden` clip. Use short labels or `density="compact"` and let the group scroll or stack on phones (source: pkg:src/components/MSegmentedButton.vue:103-119).
- The component renders a fragment: the group `div` plus, only while there is an error message, a `<p role="alert" class="mt-1 text-body-small text-error">` sibling directly after it. `inheritAttrs` is off and `$attrs` is bound to the `div`, so `class` goes to the group, not to a wrapper that would include the message (source: pkg:src/components/MSegmentedButton.vue:51; pkg:src/components/MSegmentedButton.vue:103-111; pkg:src/components/MSegmentedButton.vue:150).

## Accessibility

- The group is `role="group"`; each segment is a native button with `aria-pressed` (also in single select, so a screen reader announces "pressed" rather than "selected") (source: pkg:src/components/MSegmentedButton.vue:55; pkg:src/components/MSegmentedButton.vue:80; material-web@875a8b6:labs/segmentedbuttonset/internal/segmented-button-set.ts:104-107).
- Give the group an accessible name with `aria-label` (it falls through to the root): the component does not set one (inferred from source: pkg:src/components/MSegmentedButton.vue:52-56).
- Every segment is its own Tab stop; there is no arrow-key navigation (inferred from source: pkg:src/components/MSegmentedButton.vue:57-91).
- The buttons carry `outline-none` and no focus style, so **keyboard focus is invisible**. Add `v-focus-ring` with `within` and `inset` on the group to draw a ring inside the clipped container (inferred from source: pkg:src/components/MSegmentedButton.vue:54; pkg:src/components/MSegmentedButton.vue:61; pkg:src/directives/vFocusRing.ts:35-40).
- Height is 40px (32px compact), below the 48dp M3 touch target, with no invisible padding: on phones in use with gloves prefer `MButtonGroup size="md"` (inferred from source: pkg:src/components/MSegmentedButton.vue:63).

## SSR / Nuxt

- Auto-imported as `<MSegmentedButton>`. Pure template, no spring or browser API: server and client markup match (source: pkg:src/components/MSegmentedButton.vue:52-93).
- The error `<p>` and group `aria-describedby` use `useId()` (`messageId`), which is stable between server and client in Nuxt. Rules run in `onMounted`, so no validation message exists in the server HTML (source: pkg:src/composables/_useFieldValidation.ts:96; pkg:src/composables/_useFieldValidation.ts:200).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'

const view = ref('week')
const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <MSegmentedButton v-model="view" :options="options" />
</template>
```

### Typical: icons, color and a labelled group

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'

const layout = ref<'list' | 'grid' | 'map'>('list')
const options = [
  { value: 'list', label: 'List', icon: 'list' },
  { value: 'grid', label: 'Grid', icon: 'grid_view' },
  { value: 'map', label: 'Map', icon: 'map', disabled: true },
] as const
</script>

<template>
  <MSegmentedButton
    v-model="layout"
    :options="[...options]"
    color="secondary"
    density="comfortable"
    aria-label="Layout"
  />
</template>
```

### Advanced: multi select, stretched to the container, visible keyboard focus

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton, vFocusRing } from '@m3ui-vue/m3ui-vue'

const days = ref<number[]>([1, 3, 5])
const options = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
]
const summary = computed(() => (days.value.length ? `${days.value.length} days` : 'No days'))
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <MSegmentedButton
      v-model="days"
      :options="options"
      multi-select
      density="compact"
      class="w-full"
      v-focus-ring="{ within: true, inset: true }"
      aria-label="Working days"
    />
    <span class="text-body-small text-on-surface-variant">{{ summary }}</span>
  </div>
</template>
```

### Scenario: order list filter

```vue
<!-- nuxt -->
<script setup lang="ts">
type Stage = 'all' | 'to-pick' | 'to-pack'

const stage = defineModel<Stage>('stage', { default: 'all' })

const options = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'to-pick', label: 'Do zebrania' },
  { value: 'to-pack', label: 'Do spakowania' },
]
</script>

<template>
  <MSegmentedButton v-model="stage" :options="options" class="w-full" aria-label="Filtr zamówień" />
</template>
```

## Pitfalls

- Single select never emits `null`: clicking the selected segment re-emits its value. If the user must be able to clear the choice, use `MButtonGroup` (its single mode deselects) (source: pkg:src/components/MSegmentedButton.vue:46-48).
- Option `value`s are used as Vue keys: duplicates break rendering, and only `string | number` values are accepted (source: pkg:src/components/MSegmentedButton.vue:58-59).
- With `multiSelect` the `v-model` must be an array; in single mode it must be a plain value. The component picks the mode from the prop, not from the model's type (source: pkg:src/components/MSegmentedButton.vue:34-49).
- The label cannot be hidden and there is no icon-only option: `label` is required and always rendered (source: pkg:src/components/MSegmentedButton.vue:1-8; pkg:src/components/MSegmentedButton.vue:90).
- The checkmark always replaces an option's icon when selected and cannot be turned off (source: pkg:src/components/MSegmentedButton.vue:83-89).
- Without `v-focus-ring` (or your own style) there is no focus indicator for keyboard and switch-access users (inferred from source: pkg:src/components/MSegmentedButton.vue:61).
- Single-select `update:modelValue` also fires for the already selected segment (unchanged value), so a watcher or `@update:model-value` handler that counts changes sees repeats (source: pkg:src/components/MSegmentedButton.vue:96-98).
- `multiSelect` with a non-array `modelValue` is wrapped into a one-element array on the first click (`[modelValue]`); `null` becomes `[null]`. Always bind an array in multi mode (source: pkg:src/components/MSegmentedButton.vue:91).
- Option values are compared with `===` / `includes` only (no structural equality, `string | number` values), unlike `MButtonGroup` (source: pkg:src/components/MSegmentedButton.vue:84-86).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/buttons/MSegmentedButton.vue and https://m3ui.dev/components/buttons/msegmentedbutton
- Used by the example apps circuits, dashboard, desktop, files, floor, forge, maxflow, org, photo, store and travel: https://m3ui.dev/examples
