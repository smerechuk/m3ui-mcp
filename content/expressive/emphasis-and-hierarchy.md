---
id: emphasis-and-hierarchy
group: expressive
title: "Emphasis and visual hierarchy"
titlePl: "Nacisk i hierarchia wizualna"
summary: "Show importance with a few levers (button emphasis level, color role, size, emphasized type, containment, spacing, placement); each screen gets one dominant action, and M3UI maps these levers to MButton variant/size, MFab, emphasized type tokens and card variants."
summaryPl: "Ważność pokazuj kilkoma dźwigniami (poziom nacisku przycisku, rola koloru, rozmiar, typografia emphasized, wydzielenie kontenerem, odstępy, położenie); każdy ekran ma jedną dominującą akcję, a M3UI odwzorowuje dźwignie na MButton variant/size, MFab, tokeny typografii emphasized i warianty kart."
keywords: [hierarchy, emphasis, primary action, filled, tonal, outlined, text button, fab, typography, containment, spacing, placement, hierarchia, nacisk, główna akcja, przycisk, rozmiar, odstępy, kontener, kolejność ważności]
principles:
  - id: one-dominant-action
    statement: "Each screen has one high-emphasis control for its primary action; everything else is visibly less important."
    statementPl: "Każdy ekran ma jedną kontrolkę wysokiego nacisku dla głównej akcji; wszystko inne jest wyraźnie mniej ważne."
    url: "https://m3.material.io/components/all-buttons"
    mechanisms:
      - kind: prop
        ref: "MButton.variant"
        note: "filled (high), tonal and outlined (medium), text (low), elevated (medium, only to separate from a busy background)."
      - kind: component
        ref: "MFab"
        note: "Highest prominence; the screen's creation or primary action. MFabMenu when there are several options."
    gap: null
  - id: emphasis-ladder
    statement: "Pair buttons by adjacent emphasis levels: filled with outlined or text, outlined with text."
    statementPl: "Łącz przyciski o sąsiednich poziomach nacisku: filled z outlined lub text, outlined z text."
    url: "https://m3.material.io/components/all-buttons"
    mechanisms:
      - kind: prop
        ref: "MButton.variant"
        note: "e.g. <MButton variant='filled'>Zatwierdź</MButton> next to <MButton variant='text'>Anuluj</MButton>."
      - kind: component
        ref: "MConfirmDialog"
        note: "Confirmation dialog with confirm and cancel already arranged."
    gap: null
  - id: size-for-importance
    statement: "Size is an emphasis lever: make the key control larger; the largest sizes are for hero buttons, not everyday UI."
    statementPl: "Rozmiar jest dźwignią nacisku: kluczową kontrolkę zrób większą; największe rozmiary są dla przycisków hero, nie dla codziennego interfejsu."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "xs 32px, sm 40px (default), md 56px, lg 96px, xl 136px; the source says lg and xl are for hero-style buttons."
      - kind: prop
        ref: "MFab.size"
        note: "small, regular, medium, large; with a label the extended FABs are 56/80/96px."
    gap: null
  - id: type-for-emphasis
    statement: "Use heavier or larger type for the key number or headline, and baseline type around it."
    statementPl: "Dla kluczowej liczby lub nagłówka używaj cięższego lub większego kroju, a wokół niego kroju bazowego."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: token
        ref: "text-display-small-emphasized"
        note: "All 15 emphasized tokens exist (display to label); use text-title-medium-emphasized for selected or unread rows."
      - kind: component
        ref: "MText"
        note: "variant prop picks one of the 15 baseline styles; for emphasized weight use the utility class or the weight prop (see gaps)."
      - kind: component
        ref: "MStatCard"
        note: "Value-first metric card."
    gap: "gaps.md#mtext-emphasized-variant"
  - id: color-for-hierarchy
    statement: "Use contrasting color roles to rank elements: primary for the key action, secondary or tertiary for supporting ones, neutral surfaces for the rest."
    statementPl: "Rangi elementów ustalaj kontrastującymi rolami koloru: primary dla kluczowej akcji, secondary lub tertiary dla wspierających, neutralne powierzchnie dla reszty."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: token
        ref: "bg-primary"
        note: "With text-on-primary; supporting: bg-secondary-container, bg-tertiary-container."
      - kind: prop
        ref: "MButton.color"
        note: "'primary' | 'error' or any CSS color."
    gap: null
  - id: containment-groups
    statement: "Group related content in containers and separate groups with space; supportive items sit in subtle containers, key ones in prominent fills."
    statementPl: "Powiązane treści grupuj w kontenerach, a grupy rozdzielaj odstępem; elementy wspierające leżą w subtelnych kontenerach, kluczowe w wyraźnych wypełnieniach."
    url: "https://m3.material.io/foundations/usability/applying-m-3-expressive"
    mechanisms:
      - kind: component
        ref: "MCard"
        note: "variant elevated, filled or outlined: filled and outlined for quiet grouping, elevated sparingly."
      - kind: component
        ref: "MSection"
        note: "Titled group with gap xs to xl and optional divider."
    gap: null
  - id: placement-in-reach
    statement: "Put the primary action where the thumb reaches, at the bottom of the screen, and keep it the last, most prominent element in the vertical flow."
    statementPl: "Główną akcję umieść tam, gdzie sięga kciuk, na dole ekranu, jako ostatni i najbardziej wyeksponowany element przepływu pionowego."
    url: "https://m3.material.io/foundations/usability/applying-m-3-expressive"
    mechanisms:
      - kind: component
        ref: "MBottomAppBar"
        note: "Key actions and an end FAB at the bottom of small screens; flexible variant is shorter."
      - kind: component
        ref: "MToolbar"
        note: "Floating toolbar with a paired FAB (fabPosition)."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/components/all-buttons"
  - "https://m3.material.io/components/buttons/guidelines"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "https://m3.material.io/foundations/usability/overview"
  - "https://m3.material.io/foundations/usability/applying-m-3-expressive"
  - "pkg:src/components/MButton.vue:40-47"
  - "pkg:src/components/MButton.vue:128-143"
  - "pkg:src/components/MButton.vue:160-190"
  - "pkg:src/components/MFab.vue:38-41"
  - "pkg:src/styles/theme.css:127-223"
  - "pkg:src/components/MBottomAppBar.vue:1-12"
  - "pkg:dist/api.json"
