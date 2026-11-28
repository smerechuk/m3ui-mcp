---
id: recipes
title: "Recipes"
uses: [generateScheme, MShape, MCarousel, MList, MCircleProgressBar, MLoadingIndicator, MSwipeToDismiss, MBottomSheet, MNavigationRail, MShortNavigationBar, MProgressBar, useToast]
components: [MAnimatedNumber, MBottomSheet, MButton, MCarousel, MCheckbox, MChip, MCircleProgressBar, MEmptyState, MFab, MIcon, MIconButton, MList, MListItem, MLoadingIndicator, MNavigationRail, MOverlay, MProgressBar, MScheme, MShape, MShortNavigationBar, MSwipeToDismiss, MTextField, MTooltip]
composables: [generateScheme, useConfetti, useTheme, useToast, useWindowSizeClass]
patterns: [content-color-scheme, expressive-shapes, cook-mode, shared-timers, adaptive-navigation, swipe-to-dismiss, servings-scaling]
packioRelevance: medium
source:
  path: "src/examples/recipes"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/recipes"
  site: "https://m3ui.dev/examples/recipes"
keywords: [recipes, dynamic color, content color, mscheme, seed color, shape morph, cook mode, przepisy, kolor dynamiczny, kolor z obrazka, schemat kolorów, morfing kształtów]
sources:
  - "docs@51b7fdc:src/examples/recipes/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:129-137"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Recipes

## Summary

A cooking app that shows off Material You's content color: every dish builds its own color scheme from a seed, so cards and pages wear the dish's colors. It has shelves of dishes cut into expressive shapes, recipes that scale with servings, a full-screen cook mode with timers, saved dishes and a merged grocery list. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45; docs@51b7fdc:src/examples/registry.ts:129-137)

## What it shows

- Content color: each recipe has a `seed`; cards, the hero carousel and the grocery dots wrap themselves in `MScheme` with that seed (variant `content`), so every color utility and component inside uses the dish's scheme. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)
- For an open recipe the scheme goes on `<html>` through `generateScheme` as `--color-*` variables, so teleported pieces (toasts, sheets, tooltips) match too; leaving the recipe removes them and the user's palette returns, and nothing is stored. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)
- Expressive shapes: dishes are clipped with `MShape`, the hero morphs to the next shape on every tap and cook mode's background shape morphs with every step. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)
- Cook mode keeps the screen awake with the Screen Wake Lock API where supported; timers live in shared state and keep counting when you leave. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)

## Patterns worth reusing

- Scope a generated scheme to a subtree with `MScheme`, and apply it to the root only while a full screen needs teleported parts to match. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)
- Use `MShape` for decorative clipping with morph transitions rather than hand-written clip paths. (source: docs@51b7fdc:src/examples/recipes/README.md:30-45)

## Relevance for Packio

Medium. It is the closest example to "give a screen the color of a logo": `MScheme` with a seed for a per-company scheme, and `generateScheme` for global application. Screen wake lock during a scan or pack session is the same technique as the cook mode.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/recipes (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/recipes
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/recipes/README.md
