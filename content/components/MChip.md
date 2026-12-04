---
name: MChip
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Chips"
  url: "https://m3.material.io/components/chips"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MChip }
related: [MTagInput, MBadge, MButton, MSegmentedButton, MAvatar, MIcon, MListItem, MSelect]
keywords: [chip, tag, label, status, filter chip, assist chip, input chip, suggestion chip, removable, pill, tone, etykieta, filtr, chip filtrujący, usuwalny, plakietka statusu, znacznik, filtry zamówień]
sources:
  - "pkg:src/components/MChip.vue"
  - "pkg:src/__tests__/MChip.test.ts"
  - "pkg:src/composables/_useSpring.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:998"
  - "docs@a6d865f:src/pages/components/data-display/MChip.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/chips"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MChip` is a compact 32 px element with two modes. Without `type` it is a generic tone-coloured label (a status, a tag) that is a `span`, or a `button` with `clickable`. With `type` (`assist`, `filter`, `input`, `suggestion`) it is one of M3's four chips: always interactive, styled by the spec (source: pkg:src/components/MChip.vue:2-12; pkg:src/components/MChip.vue:193-267).

## Usage

### When to use

- Showing a status or category next to a record: a generic chip with a `tone` (`success`, `error`, `primary`...) (source: pkg:src/components/MChip.vue:20-21; pkg:src/components/MChip.vue:96-103).
- Toggle filters above a list: `type="filter"` with `v-model:selected` (source: pkg:src/__tests__/MChip.test.ts:35-44).
- A removable value the user entered or picked: `type="input"` with `removable` and `@remove` (source: pkg:src/__tests__/MChip.test.ts:46-55).
- Quick suggested actions (`suggestion`) and contextual actions (`assist`) (source: pkg:src/components/MChip.vue:39-45).

### When not to use

- Entering many tags in a field with typing and completion: `MTagInput`.
- A primary action: `MButton`; an exclusive mode switch of 2-5 options: `MSegmentedButton`.
- A count or dot on another element: `MBadge`.
- Touch-first primary controls on the worker's phone: a chip is 32 px high (`h-8`), under the 48 px target (source: pkg:src/components/MChip.vue:197; pkg:src/components/MChip.vue:245).

## Anatomy and variants

| Mode | Element | Look | Source |
|---|---|---|---|
| generic (no `type`) | `span`; `button` when `clickable` | `tone`: neutral unselected = outlined (`outline-variant`), other tones a `*-container` fill; `rounded-md`, `rounded-full` when `selected` | pkg:src/components/MChip.vue:82-109; pkg:src/components/MChip.vue:239-267 |
| `assist` | `span` wrapping a `button` | outlined, label `on-surface`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:135; pkg:src/components/MChip.vue:141-144; pkg:src/__tests__/MChip.test.ts:21-26 |
| `suggestion` | same | outlined, label `on-surface-variant`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:135-144 |
| `filter` | same | outlined; selected: `secondary-container`, pill-shaped, a check slides in when there is no `icon` | pkg:src/components/MChip.vue:126-134; pkg:src/components/MChip.vue:163-178 |
| `input` | `span` with the main button and a separate remove button | like filter; optional 24 px `#avatar`; 12 px corner | pkg:src/components/MChip.vue:122-124; pkg:src/components/MChip.vue:202-236 |

- `elevated` (typed assist, filter and suggestion only) replaces the outline with `surface-container-low` and elevation 1 (source: pkg:src/components/MChip.vue:130-138).
- `tone` is ignored for typed chips (source: pkg:src/components/MChip.vue:3-5).
- `icon` is a leading Material Symbol (18 px); `trailingIcon` is a trailing one for typed chips, for example `arrow_drop_down` on a filter chip that opens a menu (source: pkg:src/components/MChip.vue:48-49; pkg:src/components/MChip.vue:224).
- `tone` can also be any CSS colour string: the chip then uses it for the text and a faint fill (source: pkg:src/components/MChip.vue:65-76).

