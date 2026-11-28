---
id: shifts
title: "Shifts"
uses: [MResourceTimeline, MGanttControls, MChip, MDialog, MBottomSheet, MTimePicker, MDatePicker, MSwitch, useToast]
components: [MAvatar, MBottomSheet, MButton, MChip, MDatePicker, MDialog, MGanttControls, MIcon, MIconButton, MResourceTimeline, MSelect, MSwitch, MTimePicker, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [resource-timeline, drag-resize-snap, overlap-detection, long-press-pick-up, hours-vs-contract]
packioRelevance: medium
source:
  path: "src/examples/shifts"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/shifts"
  site: "https://m3ui.dev/examples/shifts"
keywords: [shifts, rota, resource timeline, schedule, staff, overlap, zmiany, grafik, harmonogram pracowników, nakładanie, planowanie zmian]
sources:
  - "docs@51b7fdc:src/examples/shifts/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:183-191"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Shifts

## Summary

A staff rota on `MResourceTimeline` (with `MGanttControls`): drag a shift along a row or onto another person's row, pull its ends to resize, add shifts by dragging across empty time, and watch overlaps and weekly hours against each contract. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31; docs@51b7fdc:src/examples/registry.ts:183-191)

## What it shows

- Moving shifts: drag along a row or onto someone else's row to hand it over, pull the ends to change length, everything snaps to 15 minutes; on a phone press a moment to pick a shift up (a swipe still scrolls) and pinch to zoom. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)
- Keyboard control with a shift focused: arrow keys move it (up and down between people), Shift with left or right changes its end. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)
- Overlaps: two shifts of one person at once share the row and are outlined in red, a chip jumps to them, and "Prevent overlaps" makes a clashing drop spring back. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)
- Hours per person this week against the contract (red when over), a closing shift that ends after midnight running into the next day, and undo for every change. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)

## Patterns worth reusing

- Snap to a fixed step and show derived totals per row as the user edits. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)
- On touch, require a short press to pick something up so scrolling still works. (source: docs@51b7fdc:src/examples/shifts/README.md:19-31)

## Relevance for Packio

Medium. Planning who works at which station and when is the kind of screen a manager might want; the product specification has to say whether it is in scope. The press-to-pick-up gesture is relevant to any drag on a phone.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/shifts (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/shifts
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/shifts/README.md
