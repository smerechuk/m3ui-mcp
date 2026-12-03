---
id: layout-adaptive
group: foundations
title: "Adaptive layout: window size classes and canonical layouts"
titlePl: "Układ adaptacyjny: klasy rozmiaru okna i układy kanoniczne"
summary: "M3 changes layout at width breakpoints (compact, medium, expanded, large, extra-large) and offers three canonical layouts (list-detail, supporting pane, feed); M3UI has useWindowSizeClass plus components that measure their own width: MNavigationSuite, MListDetail, MSupportingPane."
summaryPl: "M3 zmienia układ na progach szerokości (compact, medium, expanded, large, extra-large) i oferuje trzy układy kanoniczne (list-detail, supporting pane, feed); M3UI ma useWindowSizeClass oraz komponenty mierzące własną szerokość: MNavigationSuite, MListDetail, MSupportingPane."
keywords: [adaptive, responsive, breakpoint, window size class, compact, medium, expanded, list-detail, supporting pane, feed, navigation rail, navigation bar, tablet, phone, adaptacyjny, responsywny, punkt przerwania, klasa rozmiaru okna, telefon, lista i szczegóły]
principles:
  - id: size-classes
    statement: "Design for width classes, not devices: compact under 600, medium 600-839, expanded 840-1199, large 1200-1599, extra-large from 1600; most vertically scrolling apps only need the width classes."
    statementPl: "Projektuj dla klas szerokości, nie urządzeń: compact poniżej 600, medium 600-839, expanded 840-1199, large 1200-1599, extra-large od 1600; większość aplikacji przewijanych pionowo wystarczy same klasy szerokości."
    url: "https://m3.material.io/blog/material-you-large-screens"
    mechanisms:
      - kind: composable
        ref: "useWindowSizeClass"
        note: "Reactive width, height, widthClass, heightClass; with an element argument it classifies that element's own size. Height classes: compact under 480, medium under 900, expanded above."
      - kind: composable
        ref: "widthSizeClass"
        note: "Pure function width px to class; heightSizeClass for height."
    gap: null
  - id: measure-the-container
    statement: "Adapt to the space a component actually gets (a column, a dialog, a split-screen window), not only to the physical screen."
    statementPl: "Dostosowuj się do miejsca, które komponent faktycznie dostaje (kolumna, dialog, okno w trybie podzielonym), a nie tylko do ekranu fizycznego."
    url: "https://m3.material.io/foundations/layout/canonical-examples/overview"
    mechanisms:
      - kind: composable
        ref: "useWindowSizeClass"
        note: "Pass a template ref: it observes offsetWidth and offsetHeight with a ResizeObserver."
      - kind: component
        ref: "MListDetail"
        note: "Measures its own width, so it works inside a column or dialog."
    gap: null
  - id: list-detail
    statement: "List-detail shows one pane at compact widths (list or detail, with a way back) and two panes side by side from expanded; medium may use either, one pane recommended."
    statementPl: "List-detail pokazuje jeden panel przy szerokości compact (lista albo szczegóły, z drogą powrotną) i dwa obok siebie od expanded; medium może użyć obu opcji, zalecany jest jeden panel."
    url: "https://m3.material.io/foundations/layout/canonical-examples/list-detail"
    mechanisms:
      - kind: component
        ref: "MListDetail"
        note: "Two panes from expanded (840px), otherwise one with the detail sliding over the list; v-model:showDetail and a back() action in the detail slot. List width 360px, 412px from large. Both panes stay mounted, the hidden one is inert."
      - kind: prop
        ref: "MListDetail.showDetail"
        note: "Which pane shows when only one fits."
    gap: null
  - id: supporting-pane
    statement: "A supporting pane sits beside the main content when there is room for two panes and moves below it, or into a bottom sheet, when there is not."
    statementPl: "Panel pomocniczy leży obok głównej treści, gdy jest miejsce na dwa panele, a przesuwa się pod nią lub do arkusza dolnego, gdy go brak."
    url: "https://m3.material.io/foundations/layout/canonical-examples/overview"
    mechanisms:
      - kind: component
        ref: "MSupportingPane"
        note: "Beside from 840px; below it, or in an MBottomSheet with singlePane=\"sheet\" (open, sheetTitle). Width 360px, 412px from large."
      - kind: prop
        ref: "MSupportingPane.singlePane"
        note: "'below' or 'sheet'."
    gap: null
  - id: navigation-follows-width
    statement: "Switch the navigation component by size: a bottom navigation bar on compact windows, a navigation rail on larger ones, a drawer for deep or wide structures."
    statementPl: "Komponent nawigacji zmieniaj według rozmiaru: dolny pasek nawigacji dla okien compact, szyna nawigacji dla większych, szuflada dla głębokich lub szerokich struktur."
    url: "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
    mechanisms:
      - kind: component
        ref: "MNavigationSuite"
        note: "layout='auto': compact width gives MShortNavigationBar, compact height (phone in landscape) the bar with icons beside labels, anything else MNavigationRail; content keeps its state across the swap. Give it a height (h-dvh)."
      - kind: component
        ref: "MNavigationDrawer"
        note: "modal (default) or inline, collapsed icon-only mode."
      - kind: component
        ref: "MNavigationRail"
        note: "alignment, expanded, modal flyout variant."
      - kind: component
        ref: "MNavigationBar"
        note: "Classic 80dp bottom bar; MShortNavigationBar is the 64dp Expressive one."
    gap: null
  - id: css-breakpoints-for-simple-cases
    statement: "Use plain CSS breakpoints for show/hide of fixed pieces; reach for size classes when structure, not visibility, changes."
    statementPl: "Do prostego pokazywania i ukrywania stałych elementów używaj zwykłych punktów przerwania CSS; po klasy rozmiaru sięgaj, gdy zmienia się struktura, a nie widoczność."
    url: "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
    mechanisms:
      - kind: component
        ref: "MResponsive"
        note: "show and hide with Tailwind breakpoints (sm-up, md-down...), pure CSS, no resize listener. Tailwind breakpoints are not the M3 ones."
    gap: null
  - id: server-render-at-real-size
    statement: "Render the first paint at the user's real window size, not compact, so adaptive layouts do not flash the phone layout on a desktop."
    statementPl: "Pierwsze renderowanie wykonuj w rzeczywistym rozmiarze okna użytkownika, a nie compact, aby układy adaptacyjne nie błyskały układem telefonu na komputerze."
    url: "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
    mechanisms:
      - kind: option
        ref: "m3ui.cookies"
        note: "Nuxt module, default true: window size goes in a cookie so SSR renders MNavigationSuite, MListDetail and MSupportingPane at it."
      - kind: option
        ref: "m3ui.viewportHints"
        note: "Default false: Chromium client hints for the very first visit; otherwise a guess phone 412x915, tablet 820x1180, desktop 1280x800."
    gap: null
  - id: shell-slots
    statement: "A product shell has stable regions: navigation, top bar, content, optional bottom bar and a primary action."
    statementPl: "Powłoka produktu ma stałe obszary: nawigacja, górny pasek, treść, opcjonalny dolny pasek i główna akcja."
    url: "https://m3.material.io/foundations/layout/understanding-layout/overview"
    mechanisms:
      - kind: component
        ref: "MAppLayout"
        note: "Slots drawer, header, default, footer, fab; props height and drawerRight."
      - kind: component
        ref: "MTopAppBar"
        note: "Variants center, small, medium, large; scrollBehavior."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/blog/material-you-large-screens"
  - "https://m3.material.io/foundations/layout/canonical-examples/overview"
  - "https://m3.material.io/foundations/layout/canonical-examples/list-detail"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "https://m3.material.io/foundations/layout/understanding-layout/overview"
  - "pkg:src/composables/useWindowSizeClass.ts:5-27"
  - "pkg:src/composables/useWindowSizeClass.ts:35-111"
  - "pkg:src/components/MListDetail.vue:1-159"
  - "pkg:src/styles/theme.css:97-117"
  - "pkg:src/components/MSupportingPane.vue:1-102"
  - "pkg:src/components/MNavigationSuite.vue:62-68"
  - "pkg:src/components/MResponsive.vue:10-17"
  - "pkg:src/composables/viewportHints.ts:17-56"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
  - "nuxt:dist/module.d.mts:41-60"
  - "pkg:README.md"
  - "pkg:dist/api.json"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