## Behavior

- **Generic chip.** Emits `click` only when `clickable` and not `disabled`. `selected` only changes the look; a generic chip never emits `update:selected` (source: pkg:src/components/MChip.vue:253; pkg:src/components/MChip.vue:180-184).
- **Typed chips** are always buttons: a click emits `click`; for `filter` and `input` it first emits `update:selected` with the negated `selected` (source: pkg:src/components/MChip.vue:180-184; pkg:src/__tests__/MChip.test.ts:35-44).
- **Controlled state.** The chip does not keep its own `selected`: without `v-model:selected` (or `:selected` updated by you) a filter chip never changes (inferred from source: pkg:src/components/MChip.vue:180-184).
- **Remove.** `removable` shows an X: on a generic chip inside it, on an `input` chip as a separate button. It emits `remove` and stops propagation, so `click` is not emitted (source: pkg:src/components/MChip.vue:257-266; pkg:src/components/MChip.vue:226-236; pkg:src/__tests__/MChip.test.ts:46-55). `removable` has no effect on assist, filter and suggestion chips (inferred from source: pkg:src/components/MChip.vue:227).
- **Disabled.** Label and icons drop to 38% `on-surface`; generic chips disable the button only when `clickable`; typed chips disable the main and remove buttons (source: pkg:src/components/MChip.vue:78-88; pkg:src/components/MChip.vue:126-133; pkg:src/__tests__/MChip.test.ts:57-62).
- **Shape morph.** Filter and input chips animate their corner on a fast-spatial spring: 12 px at rest, 16 px selected, 8 px pressed (set inline after mount) (source: pkg:src/components/MChip.vue:164-173; pkg:src/components/MChip.vue:157).
- **Feedback.** Hover 8% and press 10% state layer (12% pressed before 1.10.0), plus the press ripple added in 1.10.0 (`before:bg-current`), ring in `secondary` for keyboard focus (source: pkg:src/components/MChip.vue:186-190; pkg:src/components/MChip.vue:205-206).

## Styling

- Tone maps to container roles: `neutral` and `secondary` to `secondary-container`, `primary`, `tertiary`, `error` and `success` to their `*-container` and `on-*-container` pairs. Prefer a named tone to a CSS colour so that dark mode and contrast follow the theme (source: pkg:src/components/MChip.vue:96-103).
- A CSS colour is applied by appending `22` to the string (`tone + '22'`), which is a valid alpha only for a 6-digit hex (six digits after the hash); names, `rgb()` and `hsl()` give an invalid background (inferred from source: pkg:src/components/MChip.vue:72-75).
- Precisely, for a custom `tone` the chip sets `--chip-bg: <tone>22` and `--chip-color: <tone>` inline and paints `bg-[var(--chip-bg)] text-[var(--chip-color)]`; anything that is not one of the six named tones counts as custom, including the string `"warning"` (source: pkg:src/components/MChip.vue:20; pkg:src/components/MChip.vue:65-76; pkg:src/components/MChip.vue:89-91). Results by input: a 6-digit hex such as "#b45309" gives a 13 % tint with full-strength text; a 3-digit hex ("#fa0") becomes the 5-digit "#fa022" (invalid, so no fill and inherited text colour); a 4-digit hex ("#fa08") becomes the 6-digit "#fa0822" (valid, a different opaque colour); an 8-digit hex becomes 10 digits (invalid); `rgb(...)`, `oklch(...)`, `var(--x)` and `warning` are invalid after appending `22`. An invalid `--chip-bg` leaves the background transparent, and an invalid `--chip-color` makes the text inherit from the parent (CSS invalid-at-computed-value-time rule; inferred from source).
- A custom tone is a fixed colour: it does not change in dark mode, and the text is the tone itself on a 13 % tint of it, so contrast depends on the colour you pick and on the page surface. A `disabled` chip ignores a custom tone and is grey (source: pkg:src/components/MChip.vue:82-88).

#### Status tones: what each really paints

