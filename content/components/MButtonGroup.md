---
name: MButtonGroup
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Button groups"
  url: "https://m3.material.io/components/button-groups/overview"
  expressive: true
since: "0.4.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MButtonGroup }
related: [MSegmentedButton, MToggleButton, MButton, MSplitButton]
keywords: [button group, connected buttons, segmented, single select, multi select, toggle group, mode switch, view switch, group of buttons, grupa przycisków, przyciski połączone, wybór jednokrotny, wybór wielokrotny, przełącznik trybu, tryb pracy, wybór opcji]
sources:
  - "pkg:src/components/MButtonGroup.vue:1-8"
  - "pkg:src/components/MButtonGroup.vue:22-48"
  - "pkg:src/components/MButtonGroup.vue:52-83"
  - "pkg:src/components/MButtonGroup.vue:89-108"
  - "pkg:src/components/MButtonGroup.vue:111-156"
  - "pkg:src/components/MButtonGroup.vue:163-211"
  - "pkg:src/components/MButtonGroup.vue:214-249"
  - "pkg:src/components/MIcon.vue:31-38"
  - "pkg:src/composables/_useSpring.ts:21-76"
  - "pkg:src/__tests__/MButtonGroup.test.ts:16-50"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:484"
  - "lib@5999b7c:CHANGELOG.md:660"
  - "lib@5999b7c:CHANGELOG.md:702"
  - "lib@5999b7c:CHANGELOG.md:945"
  - "lib@5999b7c:CHANGELOG.md:1277"
  - "material-web@875a8b6:labs/gb/components/buttongroup/button-group-element.ts:122-131"
  - "https://m3.material.io/components/button-groups/overview"
  - "https://m3.material.io/components/button-groups/accessibility"
  - "docs@b784151:src/pages/components/buttons/MButtonGroup.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MButtonGroup` is M3 Expressive's button group: related toggleable buttons that share selection state, either separated (`standard`) or joined into one pill (`connected`), with single or multiple selection of values of any type, and shapes that morph as buttons are selected and pressed (source: pkg:src/components/MButtonGroup.vue:22-48; lib@5999b7c:CHANGELOG.md:702).

## Usage

### When to use

