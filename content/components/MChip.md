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
keywords: [chip, tag, label, status, filter chip, assist chip, input chip, suggestion chip, removable, pill, tone]
sources:
  - "pkg:src/components/MChip.vue"
  - "pkg:src/__tests__/MChip.test.ts"
  - "pkg:src/composables/_useSpring.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md:1710"
  - "docs@e5c48b9:src/pages/components/data-display/MChip.vue"
  - "docs@e5c48b9:src/examples/registry.ts"
  - "https://m3.material.io/components/chips"
  - "pkg:src/composables/dynamicColor.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MChip` is a compact 32 px element with two modes. Without `type` it is a generic tone-coloured label (a status, a tag) that is a `span`, or a `button` with `clickable`. With `type` (`assist`, `filter`, `input`, `suggestion`) it is one of M3's four chips: always interactive, styled by the spec (source: pkg:src/components/MChip.vue:2-12; pkg:src/components/MChip.vue:201-278).

## Usage

### When to use

- Showing a status or category next to a record: a generic chip with a `tone` (`success`, `warning`, `error`, `primary`...) (source: pkg:src/components/MChip.vue:21-22; pkg:src/components/MChip.vue:98-109).
- Toggle filters above a list: `type="filter"` with `v-model:selected` (source: pkg:src/__tests__/MChip.test.ts:35-44).
- A removable value the user entered or picked: `type="input"` with `removable` and `@remove` (source: pkg:src/__tests__/MChip.test.ts:46-55).
- Quick suggested actions (`suggestion`) and contextual actions (`assist`) (source: pkg:src/components/MChip.vue:40-46).

### When not to use

- Entering many tags in a field with typing and completion: `MTagInput`.
- A primary action: `MButton`; an exclusive mode switch of 2-5 options: `MSegmentedButton`.
- A count or dot on another element: `MBadge`.
- Touch-first primary controls on the worker's phone: a chip is 32 px high (`h-8`), under the 48 px target (source: pkg:src/components/MChip.vue:205; pkg:src/components/MChip.vue:254).

## Anatomy and variants

| Mode | Element | Look | Source |
|---|---|---|---|
| generic (no `type`) | `span`; `button` when `clickable` | `tone`: neutral unselected = outlined (`outline-variant`), other tones a `*-container` fill; `rounded-md`, `rounded-full` when `selected` | pkg:src/components/MChip.vue:84-113; pkg:src/components/MChip.vue:248-278 |
| `assist` | `span` wrapping a `button` | outlined, label `on-surface`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:139; pkg:src/components/MChip.vue:145-148; pkg:src/__tests__/MChip.test.ts:21-26 |
| `suggestion` | same | outlined, label `on-surface-variant`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:139-148 |
| `filter` | same | outlined; selected: `secondary-container`, pill-shaped, a check slides in when there is no `icon` | pkg:src/components/MChip.vue:130-138; pkg:src/components/MChip.vue:167-182 |
| `input` | `span` with the main button and a separate remove button | like filter; optional 24 px `#avatar`; 12 px corner | pkg:src/components/MChip.vue:126-128; pkg:src/components/MChip.vue:211-245 |

- `elevated` (typed assist, filter and suggestion only) replaces the outline with `surface-container-low` and elevation 1 (source: pkg:src/components/MChip.vue:134-142).
- `tone` is ignored for typed chips (source: pkg:src/components/MChip.vue:3-5).
- `icon` is a leading Material Symbol (18 px); `trailingIcon` is a trailing one for typed chips, for example `arrow_drop_down` on a filter chip that opens a menu (source: pkg:src/components/MChip.vue:49-50; pkg:src/components/MChip.vue:233).
- `tone` can also be any CSS colour string: the chip then uses it for the text and a faint fill (source: pkg:src/components/MChip.vue:66-78).

## Behavior

