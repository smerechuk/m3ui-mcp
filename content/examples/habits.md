---
id: habits
title: "Habits"
uses: [MGauge, MSwipeActions, MContainerTransform, MFabMenu, MShape, MLoadingIndicator, MAnimatedNumber, MCalendarHeatmap, MButtonGroup, useConfetti]
components: [MAnimatedNumber, MBottomSheet, MButton, MButtonGroup, MCalendarHeatmap, MCircleProgressBar, MContainerTransform, MFabMenu, MGauge, MIconButton, MLoadingIndicator, MNavigationRail, MScaffold, MShape, MShortNavigationBar, MSlider, MSparkline, MSwipeActions, MSwitch, MTextField, MToggleButton, MTooltip, MTransition]
composables: [useConfetti, useContainerTransform, useTheme, useWindowSizeClass]
patterns: [rings, done-feels-done, swipe-or-tap, detail-from-the-row, streaks-are-honest]
relevance: medium
source:
  path: "src/examples/habits"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/habits"
  site: "https://m3ui.dev/examples/habits"
keywords: [habits, example app, gauge, swipe actions, container transform, fab menu, shape, loading indicator, animated number, calendar heatmap]
sources:
  - "docs@e5c48b9:src/examples/habits/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:58-64"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Habits

## Summary

Pulse, a habit and fitness tracker in Material 3 Expressive: wavy activity rings, habits whose shapes burst when done, swipe to complete or skip, a habit that grows into its own page, live workouts on a turning shape, streaks with confetti and a year of heatmaps. Phone first. (source: docs@e5c48b9:src/examples/registry.ts:58-64)

## What it shows

- **Rings.** Each ring is an `MGauge` with `variant="full"`, `wavy` and the expressive motion scheme, so a new reading springs into place. Their sizes leave room for the wave: a thick wavy stroke needs more space than its thickness. (source: docs@e5c48b9:src/examples/habits/README.md:37-39)
- **Done feels done.** A finished habit's badge morphs from its own shape into a soft burst, the row's progress ring closes, and the list's `MLoadingIndicator` (determinate, `progress`) grows. Finishing the last one fires `useConfetti` and a snackbar with the streak. (source: docs@e5c48b9:src/examples/habits/README.md:40-42)
- **Swipe or tap.** Rows are `MSwipeActions`: a full swipe to the end marks the habit done, the other side offers Skip and Clear. The actions are real buttons, so the keyboard reaches them without swiping. (source: docs@e5c48b9:src/examples/habits/README.md:43-44)
- **Detail from the row.** `useContainerTransform()` opens the detail from the tapped row: it grows out of the row on phones and becomes a dialog on wide screens. (source: docs@e5c48b9:src/examples/habits/README.md:45-46)
- **Streaks are honest.** A day counts as met when every habit that existed that day was done or skipped, so adding a habit doesn't break the streak. (source: docs@e5c48b9:src/examples/habits/README.md:47-48)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/habits
- Live: https://m3ui.dev/examples/habits
