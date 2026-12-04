---
name: MCard
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Cards"
  url: "https://m3.material.io/components/cards"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCard }
related: [MList, MListItem, MStatCard, MButton, MChip, MDivider, MExpansionPanel, MDialog]
keywords: [card, surface, container, elevated card, filled card, outlined card, clickable card, panel, tile, media card, karta, kafelek, kontener, powierzchnia, karta klikalna, karta z obrazem]
sources:
  - "pkg:src/components/MCard.vue"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:964"
  - "lib@63e26b0:CHANGELOG.md:999"
  - "docs@a6d865f:src/pages/components/data-display/MCard.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/cards"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCard` is a rounded surface that groups related content: three M3 variants (`elevated`, `filled`, `outlined`), an optional header image or media slot, a title and subtitle block, free content, and a right-aligned action row. With `clickable` the whole card becomes a keyboard-reachable button (source: pkg:src/components/MCard.vue:1-10; pkg:src/components/MCard.vue:132-171).

## Usage

### When to use

- Grouping one logical item with its actions: a collection summary, a settings block, or a form section (source: pkg:src/components/MCard.vue:158-170).
- A card the user taps to open a detail: `clickable` plus `@click` (source: pkg:src/components/MCard.vue:116-129).
- A background for rows: a flat `MList` has no surface of its own, so put it in a card (source: pkg:src/components/MCard.vue:101-105; https://m3.material.io/components/cards).

### When not to use

- A number with a label and trend: `MStatCard`.
- A single row with leading and trailing parts: `MListItem`.
- A collapsible section: `MExpansionPanel`.
- A blocking decision: `MDialog`.
- A card that contains other independent buttons and is itself `clickable`: nested interactive controls conflict with the card's keyboard handler (see Pitfalls).

## Anatomy and variants

| Variant | Container | Resting elevation | Hover / pressed (clickable) | Source |
|---|---|---|---|---|
| `elevated` (default) | `surface-container-low` | level 1 | level 2 / level 1 | pkg:src/components/MCard.vue:85; pkg:src/components/MCard.vue:102 |
| `filled` | `surface-container-highest` | none | level 1 / none | pkg:src/components/MCard.vue:86; pkg:src/components/MCard.vue:103 |
| `outlined` | `surface` with a 1 px `outline-variant` border | none | level 1 / none; focus darkens the border to `on-surface` | pkg:src/components/MCard.vue:87; pkg:src/components/MCard.vue:104 |

- All variants share a 12 px corner (`rounded-md`) and clip their content (`overflow-hidden`) (source: pkg:src/components/MCard.vue:57-61; pkg:src/components/MCard.vue:135).
- `elevated` (boolean) forces the elevated look whatever `variant` says (source: pkg:src/components/MCard.vue:47).
- Parts, top to bottom: media (`image` or the `#media` slot; default height `h-48`), header (`#header` or `title` + `subtitle`; padding `px-4 pt-4 pb-2`), the default slot (raw, no padding), and the `#actions` row (`flex justify-end gap-2 px-4 pt-2 pb-4`) (source: pkg:src/components/MCard.vue:148-170).
- The default slot has no padding: add your own (`class="p-4"` on a wrapper) (source: pkg:src/components/MCard.vue:166).
- `title` renders an `h3` (`title-large`); `subtitle` is a `body-medium` paragraph in `on-surface-variant` (source: pkg:src/components/MCard.vue:161-164).

## Behavior

- **`clickable`.** Adds `role="button"`, `tabindex="0"`, a pointer cursor, hover/press elevation, an 8% hover and 10% pressed state layer (12% before 1.10.0), a press ripple (since 1.10.0), and a focus indicator (a `secondary` ring for elevated and filled; a darker border for outlined) (source: pkg:src/components/MCard.vue:101-114; pkg:src/components/MCard.vue:138-144).
- **Activation.** MCard declares no emits: the click listener is a plain attribute (`@click`) on the root div. Enter and Space (`keydown`) call `preventDefault()` and then `.click()` on the root, so the same `@click` handler runs for mouse and keyboard (source: pkg:src/components/MCard.vue:118-129).
- **`disabled`.** The card gets its own disabled colours per variant (not just dimmed content), `cursor-not-allowed` and `pointer-events-none` (also without `clickable`); with `clickable` it keeps `role="button"` plus `aria-disabled="true"` but has no `tabindex` and ignores keys (source: pkg:src/components/MCard.vue:77-90; pkg:src/components/MCard.vue:116; pkg:src/components/MCard.vue:139-144; lib@63e26b0:CHANGELOG.md:964).
- **State layer** is a `before:` pseudo-element, so the card keeps its own tone underneath (source: pkg:src/components/MCard.vue:107-114; lib@63e26b0:CHANGELOG.md:999).
- **Field background.** The card sets the CSS variable `--field-bg` to its own surface colour, so outlined text-field labels inside the card match the card without the `fieldBg` prop (source: pkg:src/components/MCard.vue:49-55; pkg:src/components/MCard.vue:141).
- **Image.** `image` renders an `img` with `object-cover` filling a box of `imageHeight` (a Tailwind class, default `h-48`); `imageAlt` defaults to an empty string (decorative). When `image` is empty and `#media` is present the slot is used instead (source: pkg:src/components/MCard.vue:148-156).
- **Header.** The `#header` slot replaces `title` / `subtitle` completely (source: pkg:src/components/MCard.vue:158-164).

