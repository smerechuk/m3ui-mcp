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
  - "lib@9a05736:CHANGELOG.md:855"
  - "docs@51b7fdc:src/pages/components/data-display/MChip.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/components/chips"
verified: { by: "c04-data-lists-cards", at: "2026-11-27", method: "test-read" }
---

## Summary

`MChip` is a compact 32 px element with two modes. Without `type` it is a generic tone-coloured label (a status, a tag) that is a `span`, or a `button` with `clickable`. With `type` (`assist`, `filter`, `input`, `suggestion`) it is one of M3's four chips: always interactive, styled by the spec (source: pkg:src/components/MChip.vue:2-12; pkg:src/components/MChip.vue:192-264).

## Usage

### When to use

- Showing a status or category next to a record: a generic chip with a `tone` (`success`, `error`, `primary`...) (source: pkg:src/components/MChip.vue:19-20; pkg:src/components/MChip.vue:95-102).
- Toggle filters above a list: `type="filter"` with `v-model:selected` (source: pkg:src/__tests__/MChip.test.ts:35-44).
- A removable value the user entered or picked: `type="input"` with `removable` and `@remove` (source: pkg:src/__tests__/MChip.test.ts:46-55).
- Quick suggested actions (`suggestion`) and contextual actions (`assist`) (source: pkg:src/components/MChip.vue:38-44).

### When not to use

- Entering many tags in a field with typing and completion: `MTagInput`.
- A primary action: `MButton`; an exclusive mode switch of 2-5 options: `MSegmentedButton`.
- A count or dot on another element: `MBadge`.
- Touch-first primary controls on the worker's phone: a chip is 32 px high (`h-8`), under the 48 px target (source: pkg:src/components/MChip.vue:196; pkg:src/components/MChip.vue:242).

## Anatomy and variants

| Mode | Element | Look | Source |
|---|---|---|---|
| generic (no `type`) | `span`; `button` when `clickable` | `tone`: neutral unselected = outlined (`outline-variant`), other tones a `*-container` fill; `rounded-md`, `rounded-full` when `selected` | pkg:src/components/MChip.vue:81-108; pkg:src/components/MChip.vue:237-264 |
| `assist` | `span` wrapping a `button` | outlined, label `on-surface`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:134; pkg:src/components/MChip.vue:140-143; pkg:src/__tests__/MChip.test.ts:21-26 |
| `suggestion` | same | outlined, label `on-surface-variant`, icon `primary`, 8 px corner | pkg:src/components/MChip.vue:134-143 |
| `filter` | same | outlined; selected: `secondary-container`, pill-shaped, a check slides in when there is no `icon` | pkg:src/components/MChip.vue:125-133; pkg:src/components/MChip.vue:162-177 |
| `input` | `span` with the main button and a separate remove button | like filter; optional 24 px `#avatar`; 12 px corner | pkg:src/components/MChip.vue:121-123; pkg:src/components/MChip.vue:201-234 |

- `elevated` (typed assist, filter and suggestion only) replaces the outline with `surface-container-low` and elevation 1 (source: pkg:src/components/MChip.vue:129-137).
- `tone` is ignored for typed chips (source: pkg:src/components/MChip.vue:3-5).
- `icon` is a leading Material Symbol (18 px); `trailingIcon` is a trailing one for typed chips, for example `arrow_drop_down` on a filter chip that opens a menu (source: pkg:src/components/MChip.vue:47-48; pkg:src/components/MChip.vue:222).
- `tone` can also be any CSS colour string: the chip then uses it for the text and a faint fill (source: pkg:src/components/MChip.vue:64-75).

## Behavior

- **Generic chip.** Emits `click` only when `clickable` and not `disabled`. `selected` only changes the look; a generic chip never emits `update:selected` (source: pkg:src/components/MChip.vue:250; pkg:src/components/MChip.vue:179-183).
- **Typed chips** are always buttons: a click emits `click`; for `filter` and `input` it first emits `update:selected` with the negated `selected` (source: pkg:src/components/MChip.vue:179-183; pkg:src/__tests__/MChip.test.ts:35-44).
- **Controlled state.** The chip does not keep its own `selected`: without `v-model:selected` (or `:selected` updated by you) a filter chip never changes (inferred from source: pkg:src/components/MChip.vue:179-183).
- **Remove.** `removable` shows an X: on a generic chip inside it, on an `input` chip as a separate button. It emits `remove` and stops propagation, so `click` is not emitted (source: pkg:src/components/MChip.vue:254-263; pkg:src/components/MChip.vue:224-234; pkg:src/__tests__/MChip.test.ts:46-55). `removable` has no effect on assist, filter and suggestion chips (inferred from source: pkg:src/components/MChip.vue:225).
- **Disabled.** Label and icons drop to 38% `on-surface`; generic chips disable the button only when `clickable`; typed chips disable the main and remove buttons (source: pkg:src/components/MChip.vue:77-87; pkg:src/components/MChip.vue:125-132; pkg:src/__tests__/MChip.test.ts:57-62).
- **Shape morph.** Filter and input chips animate their corner on a fast-spatial spring: 12 px at rest, 16 px selected, 8 px pressed (set inline after mount) (source: pkg:src/components/MChip.vue:163-172; pkg:src/components/MChip.vue:156).
- **Feedback.** Hover 8% and press 12% state layer (`before:bg-current`), ring in `secondary` for keyboard focus (source: pkg:src/components/MChip.vue:185-189; pkg:src/components/MChip.vue:203-204).

