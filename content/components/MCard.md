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
  - "lib@9a05736:CHANGELOG.md:821"
  - "lib@9a05736:CHANGELOG.md:856"
  - "docs@51b7fdc:src/pages/components/data-display/MCard.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/components/cards"
verified: { by: "c04-data-lists-cards", at: "2026-11-27", method: "source-read" }
---

## Summary

`MCard` is a rounded surface that groups related content: three M3 variants (`elevated`, `filled`, `outlined`), an optional header image or media slot, a title and subtitle block, free content, and a right-aligned action row. With `clickable` the whole card becomes a keyboard-reachable button (source: pkg:src/components/MCard.vue:1-10; pkg:src/components/MCard.vue:131-169).

## Usage

### When to use

- Grouping one logical item with its actions: a collection summary, a settings block, a form section on the manager's screen (source: pkg:src/components/MCard.vue:156-168).
- A card the user taps to open a detail: `clickable` plus `@click` (source: pkg:src/components/MCard.vue:115-128).
- A background for rows: a flat `MList` has no surface of its own, so put it in a card (source: pkg:src/components/MCard.vue:100-104; https://m3.material.io/components/cards).

### When not to use

- A number with a label and trend: `MStatCard`.
- A single row with leading and trailing parts: `MListItem`.
- A collapsible section: `MExpansionPanel`.
- A blocking decision: `MDialog`.
- A card that contains other independent buttons and is itself `clickable`: nested interactive controls conflict with the card's keyboard handler (see Pitfalls).

## Anatomy and variants

| Variant | Container | Resting elevation | Hover / pressed (clickable) | Source |
|---|---|---|---|---|
| `elevated` (default) | `surface-container-low` | level 1 | level 2 / level 1 | pkg:src/components/MCard.vue:84; pkg:src/components/MCard.vue:101 |
| `filled` | `surface-container-highest` | none | level 1 / none | pkg:src/components/MCard.vue:85; pkg:src/components/MCard.vue:102 |
| `outlined` | `surface` with a 1 px `outline-variant` border | none | level 1 / none; focus darkens the border to `on-surface` | pkg:src/components/MCard.vue:86; pkg:src/components/MCard.vue:103 |

- All variants share a 12 px corner (`rounded-md`) and clip their content (`overflow-hidden`) (source: pkg:src/components/MCard.vue:56-60; pkg:src/components/MCard.vue:133).
- `elevated` (boolean) forces the elevated look whatever `variant` says (source: pkg:src/components/MCard.vue:46).
- Parts, top to bottom: media (`image` or the `#media` slot; default height `h-48`), header (`#header` or `title` + `subtitle`; padding `px-4 pt-4 pb-2`), the default slot (raw, no padding), and the `#actions` row (`flex justify-end gap-2 px-4 pt-2 pb-4`) (source: pkg:src/components/MCard.vue:146-168).
- The default slot has no padding: add your own (`class="p-4"` on a wrapper) (source: pkg:src/components/MCard.vue:164).
- `title` renders an `h3` (`title-large`); `subtitle` is a `body-medium` paragraph in `on-surface-variant` (source: pkg:src/components/MCard.vue:159-162).

## Behavior

- **`clickable`.** Adds `role="button"`, `tabindex="0"`, a pointer cursor, hover/press elevation, an 8% hover and 12% pressed state layer, and a focus indicator (a `secondary` ring for elevated and filled; a darker border for outlined) (source: pkg:src/components/MCard.vue:100-113; pkg:src/components/MCard.vue:136-142).
- **Activation.** MCard declares no emits: the click listener is a plain attribute (`@click`) on the root div. Enter and Space (`keydown`) call `preventDefault()` and then `.click()` on the root, so the same `@click` handler runs for mouse and keyboard (source: pkg:src/components/MCard.vue:117-128).
- **`disabled`.** The card gets its own disabled colours per variant (not just dimmed content), `cursor-not-allowed` and `pointer-events-none` (also without `clickable`); with `clickable` it keeps `role="button"` plus `aria-disabled="true"` but has no `tabindex` and ignores keys (source: pkg:src/components/MCard.vue:76-89; pkg:src/components/MCard.vue:115; pkg:src/components/MCard.vue:137-142; lib@9a05736:CHANGELOG.md:821).
- **State layer** is a `before:` pseudo-element, so the card keeps its own tone underneath (source: pkg:src/components/MCard.vue:106-113; lib@9a05736:CHANGELOG.md:856).
- **Field background.** The card sets the CSS variable `--field-bg` to its own surface colour, so outlined text-field labels inside the card match the card without the `fieldBg` prop (source: pkg:src/components/MCard.vue:48-54; pkg:src/components/MCard.vue:139).
- **Image.** `image` renders an `img` with `object-cover` filling a box of `imageHeight` (a Tailwind class, default `h-48`); `imageAlt` defaults to an empty string (decorative). When `image` is empty and `#media` is present the slot is used instead (source: pkg:src/components/MCard.vue:146-154).
- **Header.** The `#header` slot replaces `title` / `subtitle` completely (source: pkg:src/components/MCard.vue:156-162).

## Styling

- Do not override the container colour with `bg-*` classes: the variant already picks one class set so that two background utilities never compete (source: pkg:src/components/MCard.vue:56-75). Choose a variant instead.
- Width, margin and the inner padding of your content are free (`class` lands on the root div: inferred from source: pkg:src/components/MCard.vue:132).
- `imageHeight` takes a Tailwind class such as `h-32`. A class that appears only in a string prop must still be present in the app's scanned sources for the utility to be generated (inferred from source: pkg:src/components/MCard.vue:146).
- On a manager screen use `outlined` for dense dashboards and `filled` to separate a card on a `surface` page; `elevated` suits a card floating above a `surface-container` background. This is guidance for Packio, not a statement from the M3 page; M3 only describes the three types and their relative emphasis (https://m3.material.io/components/cards).

## Accessibility

- A non-clickable card is a plain `div` with no role. A `clickable` card has `role="button"`, so everything inside it is presented as the button's name: keep its content short, and do not put headings or lists in it that users need to navigate (source: pkg:src/components/MCard.vue:140).
- Give a clickable card an accessible name that makes sense alone: `aria-label` falls through to the root (inferred from source: pkg:src/components/MCard.vue:132).
- `imageAlt` is empty by default: set it when the picture carries information (source: pkg:src/components/MCard.vue:150).
- Focus is visible for keyboard users on all variants (ring or border) (source: pkg:src/components/MCard.vue:100-104).
- A card is at least as tall as its content; for tap targets keep the whole card at least 48 px in height on phones (inferred from source: pkg:src/components/MCard.vue:131-169).

## SSR / Nuxt

- Pure template: renders the same on server and client, with no lifecycle hooks (source: pkg:src/components/MCard.vue:11-129).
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

### Scenario: a settings section on the manager's page (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const saving = ref(false)
const emit = defineEmits<{ save: [] }>()
</script>

<template>
  <MCard variant="outlined" title="Synchronizacja z Base" subtitle="Częstotliwość zależy od limitu konta">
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

- A `clickable` card containing buttons or links: the card's `keydown` handler runs for key events bubbling from children, calls `preventDefault()` and clicks the card, so pressing Enter or Space on an inner button can trigger the card's `@click` instead of the button's own (inferred from source: pkg:src/components/MCard.vue:122-128). Keep clickable cards free of other controls or put actions outside the card.
- `@click` fires on the root `div` for any click inside, including clicks on text selection or nested elements (inferred from source: pkg:src/components/MCard.vue:120-121).
- `disabled` blocks pointer events even on a non-clickable card, which also disables buttons inside it (source: pkg:src/components/MCard.vue:137).
- `title` is always an `h3`; in a page with a different heading level use the `#header` slot (source: pkg:src/components/MCard.vue:159-160).
- The card has no `loading` state and no built-in padding for the default slot (source: pkg:src/components/MCard.vue:164).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/data-display/MCard.vue; site: https://m3ui.dev/components/data-display/mcard.
- No example application imports `MCard` directly (source: docs@51b7fdc:src/examples/registry.ts).