## Styling

- Do not override the container colour with `bg-*` classes: the variant already picks one class set so that two background utilities never compete (source: pkg:src/components/MCard.vue:57-76). Choose a variant instead.
- Width, margin and the inner padding of your content are free (`class` lands on the root div: inferred from source: pkg:src/components/MCard.vue:133).
- `imageHeight` takes a Tailwind class such as `h-32`. A class that appears only in a string prop must still be present in the app's scanned sources for the utility to be generated (inferred from source: pkg:src/components/MCard.vue:148).
- Use `outlined` for dense dashboards and `filled` to separate a card on a `surface` page; `elevated` suits a card floating above a `surface-container` background (general guidance based on the three M3 card types and their relative emphasis: https://m3.material.io/components/cards).

## Accessibility

- A non-clickable card is a plain `div` with no role. A `clickable` card has `role="button"`, so everything inside it is presented as the button's name: keep its content short, and do not put headings or lists in it that users need to navigate (source: pkg:src/components/MCard.vue:142).
- Give a clickable card an accessible name that makes sense alone: `aria-label` falls through to the root (inferred from source: pkg:src/components/MCard.vue:133).
- `imageAlt` is empty by default: set it when the picture carries information (source: pkg:src/components/MCard.vue:152).
- Focus is visible for keyboard users on all variants (ring or border) (source: pkg:src/components/MCard.vue:101-105).
- A card is at least as tall as its content; for tap targets keep the whole card at least 48 px in height on phones (inferred from source: pkg:src/components/MCard.vue:132-171).

## SSR / Nuxt

- Pure template: renders the same on server and client, with no lifecycle hooks (source: pkg:src/components/MCard.vue:12-130).
- Auto-imported as `<MCard>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCard title="Zbiórka 14" subtitle="12 zamówień, 38 pozycji" class="max-w-sm" />
</template>
```

### Typical: card with content and actions

```vue
<script setup lang="ts">
import { MButton, MCard } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ open: []; cancel: [] }>()
</script>

<template>
  <MCard variant="outlined" title="Wysyłka DPD" subtitle="Odbiór o 14:00" class="max-w-sm">
    <p class="px-4 pb-2 text-body-medium text-on-surface-variant">Do spakowania: 7 paczek.</p>
    <template #actions>
      <MButton variant="text" @click="emit('cancel')">Anuluj</MButton>
      <MButton variant="filled" @click="emit('open')">Otwórz</MButton>
    </template>
  </MCard>
</template>
```

### Advanced: clickable media card with a custom header

```vue
<script setup lang="ts">
import { MCard, MChip } from '@m3ui-vue/m3ui-vue'

defineProps<{ name: string; location: string; photo?: string; blocked?: boolean }>()
const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <MCard
    variant="filled"
    clickable
    :disabled="blocked"
    :image="photo"
    image-alt=""
    image-height="h-32"
    :aria-label="`Produkt ${name}`"
    class="max-w-xs"
    @click="emit('select')"
  >
    <template #header>
      <p class="text-title-medium text-on-surface">{{ name }}</p>
      <p class="text-body-small text-on-surface-variant">{{ location }}</p>
    </template>
    <div class="px-4 pb-4">
      <MChip icon="inventory_2">{{ blocked ? 'Zablokowany' : 'Dostępny' }}</MChip>
    </div>
  </MCard>
</template>
```

### Scenario: a settings section card (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const saving = ref(false)
const emit = defineEmits<{ save: [] }>()
</script>

<template>
  <MCard variant="outlined" title="Synchronizacja z API" subtitle="Częstotliwość zależy od limitu konta">
    <div class="px-4 pb-2">
      <slot />
    </div>
    <template #actions>
      <MButton variant="filled" :loading="saving" @click="emit('save')">Zapisz</MButton>
    </template>
  </MCard>
</template>
```

## Pitfalls

- A `clickable` card containing buttons or links: the card's `keydown` handler runs for key events bubbling from children, calls `preventDefault()` and clicks the card, so pressing Enter or Space on an inner button can trigger the card's `@click` instead of the button's own (inferred from source: pkg:src/components/MCard.vue:123-129). Keep clickable cards free of other controls or put actions outside the card.
- `@click` fires on the root `div` for any click inside, including clicks on text selection or nested elements (inferred from source: pkg:src/components/MCard.vue:121-122).
- `disabled` blocks pointer events even on a non-clickable card, which also disables buttons inside it (source: pkg:src/components/MCard.vue:139).
- `title` is always an `h3`; in a page with a different heading level use the `#header` slot (source: pkg:src/components/MCard.vue:161-162).
- The card has no `loading` state and no built-in padding for the default slot (source: pkg:src/components/MCard.vue:166).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MCard.vue; site: https://m3ui.dev/components/data-display/mcard.
- No example application imports `MCard` directly (source: docs@a6d865f:src/examples/registry.ts).
