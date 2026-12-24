---
id: tutor
title: "Tutor"
uses: [MFlashcardDeck, MFlashcard, MAutomaton, MPeriodicTable, MGeometryBoard, MFunctionPlot, MUnitCircle, MProofSteps, MMath, MCalculator, MNavigationSuite, MCalendarHeatmap]
components: [MAnimatedNumber, MAutomaton, MBottomSheet, MButton, MCalculator, MCalendarHeatmap, MCard, MChip, MCircleProgressBar, MFlashcardDeck, MFunctionPlot, MGeometryBoard, MIcon, MIconButton, MListItem, MMath, MNavigationSuite, MPeriodicTable, MProofSteps, MSegmentedButton, MShape, MSlider, MSparkline, MSwitch, MTooltip, MTransition, MUnitCircle]
composables: [useTheme, useWindowSizeClass]
patterns: [spaced-repetition, exercises-that-check-themselves, formulas]
relevance: medium
source:
  path: "src/examples/tutor"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/tutor"
  site: "https://m3ui.dev/examples/tutor"
keywords: [tutor, example app, flashcard deck, flashcard, automaton, periodic table, geometry board, function plot, unit circle, proof steps]
sources:
  - "docs@e5c48b9:src/examples/tutor/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:40-46"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Tutor

## Summary

Margin, a study notebook: lessons with typeset formulas and live figures (a parabola you shape, the unit circle, a proof revealed step by step), exercises that check themselves (a geometry construction, an automaton to build), flashcards on a spaced-repetition schedule, the periodic table and a calculator one tap away. (source: docs@e5c48b9:src/examples/registry.ts:40-46)

## What it shows

- **Spaced repetition.** `MFlashcardDeck` doesn't schedule: its `rate` event hands every answer to `useStudy`, which keeps an SM-2 memory per card (ease, interval, due date). `hint` asks the same scheduler what each button would do, so the buttons read "10 min", "1 day", "6 days"… (source: docs@e5c48b9:src/examples/tutor/README.md:30-32)
- **Exercises that check themselves.** The geometry task solves the construction with `solveGeometry` and looks for any line perpendicular to AB through its midpoint, however it was built. The automaton task runs the student's automaton on test words with `acceptsAutomaton` and marks each one. (source: docs@e5c48b9:src/examples/tutor/README.md:33-35)
- **Formulas.** `MMath` (KaTeX, from `/math-tex`) typesets lesson formulas, proof steps and the trig deck's answers. (source: docs@e5c48b9:src/examples/tutor/README.md:36-36)
- Headings use Fraunces, loaded by the example itself: fonts are the app's business, not the library's. (source: docs@e5c48b9:src/examples/tutor/README.md:37-37)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/tutor
- Live: https://m3ui.dev/examples/tutor