verified:
  by: "A3"
  at: "2026-11-26"
  method: m3-docs
---

## Summary

M3's rule: one prominent button for the primary action, the rest ranked by emphasis (source:
https://m3.material.io/components/all-buttons). Emphasis comes from combining colour, size, type, containment, spacing
and placement, not from decoration (source: https://m3.material.io/foundations/usability/overview). M3UI exposes each
lever as a prop or token; the library does not enforce "one primary action" (inferred from source: no such check in
pkg:src/components/MButton.vue).

## Principles

### one-dominant-action

Filled is the most prominent button after the FAB; tonal and outlined are medium; text is low; elevated only for
separation from patterned backgrounds (source: https://m3.material.io/components/all-buttons;
https://m3.material.io/components/buttons/guidelines). `MButton` variants: elevated, filled, outlined, tonal, text
(source: pkg:src/components/MButton.vue:160-190).

### emphasis-ladder

Examples from M3: filled next to text, outlined next to filled, text next to outlined (source:
https://m3.material.io/components/all-buttons).

### size-for-importance

Tiers: xs 32, sm 40, md 56, lg 96, xl 136px; "lg/xl are meant for hero-style prominent buttons, not everyday UI" (source:
pkg:src/components/MButton.vue:40-43).

### type-for-emphasis

15 emphasized tokens with weight and tracking baked in (source: pkg:src/styles/theme.css:127-223). Use together with
baseline styles (see typography).

### color-for-hierarchy

M3 suggests contrasting colour roles for hierarchy and says dynamic colour roles keep accessible contrast (source:
https://m3.material.io/foundations/usability/overview). Keep text on its on-role (see color).

### containment-groups

M3's example puts supportive items in lighter colors and subtle containers with generous spacing between groups (source:
https://m3.material.io/foundations/usability/applying-m-3-expressive).

### placement-in-reach

Primary button near the bottom, last in the flow (source:
https://m3.material.io/foundations/usability/applying-m-3-expressive).

## In M3UI

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex flex-col gap-3">
    <MButton size="md" icon="check" class="w-full">Zatwierdź</MButton>
    <MButton variant="text">Pomiń</MButton>
  </div>
</template>
```

Spacing between groups: use Tailwind `gap-*` or `MStack`; `MSection` for titled groups.

## Application guide

- **Warehouse phone**: one `filled` `md` (or larger) button at the bottom per step ("Potwierdź", "Następna pozycja"); the
  quantity or location shown in `text-display-small-emphasized`; supporting info in `on-surface-variant`, no extra boxes.
- Destructive actions (cancel the pick) are `outlined` or `text` with `color="error"`, never the dominant fill.
- **Admin**: the page's single primary action (e.g. "Przypisz") is `filled sm`; row actions `text` or `MIconButton`;
  avoid `elevated` in tables. Status via `MChip`, not by large fills.

## Pitfalls

- Two `filled` buttons side by side dilute the primary action.
- `elevated` raises emphasis through the shadow; on a flat background it just looks inconsistent.
- Bigger is not always better: tiny shapes weaken an essential action, giant ones in tables break density.
