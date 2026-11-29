---
id: travel
title: "Travel"
uses: [MCarousel, MSearchBar, MTopAppBar, MNavigationBar, MNavigationRail, MFabMenu, MScheduler, MDateRangePickerModal, MTagInput, MPinInput, MTour, MConfirmDialog]
components: [MButton, MCarousel, MChip, MConfirmDialog, MDateRangePickerModal, MDialog, MEmptyState, MFabMenu, MIcon, MIconButton, MList, MListItem, MNavigationBar, MNavigationRail, MNumberField, MOverlay, MPinInput, MScheduler, MSearchBar, MSegmentedButton, MSelect, MTagInput, MTooltip, MTopAppBar, MTour]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [carousel-variants, adaptive-navigation, scheduler-itinerary, welcome-tour, code-entry, fab-menu, confirm-dialog]
relevance: medium
source:
  path: "src/examples/travel"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/travel"
  site: "https://m3ui.dev/examples/travel"
keywords: [travel, carousel, hero carousel, itinerary, scheduler, tour, pin input, fab menu, podróże, karuzela, plan podróży, wycieczka po aplikacji, kod pin]
sources:
  - "docs@51b7fdc:src/examples/travel/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:84-92"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Travel

## Summary

A travel app for finding places and planning trips: full-screen stories, a hero carousel and rows of destinations, destination pages, a trip planner with dates and interests, a day-by-day itinerary on `MScheduler`, and a boarding pass you check in to with a code. (source: docs@51b7fdc:src/examples/travel/README.md:8-28; docs@51b7fdc:src/examples/travel/README.md:29-40; docs@51b7fdc:src/examples/registry.ts:84-92)

## What it shows

- Four carousel variants side by side: `hero` for featured items, `multi-browse` rows for collections, an `uncontained` row with custom cards and a vertical `full-screen` carousel for stories; captions follow the visible part of each item through the `--m3-carousel-mask-start` and `--m3-carousel-mask-size` CSS variables. (source: docs@51b7fdc:src/examples/travel/README.md:29-40)
- Itinerary on `MScheduler` opened on the trip's first day with `date`, showing the stay as an all-day bar and the flights, with click-to-add and click-to-remove (with undo). (source: docs@51b7fdc:src/examples/travel/README.md:29-40)
- Check-in by typing the booking reference into `MPinInput`; a welcome tour (`MTour`) shown once and remembered; `MNavigationBar`, `MNavigationRail` and `MFabMenu` for navigation and actions. (source: docs@51b7fdc:src/examples/travel/README.md:8-28; docs@51b7fdc:src/examples/travel/README.md:29-40)

## Patterns worth reusing

- Choose the carousel variant by the job: hero for one featured item, multi-browse for rows, uncontained for custom cards, full-screen for immersive content. (source: docs@51b7fdc:src/examples/travel/README.md:29-40)
- Use a code input with one cell per character when a short reference is typed or scanned. (source: docs@51b7fdc:src/examples/travel/README.md:29-40)

## Use cases

Mobile and consumer apps using `MPinInput` for short codes and references, adaptive `MNavigationBar` / `MNavigationRail` shells, `MScheduler` itineraries, and `MTour` for first-run onboarding. Note that the demo persists tour completion directly in browser storage; adapt that to your app's persistence strategy if needed.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/travel (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/travel
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/travel/README.md