| `tone` | Fill / text | Theme-aware |
|---|---|---|
| `neutral` (default), unselected | transparent with `outline-variant` border / `on-surface-variant` | yes |
| `neutral` selected, `secondary` | `secondary-container` / `on-secondary-container` | yes |
| `primary` | `primary-container` / `on-primary-container` | yes |
| `success` | `success-container` / `on-success-container` (fixed green family, not regenerated by seeds) | yes, light and dark |
| `error` | `error-container` / `on-error-container` | yes |
| `tertiary` | `tertiary-container` / `on-tertiary-container` | yes |
| `warning`, `info` | not named tones: treated as a custom CSS colour, so they paint nothing useful | no |
| any other string | 13 % tint of the string with the string as text colour | no, fixed |

(source: pkg:src/components/MChip.vue:20; pkg:src/components/MChip.vue:82-105)

The palette has no `warning` or `info` role (see the `color` foundation card, "semantic-status-colors"). To get a theme-aware warning chip, define your own `--color-warning-container` and `--color-on-warning-container` (with a `.dark` override) as in that card, then pass any non-named `tone` string to select the custom-colour path and override the two chip variables with `style`. Fallthrough attributes are merged after the component's own `style`, so your variables win (inferred from Vue's attribute merging and source: pkg:src/components/MChip.vue:70-76; pkg:src/components/MChip.vue:249):

```vue
<script setup lang="ts">
import { MChip } from '@m3ui-vue/m3ui-vue'

// Requires --color-warning-container / --color-on-warning-container from your own @theme block
const warningVars = {
  '--chip-bg': 'var(--color-warning-container)',
  '--chip-color': 'var(--color-on-warning-container)',
} as const
</script>

<template>
  <MChip tone="warning" icon="warning" :style="warningVars">Niski stan</MChip>
</template>
```

The untested alternative is a utility override with the important modifier, `class="bg-warning-container! text-on-warning-container!"`.
- Width: set `class="max-w-32"` on the chip to limit it; the typed label is `whitespace-nowrap` and does not truncate by itself (source: pkg:src/components/MChip.vue:223).
- Do not restyle corner radius with `rounded-*`: filter and input chips write `border-radius` inline from the spring (source: pkg:src/components/MChip.vue:169).

## Accessibility

- Filter and input chips set `aria-pressed` on the main button; assist and suggestion do not (source: pkg:src/components/MChip.vue:208; pkg:src/__tests__/MChip.test.ts:42).
- The remove buttons have the label `locale.remove` ("Remove" by default); provide a custom `M3Locale` to localise it (source: pkg:src/components/MChip.vue:231; pkg:src/components/MChip.vue:261; pkg:src/composables/useLocale.ts:681; pkg:src/__tests__/MChip.test.ts:17-19).
- A generic non-clickable chip is a plain `span`: not focusable, not announced as a control (source: pkg:src/components/MChip.vue:240-244).
- Focus: typed chips ring the whole container when the inner button is focus-visible (source: pkg:src/components/MChip.vue:197).
- Status conveyed only by tone colour is not accessible: keep the text ("Zebrane", "Błąd") and optionally an `icon` (inferred from source: pkg:src/components/MChip.vue:255).
- The check that slides in on a selected filter chip is `aria-hidden`; the state is exposed by `aria-pressed` (source: pkg:src/components/MChip.vue:220; pkg:src/__tests__/MChip.test.ts:42-43).

## SSR / Nuxt

- Server output has the base classes (`rounded-md` or `rounded-sm`); the inline corner radius and the check width are written after mount by `useSpring`, so a selected filter chip may change shape on hydration (inferred from source: pkg:src/components/MChip.vue:164-173; pkg:src/composables/_useSpring.ts:5).
- Auto-imported as `<MChip>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal: status chip

```vue
<script setup lang="ts">
import { MChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MChip tone="success" icon="check_circle">Spakowane</MChip>
</template>
```

### Typical: filter chips bound with v-model

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'

const urgent = ref(false)
const mine = ref(true)
</script>

<template>
  <div class="flex flex-wrap gap-2" role="group" aria-label="Filtry zamówień">
    <MChip v-model:selected="urgent" type="filter" icon="priority_high">Pilne</MChip>
    <MChip v-model:selected="mine" type="filter">Moje zbiórki</MChip>
  </div>
</template>
```

### Advanced: removable input chips with an avatar and a menu-style filter

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvatar, MChip } from '@m3ui-vue/m3ui-vue'

