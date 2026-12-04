---
id: roadmap
title: "Roadmap"
uses: [MGantt, MGanttControls, criticalPath, toMsProjectXml, MSideSheet, MDatePicker, MSlider, MMenu, MAvatar, useToast]
components: [MAvatar, MButton, MChip, MDatePicker, MGantt, MGanttControls, MIcon, MIconButton, MMenu, MMenuDivider, MMenuItem, MProgressBar, MSelect, MSideSheet, MSlider, MSwitch, MTextField, MTooltip]
composables: [criticalPath, parseGanttCsv, parseGanttJson, parseMsProjectXml, rollupSummaries, scheduleTasks, taskSpan, toGanttCsv, toGanttJson, toMsProjectXml, useTheme, useToast, useWindowSizeClass]
patterns: [gantt-planning, dependencies, critical-path, baselines, import-export-formats, side-sheet-editor]
relevance: low
source:
  path: "src/examples/roadmap"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/roadmap"
  site: "https://m3ui.dev/examples/roadmap"
keywords: [gantt, roadmap, project plan, critical path, dependencies, baseline, ms project, harmonogram, plan projektu, ścieżka krytyczna, zależności, import eksport]
sources:
  - "docs@a6d865f:src/examples/roadmap/README.md"
  - "docs@a6d865f:src/examples/registry.ts:174-182"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Roadmap

## Summary

A project planner on `MGantt` with `MGanttControls`: drag bars to move or resize, set progress, link tasks with dependencies, auto-schedule in working days, see the critical path and baselines, and import or export CSV, JSON and Microsoft Project XML. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30; docs@a6d865f:src/examples/registry.ts:174-182)

## What it shows

- Planning gestures: drag a bar to move, its ends to resize, the triangle under it for progress; with auto schedule everything that waits on a task follows, counting working days. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)
- Dependencies by dragging from the dot at one bar's end to another bar (the ends decide finish to start, start to start and so on); click a dependency to remove it. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)
- Editing in a side panel on double click or Enter, Add task after the selection or inside a phase, row reordering by drag, Ctrl+] and Ctrl+[ to indent and outdent, Ctrl+Z to undo. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)
- Reading the plan: the critical path in red, how many days a task can slip on hover, baselines under each task and the header saying how far behind the plan is; files in CSV, JSON and Microsoft Project XML. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)

## Patterns worth reusing

- Keep the plan as plain data and let the library compute scheduling, critical path and file formats from helper functions. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)
- Offer import and export in the formats other tools understand. (source: docs@a6d865f:src/examples/roadmap/README.md:18-30)

## Use cases

Project planning, scheduling, and timeline views built with `MGantt` and `MGanttControls`, including critical path calculation and CSV/JSON/MS Project XML import and export helpers.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/roadmap (docs@a6d865f, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/roadmap
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/roadmap/README.md
