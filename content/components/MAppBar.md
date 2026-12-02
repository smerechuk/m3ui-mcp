---
name: MAppBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAppBar }
related: [MTopAppBar, MAppBarWithSearch, MBottomAppBar, MToolbar, MIconButton]
keywords: [app bar, header bar, simple header, title bar, slot bar, generic bar, top bar, pasek aplikacji, pasek tytułowy, nagłówek, prosty nagłówek, pasek górny, tytuł ekranu]
sources:
  - "pkg:src/components/MAppBar.vue:1-58"
  - "pkg:src/components/MIconButton.vue:17-33"
  - "pkg:src/components/MTopAppBar.vue:234"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:969"
  - "docs@b784151:src/pages/components/navigation/MAppBar.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A plain slot-based bar with a leading, a default and a trailing area, in a 64px or 48px row. It is not an M3 component: it
has no scroll behaviour, no title typography and no navigation button of its own (source: pkg:src/components/MAppBar.vue:2-9).

## Usage

### When to use

- A simple strip above a card, a panel or a dialog body that holds a title and a few icon buttons, where
  `MTopAppBar`'s layouts would be too much.
- A dense (48px) bar inside a small container, for example the header of a side panel or a table card.

### When not to use

- The main page header of a screen: use `MTopAppBar` (title element, scroll behaviours, navigation button). `MAppBar`
  does not render a heading, so the page would have no `<h1>` unless you add one (source: pkg:src/components/MAppBar.vue:29-58).
- A bar with a search field: `MAppBarWithSearch` or `MSearchBar`. Bottom actions: `MBottomAppBar`. Grouping actions as
  a pill or a docked strip: `MToolbar`.

## Anatomy and variants

- Root `<div>` (not `<header>`) with `bg-<color> text-on-<color>` from `color`: `surface` (default), `primary`,
  `secondary`, `tertiary`. These are the plain roles, not the `-container` roles that `MBottomAppBar` and `MToolbar` use
  (source: pkg:src/components/MAppBar.vue:21-26).
- One inner row, `h-16` (64px), or `h-12` (48px) with `dense`, with `px-4` and `gap-2`; the `leading` and `trailing`
  wrappers only render when their slot is passed, and the default slot fills the rest with `overflow-hidden`
  (source: pkg:src/components/MAppBar.vue:38-56).
- `elevated` adds `shadow-elevation-2`; `bordered` adds a bottom `border-outline-variant` border (source: pkg:src/components/MAppBar.vue:34-35).

## Behavior

- Purely presentational: no state, no events, no two-way binding, no scroll handling (inferred from source: pkg:src/components/MAppBar.vue:10-58).
- The default slot content is not styled as a title: put your own `text-title-large` element in it (the demo does the
  same: docs@b784151:src/pages/components/navigation/MAppBar.vue).
- `class`, `style` and other attributes fall through to the root `<div>` (single root; inferred from source: pkg:src/components/MAppBar.vue:30).

## Styling

- Colours, height and shadow come only from the props above; the bar is `w-full`. To change them from outside use a
  class on the component (it lands on the root) rather than copying the markup.
- With a coloured bar the icon buttons in the slots keep their own colour (the default `MIconButton` tone is
  `on-surface-variant`, source: lib@5999b7c:CHANGELOG.md:969): set `MIconButton.contentColor` (an M3 role such as `on-primary`, or any CSS
  colour) on the button (source: pkg:src/components/MIconButton.vue:29-32; pkg:src/components/MIconButton.vue:73-77).

## Accessibility

- No landmark and no heading: wrap it in `<header>` yourself when it is the page banner, and give icon-only buttons a
  `label` (it is optional in `MIconButton` but is the button's only accessible name, source: pkg:src/components/MIconButton.vue:17-18; pkg:src/components/MIconButton.vue:233). The bar does not add any ARIA (searched the template: no `role` or `aria-` attribute).
- Contrast: `primary`, `secondary` and `tertiary` pair the role with `on-<role>` text, which the theme guarantees; any
  text you add in another colour is yours to check.

## SSR / Nuxt

Renders identically on the server and the client; nothing depends on `window` (source: pkg:src/components/MAppBar.vue:10-58).
In Nuxt it is auto-imported as `<MAppBar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAppBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAppBar>
    <span class="text-title-large">Panel</span>
  </MAppBar>
</template>
```

### Typical: back button, title and actions

```vue
<script setup lang="ts">
import { MAppBar, MIconButton } from '@m3ui-vue/m3ui-vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ back: []; search: []; more: [] }>()
</script>

<template>
  <MAppBar bordered>
    <template #leading>
      <MIconButton icon="arrow_back" label="Wróć" @click="emit('back')" />
    </template>
    <h2 class="truncate text-title-large">{{ title }}</h2>
    <template #trailing>
      <MIconButton icon="search" label="Szukaj" @click="emit('search')" />
      <MIconButton icon="more_vert" label="Więcej" @click="emit('more')" />
    </template>
  </MAppBar>
</template>
```

### Advanced: dense coloured bar for a card header

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAppBar, MCard, MIconButton } from '@m3ui-vue/m3ui-vue'

const selected = ref(3)
</script>

<template>
  <MCard variant="outlined" class="overflow-hidden">
    <MAppBar color="secondary" dense>
      <template #leading>
        <MIconButton icon="close" label="Wyczyść zaznaczenie" content-color="on-secondary" @click="selected = 0" />
      </template>
      <span class="text-title-medium">Zaznaczono: {{ selected }}</span>
      <template #trailing>
        <MIconButton icon="print" label="Drukuj etykiety" content-color="on-secondary" />
      </template>
    </MAppBar>
    <div class="p-4 text-body-medium">Lista zamówień</div>
  </MCard>
</template>
```

### Scenario: header of the admin side panel (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <MAppBar dense bordered>
    <template #leading>
      <MIconButton icon="close" label="Zamknij panel" @click="open = false" />
    </template>
    <span class="truncate text-title-medium">Szczegóły zamówienia</span>
  </MAppBar>
</template>
```

## Pitfalls

- It looks like an app bar but is a `<div>`: screen readers get no banner and no title unless you add them.
- `dense` makes the row 48px high, which leaves 4px above and below a 40px icon button; on touch screens prefer the
  default 64px (inferred from source: pkg:src/components/MAppBar.vue:40).
- Coloured variants do not recolour slot content; see Styling.
- For a real top-of-screen bar that reacts to scrolling, switching to `MTopAppBar` later changes the root to `<header>`
  and the title to an `<h1>`; re-check your CSS selectors (source: pkg:src/components/MTopAppBar.vue:234).
- The default slot box is `flex flex-1 items-center overflow-hidden` with no `truncate`: a long title is clipped without an ellipsis unless you put `truncate` on your own element (a flex child needs `min-w-0` too). The bar is not sticky or fixed: root is a plain `w-full` div, so add `sticky top-0 z-10` yourself; `dense` makes the inner row `h-12`, otherwise `h-16` (source: pkg:src/components/MAppBar.vue:30-50).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MAppBar.vue
- Site: https://m3ui.dev/components/navigation/mappbar (Markdown: https://m3ui.dev/components/navigation/mappbar.md)
- Not used by any of the 22 example apps (inferred from a search of `src/examples` at docs@b784151).