## Styling

- Tone maps to container roles: `neutral` and `secondary` to `secondary-container`, `primary`, `tertiary`, `error` and `success` to their `*-container` and `on-*-container` pairs. Prefer a named tone to a CSS colour so that dark mode and contrast follow the theme (source: pkg:src/components/MChip.vue:95-102).
- A CSS colour is applied by appending `22` to the string (`tone + '22'`), which is a valid alpha only for a 6-digit hex (six digits after the hash); names, `rgb()` and `hsl()` give an invalid background (inferred from source: pkg:src/components/MChip.vue:71-74).
- Width: set `class="max-w-32"` on the chip to limit it; the typed label is `whitespace-nowrap` and does not truncate by itself (source: pkg:src/components/MChip.vue:221).
- Do not restyle corner radius with `rounded-*`: filter and input chips write `border-radius` inline from the spring (source: pkg:src/components/MChip.vue:168).

## Accessibility

- Filter and input chips set `aria-pressed` on the main button; assist and suggestion do not (source: pkg:src/components/MChip.vue:206; pkg:src/__tests__/MChip.test.ts:42).
- The remove buttons have the label `locale.remove` ("Remove" by default); provide a Polish locale to localise it (source: pkg:src/components/MChip.vue:229; pkg:src/components/MChip.vue:258; pkg:src/composables/useLocale.ts:655; pkg:src/__tests__/MChip.test.ts:17-19).
- A generic non-clickable chip is a plain `span`: not focusable, not announced as a control (source: pkg:src/components/MChip.vue:238-241).
- Focus: typed chips ring the whole container when the inner button is focus-visible (source: pkg:src/components/MChip.vue:196).
- Status conveyed only by tone colour is not accessible: keep the text ("Zebrane", "Błąd") and optionally an `icon` (inferred from source: pkg:src/components/MChip.vue:252).
- The check that slides in on a selected filter chip is `aria-hidden`; the state is exposed by `aria-pressed` (source: pkg:src/components/MChip.vue:218; pkg:src/__tests__/MChip.test.ts:42-43).

## SSR / Nuxt

- Server output has the base classes (`rounded-md` or `rounded-sm`); the inline corner radius and the check width are written after mount by `useSpring`, so a selected filter chip may change shape on hydration (inferred from source: pkg:src/components/MChip.vue:163-172; pkg:src/composables/_useSpring.ts:5).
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

### Scenario: Base status as a chip in a row (Nuxt)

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

The status name from Base stays verbatim; the span truncates it with an ellipsis and `title` shows the full name. A generic chip has `overflow-hidden`, so the width limit clips cleanly (source: pkg:src/components/MChip.vue:242).

## Pitfalls

- A generic `selected` chip does nothing on click: it has no `update:selected`. Use `type="filter"` for toggles (source: pkg:src/components/MChip.vue:179-183; pkg:src/components/MChip.vue:250).
- `clickable` is needed for a generic chip to be a button; typed chips do not need it (source: pkg:src/components/MChip.vue:238-241; pkg:src/components/MChip.vue:201-212).
- `tone` with a non-hex CSS colour breaks the fill (see Styling) (inferred from source: pkg:src/components/MChip.vue:71-74).
- `removable` on a typed chip other than `input` is silently ignored (inferred from source: pkg:src/components/MChip.vue:225).
- The `#avatar` slot is used only by `input` chips (source: pkg:src/components/MChip.vue:122; pkg:src/components/MChip.vue:213-215).
- Disabled chips no longer use one blanket opacity; do not add `opacity-*` to dim them (source: lib@9a05736:CHANGELOG.md:855).
- A very long label makes a typed chip wide: it never wraps or truncates (source: pkg:src/components/MChip.vue:221).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MChip.vue; site: https://m3ui.dev/components/data-display/mchip.
- Example applications using `MChip`: chat, dashboard, desktop, feed, files, flick, floor, forge, mail, music, org, photo, recipes, roadmap, shifts, store, travel (upstream `src/examples`).