- **Generic chip.** Emits `click` only when `clickable` and not `disabled`. `selected` only changes the look; a generic chip never emits `update:selected` (source: pkg:src/components/MChip.vue:264; pkg:src/components/MChip.vue:184-188).
- **Typed chips** are always buttons: a click emits `click`; for `filter` and `input` it first emits `update:selected` with the negated `selected` (source: pkg:src/components/MChip.vue:184-188; pkg:src/__tests__/MChip.test.ts:35-44).
- **Controlled state.** The chip does not keep its own `selected`: without `v-model:selected` (or `:selected` updated by you) a filter chip never changes (inferred from source: pkg:src/components/MChip.vue:184-188).
- **Remove.** `removable` shows an X: on a generic chip inside it, on an `input` chip as a separate button. It emits `remove` and stops propagation, so `click` is not emitted (source: pkg:src/components/MChip.vue:268-277; pkg:src/components/MChip.vue:235-245; pkg:src/__tests__/MChip.test.ts:46-55). `removable` has no effect on assist, filter and suggestion chips (inferred from source: pkg:src/components/MChip.vue:236).
- **Disabled.** Label and icons drop to 38% `on-surface`; generic chips disable the button only when `clickable`; typed chips disable the main and remove buttons (source: pkg:src/components/MChip.vue:80-90; pkg:src/components/MChip.vue:130-137; pkg:src/__tests__/MChip.test.ts:57-62).
- **Shape morph.** Filter and input chips animate their corner on a fast-spatial spring: 12 px at rest, 16 px selected, 8 px pressed (set inline after mount) (source: pkg:src/components/MChip.vue:168-177; pkg:src/components/MChip.vue:161).
- **Feedback.** Hover 8% and press 10% state layer (12% pressed before 1.10.0), plus the press ripple added in 1.10.0 (`before:bg-current`), ring in `secondary` for keyboard focus (source: pkg:src/components/MChip.vue:190-194; pkg:src/components/MChip.vue:214-215).

## Styling

- Tone maps to container roles: `neutral` and `secondary` to `secondary-container`; `primary`, `tertiary`, `error`, `success` and (since 1.11.0) `warning` to their `*-container` and `on-*-container` pairs. Prefer a named tone to a CSS colour so that dark mode, seeds and contrast follow the theme (source: pkg:src/components/MChip.vue:21; pkg:src/components/MChip.vue:98-109; lib@cdd6293:CHANGELOG.md:703).
- Any other string is a custom CSS colour: the chip sets `--chip-bg: color-mix(in srgb, <tone> 13%, transparent)` and `--chip-color: <tone>` inline and paints `bg-[var(--chip-bg)] text-[var(--chip-color)]`. Since 1.11.0 this works with every CSS colour (hex of any length, `rgb()`, `oklch()`, a name, `var(--x)`); before, the chip appended `22` to the string and only a 6-digit hex worked (source: pkg:src/components/MChip.vue:66-78; pkg:src/components/MChip.vue:91-93).
- A custom tone is a fixed colour: it does not change in dark mode, and the text is the tone itself on a 13 % tint of it, so contrast depends on the colour you pick and on the page surface. A `disabled` chip ignores a custom tone and is grey (source: pkg:src/components/MChip.vue:84-90).

#### Status tones: what each really paints

| `tone` | Fill / text | Theme-aware |
|---|---|---|
| `neutral` (default), unselected | transparent with `outline-variant` border / `on-surface-variant` | yes |
| `neutral` selected, `secondary` | `secondary-container` / `on-secondary-container` | yes |
| `primary` | `primary-container` / `on-primary-container` | yes |
| `success` | `success-container` / `on-success-container` | yes; a seed harmonizes it |
| `warning` | `warning-container` / `on-warning-container` | yes; a seed harmonizes it |
| `error` | `error-container` / `on-error-container` | yes |
| `tertiary` | `tertiary-container` / `on-tertiary-container` | yes |
| `info` | not a named tone: read as a CSS colour, so it paints nothing useful; use `primary` or `secondary` | no |
| any other string | 13 % tint of the colour with the colour as text | no, fixed |

(source: pkg:src/components/MChip.vue:21; pkg:src/components/MChip.vue:84-109; pkg:src/composables/dynamicColor.ts:86-106)

```vue
<script setup lang="ts">
import { MChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MChip tone="warning" icon="warning">Low stock</MChip>
</template>
```
- Width: set `class="max-w-32"` on the chip to limit it; the typed label is `whitespace-nowrap` and does not truncate by itself (source: pkg:src/components/MChip.vue:232).
- Do not restyle corner radius with `rounded-*`: filter and input chips write `border-radius` inline from the spring (source: pkg:src/components/MChip.vue:173).

## Accessibility

