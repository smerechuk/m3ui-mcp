---
id: floor
title: "Floor"
uses: [MFloorPlan, MSegmentedButton, MChip, MNumberField, MSlider, MBottomSheet, MMenu, useToast]
components: [MBottomSheet, MButton, MChip, MFloorPlan, MFloorPlanInspector, MFloorPlanToolbar, MIcon, MIconButton, MMenu, MMenuItem, MNumberField, MSegmentedButton, MSelect, MTextField, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [floor-plan-service-state, layout-vs-state-separation, editor-toolbar-inspector, status-badges, merge-selection]
packioRelevance: medium
source:
  path: "src/examples/floor"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/floor"
  site: "https://m3ui.dev/examples/floor"
keywords: [floor plan, restaurant, tables, seating, layout editor, inspector, plan sali, plan pomieszczeń, stoliki, edytor układu, magazyn plan]
sources:
  - "docs@51b7fdc:src/examples/floor/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:210-218"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Floor

## Summary

Floor, a restaurant floor plan with two modes: service (seat parties, join tables, watch the waitlist) and layout (edit rooms with a toolbar and an inspector). It is the showcase for `MFloorPlan`, `MFloorPlanToolbar` and `MFloorPlanInspector`. (source: docs@51b7fdc:src/examples/floor/README.md:7-19; docs@51b7fdc:src/examples/floor/README.md:20-34; docs@51b7fdc:src/examples/registry.ts:210-218)

## What it shows

- The layout and the live state are kept apart: a room only stores where tables are and their seats, and what happens at each table lives in a separate map by table id; in service the plan receives tables with `status` and `badge` added, and `statuses` maps each status to a color role and an icon. (source: docs@51b7fdc:src/examples/floor/README.md:20-34)
- Selection modes: `selectable="single"` picks a table and opens its panel; joining switches to `"multiple"` and the plan's `merge()` joins them, with `canMerge` refusing two open bills and `merge-refused` explaining why. (source: docs@51b7fdc:src/examples/floor/README.md:20-34)
- Overlays: the `#overlay` slot places a label beside each table in plan units through `toPx`. (source: docs@51b7fdc:src/examples/floor/README.md:20-34)
- An `editable` plan with a toolbar (move, wall, zone, table presets, decor, duplicate, delete, undo) and an inspector that both take the plan through a template ref (`:plan`) because they sit outside it; the inspector's `#table` slot adds an app field that is one undo step like the built-in fields. (source: docs@51b7fdc:src/examples/floor/README.md:20-34)

## Patterns worth reusing

- Separate a static layout from a changing operational state and join them only when rendering. (source: docs@51b7fdc:src/examples/floor/README.md:20-34)
- Map statuses to color roles and icons in one table, and show a badge for the number that matters (minutes seated, the bill). (source: docs@51b7fdc:src/examples/floor/README.md:20-34)

## Relevance for Packio

Medium, as an idea. A warehouse hall with zones and locations is a plan with live state (occupied, being counted, reserved) over a fixed layout, which is the structure this example uses; the component's model is tables and seats, so check how well it fits before relying on it.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/floor (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/floor
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/floor/README.md