M3 calls the layout switch points breakpoints (formerly window size classes): compact 0-599, medium 600-839, expanded
840+, large 1200-1599, extra-large 1600+ (source: https://m3.material.io/foundations/layout/canonical-examples/list-detail).
Three canonical layouts (feed, list-detail, supporting pane) each define compact, medium and expanded versions
(source: https://m3.material.io/foundations/layout/canonical-examples/overview). M3UI uses the same numbers
(600/840/1200/1600 for width, 480/900 for height), CSS px standing in for dp (source:
pkg:src/composables/useWindowSizeClass.ts:5-27). The adaptive components classify **their own box**, not the window
(source: pkg:src/composables/useWindowSizeClass.ts:35-41).

## Principles

### size-classes

Width classes are enough for most vertically scrolling UIs (source:
https://m3.material.io/blog/material-you-large-screens). `useWindowSizeClass()` with no argument tracks the window;
with an element it tracks that element (source: pkg:src/composables/useWindowSizeClass.ts:35-111).

### measure-the-container

Both adaptive layout components say they "measure their own width" (source: pkg:src/components/MListDetail.vue:1-11;
pkg:src/components/MSupportingPane.vue:1-12), so one in a 700px column of a wide window behaves as medium.

### list-detail

Compact: one pane; medium: one recommended or two; expanded and up: two (source:
https://m3.material.io/foundations/layout/canonical-examples/list-detail). `MListDetail` is two-pane for widthClass
other than compact and medium, i.e. from 840 (source: pkg:src/components/MListDetail.vue:59-62); medium always gets one
pane here (inferred from source: pkg:src/components/MListDetail.vue:60). The hidden pane is `inert` and both stay mounted
so the list keeps its scroll position (source: pkg:src/components/MListDetail.vue:100-140).

### supporting-pane

From 840 beside, otherwise below or in a sheet (source: pkg:src/components/MSupportingPane.vue:1-102).

### navigation-follows-width

`MNavigationSuite` mirrors Compose's NavigationSuiteScaffold: compact width bar, compact height bar-medium, else rail
(source: pkg:src/components/MNavigationSuite.vue:62-68; pkg:src/__tests__/adaptiveLayouts.test.ts).

### css-breakpoints-for-simple-cases

`MResponsive` hides by Tailwind utilities only (source: pkg:src/components/MResponsive.vue:10-17); Tailwind's sm/md/lg
(640/768/1024) differ from M3's 600/840/1200 (inferred from source: Tailwind defaults versus
pkg:src/composables/useWindowSizeClass.ts:14-19).

### server-render-at-real-size

Without a known size, SSR renders compact (source: pkg:src/composables/useWindowSizeClass.ts:60-65); the module's
`cookies` and `viewportHints` options fix that (source: nuxt:dist/module.d.mts:41-60;
pkg:src/composables/viewportHints.ts:17-56).

### shell-slots

`MAppLayout` is a plain slot shell (source: pkg:README.md); the adaptive switch of the navigation is `MNavigationSuite`'s
job, not `MAppLayout`'s (inferred from source: pkg:dist/api.json).

## In M3UI

```vue
<!-- nuxt -->
<script setup lang="ts">
const tab = ref('tasks')
const items = [
  { value: 'tasks', label: 'Zadania', icon: 'task_alt' },
  { value: 'history', label: 'Historia', icon: 'history' },
]
const open = ref(false)
</script>

<template>
  <MNavigationSuite v-model="tab" :items="items" class="h-dvh">
    <MListDetail v-model:show-detail="open" class="h-full">
      <template #list>...</template>
      <template #detail="{ back }">...</template>
    </MListDetail>
  </MNavigationSuite>
</template>
```

Check the exact slot props with `get_component MListDetail`. Use `widthClass` in script to choose structure
(`MDataTable` versus a card list), and `MResponsive` for fixed show/hide.

### Spacing scale (`space-*`, since 1.10.0)

`theme.css` defines M3's measurement scale on the 8dp grid as `--spacing-space-*` variables inside `@theme`, so Tailwind
builds every spacing utility from them, next to its own numeric scale (`p-4` still works). `space-100` is 8px
(source: pkg:src/styles/theme.css:97-117).

| Step | `0` | `25` | `50` | `75` | `100` | `125` | `150` | `175` | `200` | `250` | `300` | `400` | `450` | `500` | `600` | `700` | `800` | `900` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| px | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32 | 36 | 40 | 48 | 56 | 64 | 72 |

(source: pkg:src/styles/theme.css:100-117)

Use them in markup as `p-space-200`, `gap-space-100`, `ms-space-300`, `size-space-600`, `mt-space-0`, or in your own
CSS as `var(--spacing-space-200)`. Checked with Tailwind 4.3.5: `p-space-200`, `gap-space-100`, `ms-space-100`,
`size-space-600`, `w-space-600`, `h-space-600`, `min-h-space-600`, `top-space-100`, `-mt-space-100`, `space-y-space-100`
and `translate-x-space-100` all compile to `var(--spacing-space-*)`. The steps are not contiguous (there is no 350,
550 or 650); an unlisted step such as `p-space-350` generates nothing. The library's own components do not use the scale
yet (no `*-space-N` class in `src/components`), so adopting it only affects your markup.
The M3 24dp pane gutter of `MListDetail` and `MSupportingPane` is a plain `gap-6` (source: pkg:src/components/MListDetail.vue:106).

`MListDetail` also has a third `#extra` pane (`showExtra`, `extraWidth`): beside list and detail from 1200px, in the
list's place from 840px, alone below that; and `resizable` with `anchors` and `resizeKey`, which keeps the resized width
in localStorage and resizes the list only (source: pkg:src/components/MListDetail.vue:12; pkg:src/components/MListDetail.vue:30-45; pkg:src/components/MListDetail.vue:68-79).

## Application guide

- **Warehouse phone** (compact, often portrait): one pane, bottom `MShortNavigationBar` via `MNavigationSuite`;
  picking list opens detail full screen with `back()`. Zebra and tablets in landscape fall into compact height: the bar
  turns into icons beside labels automatically.
- **Admin** (expanded and up): rail or drawer plus `MListDetail` for orders (list left, order right) and
  `MSupportingPane` for order history beside the main card. Test 600-1000px widths: medium gives one pane, which may
  surprise on a 768px tablet.
- Enable `cookies` (default) so the admin does not flash the phone layout on first paint.

## Pitfalls

- `MNavigationSuite` and `MListDetail` have no default height; without `h-dvh` or a parent height nothing scrolls.
- Medium (600-839) is single-pane in M3UI; a landscape phone is usually still compact height, not medium width.
- `useDevice().isMobile` is a separate 768px rule; do not mix it with size classes in one layout.