- Filter and input chips set `aria-pressed` on the main button; assist and suggestion do not (source: pkg:src/components/MChip.vue:217; pkg:src/__tests__/MChip.test.ts:42).
- The remove buttons have the label `locale.remove` ("Remove" by default); provide a custom `M3Locale` to localise it (source: pkg:src/components/MChip.vue:240; pkg:src/components/MChip.vue:272; pkg:src/composables/useLocale.ts:908; pkg:src/__tests__/MChip.test.ts:17-19).
- A generic non-clickable chip is a plain `span`: not focusable, not announced as a control (source: pkg:src/components/MChip.vue:249-253).
- Focus: typed chips ring the whole container when the inner button is focus-visible (source: pkg:src/components/MChip.vue:205).
- Status conveyed only by tone colour is not accessible: keep the text ("Picked", "Error") and optionally an `icon` (inferred from source: pkg:src/components/MChip.vue:266).
- The check that slides in on a selected filter chip is `aria-hidden`; the state is exposed by `aria-pressed` (source: pkg:src/components/MChip.vue:229; pkg:src/__tests__/MChip.test.ts:42-43).

## SSR / Nuxt

- Server output has the base classes (`rounded-md` or `rounded-sm`); the inline corner radius and the check width are written after mount by `useSpring`, so a selected filter chip may change shape on hydration (inferred from source: pkg:src/components/MChip.vue:168-177; pkg:src/composables/_useSpring.ts:5).
- Auto-imported as `<MChip>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal: status chip

```vue
<script setup lang="ts">
import { MChip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MChip tone="success" icon="check_circle">Packed</MChip>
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
  <div class="flex flex-wrap gap-2" role="group" aria-label="Order filters">
    <MChip v-model:selected="urgent" type="filter" icon="priority_high">Urgent</MChip>
    <MChip v-model:selected="mine" type="filter">My pick lists</MChip>
  </div>
</template>
```

### Advanced: removable input chips with an avatar and a menu-style filter

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvatar, MChip } from '@m3ui-vue/m3ui-vue'

const people = ref(['Anna Smith', 'John Miller'])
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
    <MChip v-model:selected="carrier" type="filter" trailing-icon="arrow_drop_down">Courier</MChip>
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

The external status name is preserved in `title` while the span truncates it with an ellipsis. A generic chip has `overflow-hidden`, so the width limit clips cleanly (source: pkg:src/components/MChip.vue:254).

## Pitfalls

- A generic `selected` chip does nothing on click: it has no `update:selected`. Use `type="filter"` for toggles (source: pkg:src/components/MChip.vue:184-188; pkg:src/components/MChip.vue:264).
- `clickable` is needed for a generic chip to be a button; typed chips do not need it (source: pkg:src/components/MChip.vue:249-253; pkg:src/components/MChip.vue:211-223).
- `removable` on a typed chip other than `input` is silently ignored (inferred from source: pkg:src/components/MChip.vue:236).
- The `#avatar` slot is used only by `input` chips (source: pkg:src/components/MChip.vue:127; pkg:src/components/MChip.vue:224-226).
- Disabled chips no longer use one blanket opacity; do not add `opacity-*` to dim them (source: lib@cdd6293:CHANGELOG.md:1710).
- A very long label makes a typed chip wide: it never wraps or truncates (source: pkg:src/components/MChip.vue:232).
- `clickable` together with `removable` on a generic chip renders a `<button>` inside a `<button>` (the root is `<button>` and the remove control is a `<button>` child). That is invalid HTML: in SSR the browser parser closes the outer button before the inner one, which gives a `Hydration node mismatch` in Nuxt, and keyboard and screen-reader behaviour is unreliable. Use `type="input"` with `removable` for a chip with both actions (source: pkg:src/components/MChip.vue:248-277; pkg:src/components/MChip.vue:235-245).
- The remove button of a generic chip has no size or focus ring of its own: it is the 16 px icon with `rounded-full` (a tiny touch target), unlike the `h-6 w-6` button of an input chip (source: pkg:src/components/MChip.vue:269-277; pkg:src/components/MChip.vue:237-245).
- Attributes fall through to the root: for a typed chip that is the outer `<span>`, not the `<button>`. `aria-label`, `title` and `data-*` therefore do not land on the control that gets focus (source: pkg:src/components/MChip.vue:201-208).
- There is no `info` tone: `tone="info"` is read as a CSS colour and gives no fill; use `primary` or `secondary` (see "Status tones" in Styling). `warning` is a named tone since 1.11.0 (source: pkg:src/components/MChip.vue:21; pkg:src/components/MChip.vue:66-78).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MChip.vue; site: https://m3ui.dev/components/data-display/mchip.
- Example applications using `MChip`: chat, dashboard, desktop, feed, files, flick, floor, forge, mail, music, org, photo, recipes, roadmap, shifts, store, travel (upstream `src/examples`).
