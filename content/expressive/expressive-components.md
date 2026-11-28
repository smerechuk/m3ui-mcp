---
id: expressive-components
group: expressive
title: "Expressive components and their M3UI equivalents"
titlePl: "Komponenty Expressive i ich odpowiedniki w M3UI"
summary: "The M3 Expressive component set (button sizes XS-XL, button groups, split button, FAB menu, toolbars, loading indicator, wavy progress, sliders, flexible app bars, short navigation bar, expanded rail) mapped to the M3UI component and prop that implements each, with what is missing."
summaryPl: "Zestaw komponentów M3 Expressive (rozmiary przycisków XS-XL, grupy przycisków, split button, FAB menu, paski narzędzi, wskaźnik ładowania, falisty postęp, suwaki, elastyczne paski aplikacji, krótki pasek nawigacji, rozwinięta szyna) z odpowiednikiem w M3UI dla każdego i informacją o brakach."
keywords: [expressive components, button group, split button, fab menu, toolbar, loading indicator, wavy progress, short navigation bar, flexible app bar, toggle button, button size, slider, komponenty expressive, grupa przycisków, pasek narzędzi, falisty postęp, rozmiar przycisku]
principles:
  - id: button-sizes
    statement: "Common buttons and icon buttons come in five sizes (XS to XL) and two shapes (round, square); larger sizes are for prominent actions."
    statementPl: "Zwykłe przyciski i przyciski ikonowe mają pięć rozmiarów (XS do XL) i dwa kształty (okrągły, kwadratowy); większe rozmiary służą wyróżnionym akcjom."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "xs 32, sm 40, md 56, lg 96, xl 136px; shape rounded or squared."
      - kind: prop
        ref: "MIconButton.size"
        note: "Same tiers or a number; variants standard, filled, outlined, tonal; shape; checked for toggle. No narrow/wide width option."
    gap: "gaps.md#icon-button-width"
  - id: toggle-button
    statement: "A standalone toggle button selects or deselects one state and changes shape when selected."
    statementPl: "Samodzielny przycisk przełączany wybiera lub odznacza jeden stan i zmienia kształt po wybraniu."
    url: "https://m3.material.io/components/buttons/guidelines"
    mechanisms:
      - kind: component
        ref: "MToggleButton"
        note: "v-model:checked, variants filled, tonal, outlined, elevated, sizes xs-xl."
    gap: null
  - id: button-groups
    statement: "Button groups present related actions or options as a set; standard (separated) or connected (joined), single or multi select."
    statementPl: "Grupy przycisków przedstawiają powiązane akcje lub opcje jako zestaw; standardowe (oddzielone) albo połączone, z wyborem pojedynczym lub wielokrotnym."
    url: "https://m3.material.io/components/button-groups/accessibility"
    mechanisms:
      - kind: component
        ref: "MButtonGroup"
        note: "options + v-model, variant standard|connected, size xs-xl, multiSelect, selectionRequired, color primary|secondary|tertiary. Heights 32/40/56/64/80 (differs from MButton lg/xl)."
      - kind: component
        ref: "MSegmentedButton"
        note: "The classic joined single/multi-select row (pre-Expressive)."
    gap: "gaps.md#touch-target-48"
  - id: split-button
    statement: "A split button pairs a main action with a menu of alternatives."
    statementPl: "Split button łączy główną akcję z menu alternatyw."
    url: "https://m3.material.io/components/all-buttons"
    mechanisms:
      - kind: component
        ref: "MSplitButton"
        note: "label, icon, items, variant elevated|filled|outlined|tonal, color, size xs-xl; click event for the main part; menu slot."
    gap: null
  - id: fab-and-fab-menu
    statement: "The FAB is the most prominent button; extended FABs carry a label; a FAB menu opens a short list of labelled actions."
    statementPl: "FAB to najbardziej wyeksponowany przycisk; rozszerzone FAB-y mają etykietę; FAB menu otwiera krótką listę opisanych akcji."
    url: "https://m3.material.io/components/all-buttons"
    mechanisms:
      - kind: component
        ref: "MFab"
        note: "size small|regular|medium|large; with label, extended FABs are 56/80/96px; speed-dial items; direction; content slot."
      - kind: component
        ref: "MFabMenu"
        note: "items as icon+label pills revealed one by one; icon morphs 45 degrees; scrim true by default; itemSize."
    gap: null
  - id: toolbars
    statement: "Toolbars group frequent actions, docked to an edge or floating, optionally with a paired FAB, and collapse on scroll."
    statementPl: "Paski narzędzi grupują częste akcje, zadokowane do krawędzi lub pływające, opcjonalnie z parą FAB, i zwijają się podczas przewijania."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MToolbar"
        note: "variant docked|floating, orientation, color, fabPosition, align, collapseOnScroll, v-model:expanded; slots leading, default, trailing, fab."
    gap: null
  - id: loading-indicator
    statement: "The loading indicator is a morphing shape for short waits; use progress indicators when progress is known."
    statementPl: "Wskaźnik ładowania to morfujący kształt dla krótkich oczekiwań; gdy postęp jest znany, użyj wskaźników postępu."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MLoadingIndicator"
        note: "size (default 48), contained, color primary|secondary|tertiary|error, label (aria; default from locale)."
      - kind: component
        ref: "MSpinner"
        note: "Small ring spinner, plain or wavy (wavy prop, default false), 20px by default."
    gap: null
  - id: wavy-progress
    statement: "Progress indicators can use a wavy active track for emphasis; linear and circular forms."
    statementPl: "Wskaźniki postępu mogą używać falistego aktywnego toru dla podkreślenia; formy liniowa i kołowa."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MProgressBar.variant"
        note: "'linear' (default) or 'wavy'; value, indeterminate, thickness, label."
      - kind: prop
        ref: "MCircleProgressBar.variant"
        note: "'wavy' (default) or 'circle'; size, thickness."
    gap: null
  - id: sliders
    statement: "Sliders come in several sizes with a vertical bar thumb and a track with a gap."
    statementPl: "Suwaki mają kilka rozmiarów, pionowy kciuk w kształcie paska i tor z przerwą."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MSlider"
        note: "size xs (default) to xl, variant standard|range|centered, orientation, stops, icon."
    gap: null
  - id: app-bars
    statement: "App bars gain flexible medium and large layouts with a subtitle; the bottom app bar has a shorter flexible form."
    statementPl: "Paski aplikacji zyskują elastyczne układy medium i large z podtytułem; dolny pasek ma krótszą formę elastyczną."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MTopAppBar.flexible"
        note: "With variant medium or large; subtitle slot/prop; scrollBehavior pinned|enter-always|exit-until-collapsed."
      - kind: prop
        ref: "MBottomAppBar.flexible"
        note: "Shorter bar with actions spread by arrangement; scrollBehavior pinned|exit-always."
      - kind: component
        ref: "MSearchBar"
        note: "Search bar, docked or fullscreen panel."
    gap: null
  - id: navigation-expressive
    statement: "Navigation gets a shorter bar (64dp) and a rail that can expand with labels."
    statementPl: "Nawigacja zyskuje krótszy pasek (64dp) i szynę, którą można rozwinąć z etykietami."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MShortNavigationBar"
        note: "arrangement centered|equal, iconPosition top|start; a separate component from MNavigationBar (80dp)."
      - kind: component
        ref: "MNavigationRail"
        note: "expanded (v-model:expanded), modal flyout, alignment."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "https://m3.material.io/components/all-buttons"
  - "https://m3.material.io/components/buttons/guidelines"
  - "https://m3.material.io/components/button-groups/accessibility"
  - "pkg:src/components/MButton.vue:1-60"
  - "pkg:src/components/MIconButton.vue:30-62"
  - "pkg:src/components/MToggleButton.vue:1-35"
  - "pkg:src/components/MButtonGroup.vue:1-40"
  - "pkg:src/components/MButtonGroup.vue:85-95"
  - "pkg:src/components/MSplitButton.vue:1-12"
  - "pkg:src/components/MFab.vue:30-80"
  - "pkg:src/components/MFabMenu.vue:1-12"
  - "pkg:src/components/MToolbar.vue:1-40"
  - "pkg:src/components/MLoadingIndicator.vue:1-35"
  - "pkg:src/components/MTopAppBar.vue:1-60"
  - "pkg:src/components/MNavigationSuite.vue:1-12"
  - "pkg:README.md:150-160"
  - "pkg:dist/api.json"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3 Expressive updated or added: app bars, button groups (new), common buttons, extended FAB, FAB menu (new), FABs,