const people = ref(['Anna Nowak', 'Jan Kowalski'])
const carrier = ref(false)

function remove(name: string) {
  people.value = people.value.filter((p) => p !== name)
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <MChip v-for="p in people" :key="p" type="input" removable @remove="remove(p)">
      <template #avatar><MAvatar :name="p" :size="24" /></template>
      {{ p }}
    </MChip>
    <MChip v-model:selected="carrier" type="filter" trailing-icon="arrow_drop_down">Kurier</MChip>
  </div>
</template>
```

### Scenario: long external status as a chip in a row (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ statusName: string }>()
</script>

<template>
  <MChip class="max-w-40" :title="statusName" tone="primary">
    <span class="truncate">{{ statusName }}</span>
  </MChip>
</template>
```

The external status name is preserved in `title` while the span truncates it with an ellipsis. A generic chip has `overflow-hidden`, so the width limit clips cleanly (source: pkg:src/components/MChip.vue:245).

## Pitfalls

- A generic `selected` chip does nothing on click: it has no `update:selected`. Use `type="filter"` for toggles (source: pkg:src/components/MChip.vue:180-184; pkg:src/components/MChip.vue:253).
- `clickable` is needed for a generic chip to be a button; typed chips do not need it (source: pkg:src/components/MChip.vue:240-244; pkg:src/components/MChip.vue:202-214).
- `tone` with a non-hex CSS colour breaks the fill (see Styling) (inferred from source: pkg:src/components/MChip.vue:72-75).
- `removable` on a typed chip other than `input` is silently ignored (inferred from source: pkg:src/components/MChip.vue:227).
- The `#avatar` slot is used only by `input` chips (source: pkg:src/components/MChip.vue:123; pkg:src/components/MChip.vue:215-217).
- Disabled chips no longer use one blanket opacity; do not add `opacity-*` to dim them (source: lib@63e26b0:CHANGELOG.md:998).
- A very long label makes a typed chip wide: it never wraps or truncates (source: pkg:src/components/MChip.vue:223).
- `clickable` together with `removable` on a generic chip renders a `<button>` inside a `<button>` (the root is `<button>` and the remove control is a `<button>` child). That is invalid HTML: in SSR the browser parser closes the outer button before the inner one, which gives a `Hydration node mismatch` in Nuxt, and keyboard and screen-reader behaviour is unreliable. Use `type="input"` with `removable` for a chip with both actions (source: pkg:src/components/MChip.vue:239-266; pkg:src/components/MChip.vue:226-236).
- The remove button of a generic chip has no size or focus ring of its own: it is the 16 px icon with `rounded-full` (a tiny touch target), unlike the `h-6 w-6` button of an input chip (source: pkg:src/components/MChip.vue:258-266; pkg:src/components/MChip.vue:228-236).
- Attributes fall through to the root: for a typed chip that is the outer `<span>`, not the `<button>`. `aria-label`, `title` and `data-*` therefore do not land on the control that gets focus (source: pkg:src/components/MChip.vue:193-199).
- There is no `warning` or `info` tone: `tone="warning"` is read as a CSS colour and gives no fill (see "Status tones" in Styling) (source: pkg:src/components/MChip.vue:20; pkg:src/components/MChip.vue:65-76).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MChip.vue; site: https://m3ui.dev/components/data-display/mchip.
- Example applications using `MChip`: chat, dashboard, desktop, feed, files, flick, floor, forge, mail, music, org, photo, recipes, roadmap, shifts, store, travel (upstream `src/examples`).
