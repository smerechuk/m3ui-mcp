---
name: MToggleButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Buttons"
  url: "https://m3.material.io/components/buttons/overview"
  expressive: true
since: "0.8.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MToggleButton }
related: [MButton, MIconButton, MButtonGroup, MSegmentedButton]
keywords: [toggle button, toggle, on off, switch button, checked button, filter toggle, selectable button, shape morph, przycisk przełączany, przełącznik, włącz wyłącz, filtr, zaznaczony przycisk, przycisk wyboru]
sources:
  - "pkg:src/components/MToggleButton.vue:14-34"
  - "pkg:src/components/MToggleButton.vue:53-107"
  - "pkg:src/components/MToggleButton.vue:109-172"
  - "pkg:src/components/MToggleButton.vue:175-193"
  - "pkg:src/__tests__/MToggleButton.test.ts:5-26"
  - "pkg:src/directives/vRipple.ts:41-78"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:913"
  - "material-web@875a8b6:docs/components/button.md:65-260"
  - "https://m3.material.io/components/buttons/overview"
  - "https://m3.material.io/components/buttons/guidelines"
  - "docs@a6d865f:src/pages/components/buttons/MToggleButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MToggleButton` is M3 Expressive's standalone toggle button: one labelled button that is either checked or not, with colors per state and a shape that morphs between a pill and a rounder-square form on a spring (source: pkg:src/components/MToggleButton.vue:14-34; lib@63e26b0:CHANGELOG.md:913).

## Usage

### When to use