icon buttons, loading indicator (new), navigation bar, navigation rail, progress indicators, sliders, split button
(new) and toolbars (new) (source: https://m3.material.io/blog/building-with-m3-expressive). M3UI covers all of them;
the table below is the quick map. Props are generated into each component card; here only the Expressive-relevant ones.

| M3 Expressive | M3UI | Key props |
|---|---|---|
| Common buttons XS-XL | `MButton` | `size`, `shape`, `variant` |
| Icon buttons XS-XL, toggle | `MIconButton` | `size`, `shape`, `checked` |
| Toggle button | `MToggleButton` | `checked`, `size`, `variant` |
| Button group | `MButtonGroup` | `variant`, `size`, `multiSelect` |
| Split button | `MSplitButton` | `items`, `size`, `variant` |
| FAB, extended FAB | `MFab` | `size`, `label`, `items` |
| FAB menu | `MFabMenu` | `items`, `itemSize` |
| Toolbars | `MToolbar` | `variant`, `fabPosition`, `collapseOnScroll` |
| Loading indicator | `MLoadingIndicator` | `contained`, `size` |
| Progress (wavy) | `MProgressBar`, `MCircleProgressBar` | `variant` |
| Sliders | `MSlider` | `size`, `variant` |
| Flexible app bars | `MTopAppBar`, `MBottomAppBar` | `flexible` |
| Short navigation bar | `MShortNavigationBar` | `arrangement`, `iconPosition` |
| Navigation rail (expanded) | `MNavigationRail` | `expanded` |
| Shape library | `MShape` | `shape` |

## Principles

### button-sizes

(source: pkg:src/components/MButton.vue:40-47; pkg:src/components/MIconButton.vue:38). Icon button widths (narrow,
default, wide) of the Expressive icon button have no prop in `MIconButton` (inferred from source: the prop list in
pkg:dist/api.json).

### toggle-button

(source: pkg:src/components/MToggleButton.vue:1-35).

### button-groups

(source: pkg:src/components/MButtonGroup.vue:1-40). M3 asks each button in a group for a 48x48 target (source:
https://m3.material.io/components/button-groups/accessibility); `MButtonGroup` sizes are 32/40/56/64/80px (source:
pkg:src/components/MButtonGroup.vue:90-94).

### split-button

(source: pkg:src/components/MSplitButton.vue:1-12).

### fab-and-fab-menu

M3 positions the FAB menu as the high-emphasis option for several actions (source:
https://m3.material.io/components/all-buttons). Props: (source: pkg:src/components/MFab.vue:30-80;
pkg:src/components/MFabMenu.vue:1-12).

### toolbars

A floating toolbar collapses into its FAB (80px) or to its center (source: pkg:src/components/MToolbar.vue:1-12).

### loading-indicator

(source: pkg:src/components/MLoadingIndicator.vue:1-35).

### wavy-progress

(source: pkg:dist/api.json).

### sliders

(source: pkg:dist/api.json).

### app-bars

(source: pkg:src/components/MTopAppBar.vue:1-60).

### navigation-expressive

The adaptive breakpoint decides between the short bar and rail (source: pkg:src/components/MNavigationSuite.vue:62-68).

## In M3UI

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButtonGroup, MFab } from '@m3ui-vue/m3ui-vue'

const view = ref('list')
const options = [
  { value: 'list', label: 'Lista', icon: 'list' },
  { value: 'board', label: 'Tablica', icon: 'view_kanban' },
]
</script>

<template>
  <MButtonGroup v-model="view" :options="options" variant="connected" selection-required />
  <MFab icon="add" label="Nowe zamówienie" size="medium" />
</template>
```

Options are `{ value, label?, icon?, disabled? }` (source: pkg:src/components/MButtonGroup.vue:2-7).

## Application guide

- **Warehouse phone**: `MButton size="md"` or `lg` for the main step action; `MToggleButton` for yes/no states; `MFab`
  (extended) for "Skanuj"; `MShortNavigationBar` via `MNavigationSuite`.
- **Admin**: `MButtonGroup connected` for view/filter switches, `MSplitButton` for "Drukuj" with alternatives;
  skip `lg`/`xl`, wavy progress and FAB menu unless a screen needs them.

## Pitfalls

- `MButtonGroup` and `MButton` height tiers differ at lg and xl.
- `MFabMenu` has no `expanded` prop; it is a wrapper over `MFab`'s `#content`.
- `MLoadingIndicator` is for indeterminate waits only; for known progress use `MProgressBar` with `value`.