- A mode or view switch that should be big and obvious on a tablet: Zbieranie / Pakowanie, list / grid (source: https://m3.material.io/components/button-groups/overview).
- Multi-select filters made of a few short options (`multiSelect`, optionally `selectionRequired`).
- When you want the option to be deselectable (single mode emits `null` on clicking the selected option) (source: pkg:src/components/MButtonGroup.vue:76-82).
- Values that are numbers, booleans or enums, not only strings (source: pkg:src/components/MButtonGroup.vue:1-8; pkg:src/components/MButtonGroup.vue:52-62).

### When not to use

- A classic outlined segmented control with a check mark: `MSegmentedButton`.
- A single toggle: `MToggleButton`. A main action with alternatives: `MSplitButton`. Plain actions side by side: separate `MButton`s.
- Switching content panels: `MTabs`. Many options: `MSelect` or chips.

## Anatomy and variants

- Root: an inline-flex `div` with `role="group"`; each option is a `<button>` with an optional `MIcon`, the label and, when selected, a check icon that replaces the option icon (source: pkg:src/components/MButtonGroup.vue:214-249).
- Option (`ButtonGroupOption`): `value` (any type), optional `label`, `icon`, `disabled` (source: pkg:src/components/MButtonGroup.vue:1-8).
- `variant`: `standard` (default) has a 12px gap, pill buttons that square off when selected and more while pressed; `connected` has a 2px gap, full-round outer corners, 8px inner corners (4px while pressed) and a selected button becomes a full pill (source: pkg:src/components/MButtonGroup.vue:130-146; pkg:src/components/MButtonGroup.vue:217; pkg:src/__tests__/MButtonGroup.test.ts:16-37).
- `size`: `xs` 32px, `sm` 40px (default), `md` 56px, `lg` 64px, `xl` 80px, each with its own label typescale and icon sizes. These heights differ from `MButton`'s `lg` and `xl` (96 and 136px). M3 itself defines only the small tier for button groups; `lg` and `xl` are library additions that reuse the medium radii (source: pkg:src/components/MButtonGroup.vue:86-95; lib@5999b7c:CHANGELOG.md:945).
- `color` (`primary`, `secondary`, `tertiary`) is the selected container (`bg-<role> text-on-<role>`); unselected buttons use `surface-container-highest` (source: pkg:src/components/MButtonGroup.vue:99-108).

## Behavior

- Single select (default): clicking an unselected option emits its value; clicking the selected one emits `null` (a deselect) unless `selectionRequired` is set, in which case it re-emits the same value (source: pkg:src/components/MButtonGroup.vue:76-82).
- `multiSelect`: clicking adds or removes the value in a copy of the array. With `selectionRequired` the last selected value cannot be removed (source: pkg:src/components/MButtonGroup.vue:66-75).
- `modelValue` is the value (or `null`), or an array with `multiSelect`. Values are compared with `===`, and objects by their JSON string, so object values need not be the same reference (source: pkg:src/components/MButtonGroup.vue:52-62).
- Disabled options do nothing on click or press (source: pkg:src/components/MButtonGroup.vue:65; pkg:src/components/MButtonGroup.vue:115).
- Shapes are driven by a FastSpatial spring: pressed beats checked beats resting, per button and per corner (source: pkg:src/components/MButtonGroup.vue:123-156; pkg:src/__tests__/MButtonGroup.test.ts:19-37).
- Standard variant only: on press, the pressed button grows by 15% of its width into its neighbors (limited by each neighbor's content padding; a middle button splits the growth), and returns on release. Connected keeps its widths (source: pkg:src/components/MButtonGroup.vue:158-211; pkg:src/__tests__/MButtonGroup.test.ts:39-50).
- A primary `pointerdown` starts the press; `pointerup`, `pointerleave` and `pointercancel` end it (source: pkg:src/components/MButtonGroup.vue:114-121; pkg:src/components/MButtonGroup.vue:234-237).
- Each button has `v-ripple`; `rippleColor` overrides it (source: pkg:src/components/MButtonGroup.vue:233; lib@5999b7c:CHANGELOG.md:660).

## Styling

- Shape, color and size are props. Corner radii are written inline by the spring, so classes like `rounded-*` on the options do not apply (inferred from source: pkg:src/components/MButtonGroup.vue:148-156).
- Gap and widths during a press are computed from the measured natural widths, so avoid fixed widths on the group that fight the layout (source: pkg:src/components/MButtonGroup.vue:167-170).
- `class` and other attributes fall through to the root `div` (inferred from source: pkg:src/components/MButtonGroup.vue:214-219).
- Layout contract: the root `div` is `inline-flex` with a `gap-3` (standard) or `gap-0.5` (connected). Every option is `shrink-0 whitespace-nowrap overflow-hidden` with a fixed tier height and horizontal padding, so the group is as wide as its labels and never wraps or shrinks. In a narrow container (phone, 360px) with several long Polish labels it overflows its parent: put it in an `overflow-x-auto` wrapper or use shorter labels or `size="xs"`. `w-full` on the root widens only the flex box, the buttons do not stretch (source: pkg:src/components/MButtonGroup.vue:214-231).

## Accessibility

- The group has `role="group"` and each button `aria-pressed`; the group has no name of its own, so pass `aria-label` (it falls through to the root) (source: pkg:src/components/MButtonGroup.vue:218; pkg:src/components/MButtonGroup.vue:232) (inferred from source: pkg:src/components/MButtonGroup.vue:214-219).
- An option with `icon` but no `label` renders an icon only, and the icon is `aria-hidden`: that button has no accessible name and there is no per-option label prop (source: pkg:src/components/MButtonGroup.vue:245-246; pkg:src/components/MIcon.vue:31-38). Always give options a `label`.
- The buttons have no focus classes and no `outline-none`, so keyboard focus shows the browser's default outline (inferred from source: pkg:src/components/MButtonGroup.vue:225).
- Size `md` (56px) and above meets the 48dp M3 touch target; `xs` and `sm` do not (source: pkg:src/components/MButtonGroup.vue:89-95; https://m3.material.io/components/button-groups/accessibility).
- Each button is its own Tab stop and Space or Enter toggles; there are no arrow keys (inferred from source: pkg:src/components/MButtonGroup.vue:220-248).

## SSR / Nuxt

- Auto-imported as `<MButtonGroup>`.
- Corner radii and widths are written by springs after mount: the server markup has no border radius, so options are drawn square until hydration, then settle into their shapes (inferred from source: pkg:src/components/MButtonGroup.vue:148-156; pkg:src/composables/_useSpring.ts:21-76).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const mode = ref<string | null>('list')
const options = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
]
</script>

<template>
  <MButtonGroup v-model="mode" :options="options" aria-label="Layout" />
</template>
```

### Typical: connected, with icons and a required selection

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

type Range = '7d' | '30d' | '90d'

const range = ref<Range | null>('30d')
const options = [
  { value: '7d', label: '7 days', icon: 'today' },
  { value: '30d', label: '30 days', icon: 'date_range' },
  { value: '90d', label: '90 days', icon: 'calendar_month' },
] satisfies { value: Range; label: string; icon: string }[]
</script>

<template>
  <MButtonGroup
    v-model="range"
    :options="options"
    variant="connected"
    color="secondary"
    selection-required
    aria-label="Report range"
  />
</template>
```

### Advanced: multi select over records, looked up by id

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

interface Carrier {
  id: string
  name: string
}

const carriers: Carrier[] = [
  { id: 'a', name: 'Carrier A' },
  { id: 'b', name: 'Carrier B' },
  { id: 'c', name: 'Carrier C' },
]

// Use the id as the option value; look the record up when you need it
const selectedIds = ref<string[]>(['a'])
const options = carriers.map((c) => ({ value: c.id, label: c.name }))
const selected = computed(() => carriers.filter((c) => selectedIds.value.includes(c.id)))
</script>

<template>
  <div class="flex flex-col gap-3">
    <MButtonGroup
      v-model="selectedIds"
      :options="options"
      multi-select
      selection-required
      size="md"
      color="tertiary"
      aria-label="Carriers"
    />
    <p class="text-body-medium text-on-surface-variant">{{ selected.map((c) => c.name).join(', ') }}</p>
  </div>
</template>
```

### Scenario: work mode switch on a tablet

```vue
<!-- nuxt -->
<script setup lang="ts">
type WorkMode = 'pick' | 'pack'

const mode = defineModel<WorkMode>('mode', { default: 'pick' })

const options = [
  { value: 'pick', label: 'Zbieranie', icon: 'inventory_2' },
  { value: 'pack', label: 'Pakowanie', icon: 'package_2' },
]
</script>

<template>
  <MButtonGroup
    v-model="mode"
    :options="options"
    variant="connected"
    size="lg"
    selection-required
    aria-label="Stanowisko pracy"
  />
</template>
```

## Pitfalls

- Single mode can emit `null`: type the ref as `T | null` and handle it, or set `selectionRequired` to forbid deselecting (source: pkg:src/components/MButtonGroup.vue:76-82; lib@5999b7c:CHANGELOG.md:484).
- Options are keyed by `String(value)`: object values all become "[object Object]" and duplicate values give duplicate keys, which breaks rendering. Although selection compares objects structurally, use ids as option values and look the object up yourself (inferred from source: pkg:src/components/MButtonGroup.vue:222).
- A `v-model` ref typed wider than the options' value type fails type checking since the component became generic: type the ref after the options (source: lib@5999b7c:CHANGELOG.md:484).
- `selectionRequired` does not select anything for you: with `null` as the initial model and `selectionRequired` the group starts with nothing selected until the first click (inferred from source: pkg:src/components/MButtonGroup.vue:58-83).
- `size` tiers `lg` and `xl` are 64 and 80px, not the 96 and 136px of `MButton` (source: pkg:src/components/MButtonGroup.vue:93-94).
- No per-option `color`, `to`, `tooltip` or `aria-label`; the `disabled` option dims the whole button to 38% opacity (source: pkg:src/components/MButtonGroup.vue:228; pkg:src/components/MButtonGroup.vue:1-8).
- No full-width or equal-width mode: options keep their content width, and during a press (standard variant) the library sets inline `width` px on the buttons, so do not force `flex-1` on options from outside (inferred from source: pkg:src/components/MButtonGroup.vue:201-211; pkg:src/components/MButtonGroup.vue:225).
- Long labels are clipped (`overflow-hidden`, `whitespace-nowrap`), never ellipsized (source: pkg:src/components/MButtonGroup.vue:225).
- The component declares only `update:modelValue`; the options are rendered inside it, so there is no slot for custom option content (source: pkg:src/components/MButtonGroup.vue:50; pkg:src/components/MButtonGroup.vue:240-246).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/buttons/MButtonGroup.vue and https://m3ui.dev/components/buttons/mbuttongroup
- Used by the example app flick: https://m3ui.dev/examples