- A single on/off choice with a visible label: "Tylko pilne", "Pokaż zebrane", bold or italic in an editor (source: https://m3.material.io/components/buttons/guidelines).
- A filter or mode that stays on until switched off, shown as a button rather than a switch.
- Several independent toggles side by side, each with its own `v-model:checked`.

### When not to use

- An icon-only toggle: `MIconButton` with `checked` (it has the same morph).
- A choice among options: `MSegmentedButton` or `MButtonGroup` (single or multi select, one shared model value).
- A setting in a list or form: `MSwitch` or `MCheckbox`, which carry label and state semantics for forms.
- A one-shot action: `MButton`.

## Anatomy and variants

- Root `<button>` with an optional leading `MIcon` and the default slot as label; no `loading`, `color`, `shape` or `iconFilled` props (source: pkg:src/components/MToggleButton.vue:14-34; pkg:src/components/MToggleButton.vue:176-192).
- `variant` (default `filled`) uses `MButton`'s naming but not its colors. Unchecked, then checked: filled `surface-container` then `primary`; tonal `secondary-container` then `secondary`; elevated `surface-container-low` then `primary` (both with elevation 1); outlined has an `outline-variant` border, then a solid `inverse-surface` fill with no border. There is no `text` variant (source: pkg:src/components/MToggleButton.vue:72-99).
- `size`: the same five tiers as `MButton` (xs 32px to xl 136px, default `sm` at 40px), with the same heights, icon sizes and gaps (source: pkg:src/components/MToggleButton.vue:53-62).
- Shape: resting pill, checked rounder-square (radius 12px at xs and sm, 16px at md, 28px at lg and xl), pressed smaller still (8, 8, 12, 16 and 16px for xs, sm, md, lg and xl) (source: pkg:src/components/MToggleButton.vue:53-59).

## Behavior

- `checked` is required and is the model: a click emits `update:checked` with the opposite value; nothing is emitted while `disabled` (source: pkg:src/components/MToggleButton.vue:119-122; pkg:src/__tests__/MToggleButton.test.ts:11-21).
- The component does not keep its own state: bind `v-model:checked`, or it will not change when clicked.
- `aria-pressed` mirrors `checked` (source: pkg:src/components/MToggleButton.vue:180; pkg:src/__tests__/MToggleButton.test.ts:6-9).
- Pressed state starts on `pointerdown` and ends on `pointerup`, `pointerleave` or `pointercancel` (source: pkg:src/components/MToggleButton.vue:112-116; pkg:src/components/MToggleButton.vue:184-187).
- The radius runs on its own animation-frame spring (stiffness 1400, damping ratio 0.9, the Standard FastSpatial scheme) toward the pill, checked or pressed radius, and is written to the element's inline `border-radius` (source: pkg:src/components/MToggleButton.vue:130-172).
- Press ripple via `v-ripple`; `rippleColor` overrides its color (source: pkg:src/components/MToggleButton.vue:183; pkg:src/directives/vRipple.ts:41-78).

## Styling

- Colors come from the variant and state, not from a `color` prop; theme roles (`primary`, `secondary-container`, `inverse-surface`...) restyle it (source: pkg:src/components/MToggleButton.vue:78-99).
- Shape is controlled by the spring through inline `border-radius`; a `rounded-*` class you add is overridden once the component is mounted (inferred from source: pkg:src/components/MToggleButton.vue:142-144; pkg:src/components/MToggleButton.vue:171).
- Disabled: content at 38% on-surface, container at 10% (outlined unchecked dims its border instead) (source: pkg:src/components/MToggleButton.vue:104-107).
- `class` falls through to the root, so layout classes such as `w-full` work (inferred from source: pkg:src/components/MToggleButton.vue:176-192).
- Layout contract: same as `MButton`: `inline-flex ... whitespace-nowrap overflow-hidden`, fixed tier height (`h-8` to `h-[136px]`) and horizontal padding (`px-3` to `px-16`), content-wide, no `shrink-0`/`min-w-0`/`truncate`. A long label is not wrapped and is clipped at the pill edge in a narrow flex cell; the button has no default width. `class` and `@click` fall through to the root `<button>` because the only declared emit is `update:checked`, so a parent `@click` also fires (source: pkg:src/components/MToggleButton.vue:36; pkg:src/components/MToggleButton.vue:62-70; pkg:src/components/MToggleButton.vue:176-192).

## Accessibility

- Native button with `aria-pressed`; Space and Enter toggle it (source: pkg:src/components/MToggleButton.vue:176-181).
- The accessible name is the slot text. Without a slot only the hidden icon remains: add a label, or use `MIconButton` with `label` (source: pkg:src/components/MToggleButton.vue:190-191).
- State is also shown by color and shape, not by a checkmark; keep enough contrast between your checked and unchecked variants (source: pkg:src/components/MToggleButton.vue:78-99).
- Touch target: `sm` is 40px and has no invisible padding; use `md` or larger for primary touch actions (inferred from source: pkg:src/components/MToggleButton.vue:53-62; https://m3.material.io/components/buttons/guidelines).
- No focus classes: keyboard focus shows the browser outline unless you add `v-focus-ring` (inferred from source: pkg:src/components/MToggleButton.vue:64-70).

## SSR / Nuxt

- Auto-imported as `<MToggleButton>`.
- The server markup has no border radius at all; the pill or checked radius is written on mount, so until hydration the button is drawn with square corners (inferred from source: pkg:src/components/MToggleButton.vue:64-70; pkg:src/components/MToggleButton.vue:171).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MToggleButton } from '@m3ui-vue/m3ui-vue'

const checked = ref(false)
</script>

<template>
  <MToggleButton v-model:checked="checked">Show archived</MToggleButton>
</template>
```

### Typical: variants with icons

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MToggleButton } from '@m3ui-vue/m3ui-vue'

const bold = ref(true)
const italic = ref(false)
const starred = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <MToggleButton v-model:checked="bold" variant="tonal" icon="format_bold">Bold</MToggleButton>
    <MToggleButton v-model:checked="italic" variant="tonal" icon="format_italic">Italic</MToggleButton>
    <MToggleButton v-model:checked="starred" variant="outlined" icon="star">Starred</MToggleButton>
  </div>
</template>
```

### Advanced: independent filters from a record, large size

```vue
<script setup lang="ts">
import { reactive, computed } from 'vue'
import { MToggleButton } from '@m3ui-vue/m3ui-vue'

const filters = reactive({
  mine: { label: 'Assigned to me', icon: 'person', on: true },
  overdue: { label: 'Overdue', icon: 'schedule', on: false },
  flagged: { label: 'Flagged', icon: 'flag', on: false },
})

const active = computed(() => Object.keys(filters).filter((k) => filters[k as keyof typeof filters].on))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <MToggleButton
        v-for="(f, key) in filters"
        :key="key"
        v-model:checked="f.on"
        :icon="f.icon"
        variant="elevated"
        size="md"
      >
        {{ f.label }}
      </MToggleButton>
    </div>
    <p class="text-body-medium text-on-surface-variant">Active: {{ active.join(', ') || 'none' }}</p>
  </div>
</template>
```

### Scenario: list filter on the warehouse phone

```vue
<!-- nuxt -->
<script setup lang="ts">
const onlyUnpicked = defineModel<boolean>('onlyUnpicked', { default: false })
</script>

<template>
  <MToggleButton v-model:checked="onlyUnpicked" icon="inventory_2" variant="tonal" size="md" class="w-full">
    Tylko niezebrane
  </MToggleButton>
</template>
```

## Pitfalls

- `checked` is required and there is no internal state: forgetting `v-model:checked` gives a button that never changes (source: pkg:src/components/MToggleButton.vue:14-17; pkg:src/components/MToggleButton.vue:119-122).
- It is not part of a group: several `MToggleButton`s do not exclude each other. For one-of-many use `MSegmentedButton` or `MButtonGroup` (source: pkg:src/components/MToggleButton.vue:1-9).
- No `color`, `shape`, `text` variant or `iconFilled`: the filled variant is neutral until checked, which differs from `MButton variant="filled"` (source: pkg:src/components/MToggleButton.vue:72-99; pkg:dist/api.json).
- `role="button"` is set explicitly on a native button; it is redundant and harmless (source: pkg:src/components/MToggleButton.vue:178-179).
- The spring does not read `prefers-reduced-motion` (inferred from source: pkg:src/components/MToggleButton.vue:130-172).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/buttons/MToggleButton.vue and https://m3ui.dev/components/buttons/mtogglebutton
- Used by the example apps feed and photo: https://m3ui.dev/examples
