---
id: clock
title: "Clock"
uses: [MScaffold, MShape, MScrollField, MCircleProgressBar, MToggleButton, MButtonGroup, MTimePickerModal, MShortNavigationBar, useUndo]
components: [MBottomSheet, MButton, MButtonGroup, MCard, MCircleProgressBar, MCollapse, MFab, MIcon, MIconButton, MListItem, MNavigationRail, MScaffold, MScrollField, MShape, MShortNavigationBar, MSwitch, MTextField, MTimePickerModal, MToggleButton, MTooltip, MTransition]
composables: [useUndo]
patterns: [scaffold-snackbar, undo-delete, single-frame-loop, expressive-shapes, wall-clock-timers]
relevance: low
source:
  path: "src/examples/clock"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/clock"
  site: "https://m3ui.dev/examples/clock"
keywords: [clock, alarm, timer, stopwatch, world clock, scaffold, undo, zegar, budzik, minutnik, stoper]
sources:
  - "docs@a6d865f:src/examples/clock/README.md"
  - "docs@a6d865f:src/examples/registry.ts:31-37"
verified:
  by: "A6"
  at: "2026-12-02"
  method: demo-read
---

# Clock

## Summary

A clock app, Chime, built only from M3UI parts: alarms with repeat days and Undo, a world clock with Pixel-style dials, a timer on scroll wheels with a wavy progress ring, and a stopwatch whose shape turns and morphs. It is phone first, with a navigation rail on wide screens, and rings with a chime made live. (source: docs@a6d865f:src/examples/clock/README.md:1-5; docs@a6d865f:src/examples/registry.ts:31-37)

## What it shows

- `MScaffold` as the app frame: short navigation bar, a FAB per tab and snackbars, or a rail on wide screens. (source: docs@a6d865f:src/examples/clock/README.md:7-12)
- Alarm cards from `MTimePickerModal`, `MSwitch`, repeat days in a connected `MButtonGroup`, a label, vibrate, Preview and Delete with Undo. (source: docs@a6d865f:src/examples/clock/README.md:21-24)
- Timer with `MScrollField` wheels and presets, a wavy `MCircleProgressBar` and a play/pause `MToggleButton`. (source: docs@a6d865f:src/examples/clock/README.md:25-26)
- `MShape` as dial and stopwatch: a sun by day, a circle by night, a shape that turns while running and springs into a circle on pause, six shapes stepping to the chime's beat on the ringing screen. (source: docs@a6d865f:src/examples/clock/README.md:36-40)

## Patterns worth reusing

- One `requestAnimationFrame` loop for the whole app (`useClock`), which updates `now`, checks alarms once a minute and ends the timer. Timer and stopwatch store times (`endsAt`, `startedAt`) instead of counters, so they stay right in the background or after a slow frame. (source: docs@a6d865f:src/examples/clock/README.md:29-33)
- Reaching `MScaffold`'s `showSnackbar()` from the views through `provide`, and deleting through `useUndo` with its `notify` option pointed at the scaffold, so the FAB moves out of the snackbar's way and Undo restores the item. (source: docs@a6d865f:src/examples/clock/README.md:34-36)
- Times in other time zones with `Intl`, and a short chime synthesized with the Web Audio API. (source: docs@a6d865f:src/examples/clock/README.md:12-17; docs@a6d865f:src/examples/clock/README.md:41-43)

## Use cases

Low. The "store timestamps, not counters" approach is a good model for any packing or pick timer that must stay right when the tab is in the background, and Delete with Undo through the scaffold's snackbar fits list screens. The clock itself is not relevant.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/clock (docs@a6d865f, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/clock
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/clock/README.md
