---
id: desktop
title: "Desktop"
uses: [MWindow, MKanban, MCalendar, MSlider, MSegmentedButton, MShape, useTheme, useColorPalette]
components: [MAvatar, MBreadcrumbs, MButton, MCalendar, MChip, MIcon, MIconButton, MKanban, MListDetail, MProgressBar, MResult, MSearchField, MSegmentedButton, MShape, MSlider, MSwitch, MTooltip, MWindow]
composables: [palettes, useColorPalette, useTheme]
patterns: [window-manager, module-level-state, exposed-focus, list-detail-in-window]
relevance: low
source:
  path: "src/examples/desktop"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/desktop"
  site: "https://m3ui.dev/examples/desktop"
keywords: [desktop, window manager, taskbar, start menu, windows, snap, pulpit, okna, pasek zadań, menu start, przyciąganie okien]
sources:
  - "docs@51b7fdc:src/examples/desktop/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:21-29"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Desktop

## Summary

A desktop environment in the browser: wallpaper, icons, a taskbar with a start menu, and a set of small apps (files, notes, tasks, calendar, music, calculator, browser, terminal, settings) running in `MWindow`s you can drag, snap and minimize. (source: docs@51b7fdc:src/examples/desktop/README.md:6-29; docs@51b7fdc:src/examples/desktop/README.md:30-47; docs@51b7fdc:src/examples/registry.ts:21-29)

## What it shows

- `MWindow` with `snap` (drag to the top to maximize, to a side for half) and `offscreen` (a window may be pushed partly off the edges), with the window's own minimize replaced through its `#actions` slot by one that hides it to the taskbar. (source: docs@51b7fdc:src/examples/desktop/README.md:30-47)
- Bringing a window to the front from outside through a focus request in shared state that the screen turns into `MWindow`'s exposed `focus()`, while the window's `focus` event keeps the taskbar in sync. (source: docs@51b7fdc:src/examples/desktop/README.md:30-47)
- A hidden `MWindow` unmounts its content, so each app keeps its state at module level (a plain script block next to `<script setup>`): notes, calculator, terminal session and the playing song survive minimizing. (source: docs@51b7fdc:src/examples/desktop/README.md:30-47)
- `MListDetail` inside a window (one pane normally, two when maximized), `MKanban`, `MCalendar` and `MBreadcrumbs` in apps, and `useTheme()` and `useColorPalette()` driving the whole page from a settings app. (source: docs@51b7fdc:src/examples/desktop/README.md:6-29; docs@51b7fdc:src/examples/desktop/README.md:30-47)

## Patterns worth reusing

- When a container unmounts its content while hidden, keep the state outside the component instance. (source: docs@51b7fdc:src/examples/desktop/README.md:30-47)
- Drive an imperative method of a child (`focus()`) from shared state by having the parent translate a request into the exposed call. (source: docs@51b7fdc:src/examples/desktop/README.md:30-47)

## Use cases

Multi-window browser workspaces and floating-tool interfaces. Even in standard single-window apps, the module-level state pattern is useful for any overlay (dialogs, drawers, sheets) that unmounts its content while user input or a multi-step flow is in progress.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/desktop (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/desktop
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/desktop/README.md
