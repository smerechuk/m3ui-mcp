---
id: automations
title: "Automations"
uses: [MFlow, MFlowNode, MFlowHandle, MFlowControls, MFlowMinimap, layoutLayered, MSideSheet, MBottomSheet, MSelect, MTextField, useToast]
components: [MBottomSheet, MButton, MCircleProgressBar, MFab, MFlow, MFlowControls, MFlowHandle, MFlowMinimap, MFlowNode, MIcon, MIconButton, MSelect, MSideSheet, MTextField, MTooltip]
composables: [arrowPath, layoutLayered, useTheme, useToast, useWindowSizeClass]
patterns: [flow-canvas, drag-to-add, inspector-side-sheet, bottom-sheet-palette]
relevance: low
source:
  path: "src/examples/automations"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/automations"
  site: "https://m3ui.dev/examples/automations"
keywords: [workflow builder, automation, node editor, flow canvas, n8n, zapier, kreator przepływów, automatyzacja, edytor węzłów, diagram]
sources:
  - "docs@a6d865f:src/examples/automations/README.md"
  - "docs@a6d865f:src/examples/registry.ts:147-155"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Automations

## Summary

A workflow builder in the style of n8n or Zapier, made only of M3UI parts, with `MFlow` from the `/flow` entry point as the canvas. Steps are nodes in their category color, a condition has one handle per branch, and a test run lights the edges as it walks through the graph. (source: docs@a6d865f:src/examples/automations/README.md:24-40; docs@a6d865f:src/examples/registry.ts:147-155)

## What it shows

- Custom nodes through the `#node-step` and `#node-branch` slots, each drawing an `MFlowNode`; a condition gets one `MFlowHandle` per branch (`yes` / `no`) and an edge names its branch in `sourceHandle`. (source: docs@a6d865f:src/examples/automations/README.md:24-40)
- Adding a step by dragging it from a palette onto the canvas: it turns into a real node that `MFlow` drags (`addNodes` plus `startDrag`), and dropped on an edge it splices in between two steps; dropping a connection on empty canvas opens an add menu. (source: docs@a6d865f:src/examples/automations/README.md:24-40)
- A test run (Ctrl+Enter) that steps through the graph with a short wait per step and lights an animated `#edge-flow` edge, with arrowheads from `arrowPath`. (source: docs@a6d865f:src/examples/automations/README.md:24-40)
- Phone layout: the inspector becomes an `MSideSheet` and the step palette moves into an `MBottomSheet`; "Tidy up" uses the layered layout. (source: docs@a6d865f:src/examples/automations/README.md:6-23; docs@a6d865f:src/examples/automations/README.md:24-40)

## Patterns worth reusing

- Keep the graph (nodes, edges, name) in one composable at module level so it survives leaving the page, and let the canvas edit it through `MFlow`'s v-model. (source: docs@a6d865f:src/examples/automations/README.md:24-40)
- Use an inspector that is a side panel on wide windows and an `MSideSheet` on phones, and a palette that is a column on wide windows and an `MBottomSheet` on phones. (source: docs@a6d865f:src/examples/automations/README.md:6-23)
- Prefer the library's own commands (delete, undo, copy and paste, multi-select) over reimplementing them on the canvas. (source: docs@a6d865f:src/examples/automations/README.md:24-40)

## Use cases

Workflow builders, visual rule editors, and automation pipelines. Even for apps built primarily around lists and tables, the responsive split of inspector and palette between a desktop side panel and mobile sheets is directly reusable for filter or detail panels.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/automations (docs@a6d865f, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/automations
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/automations/README.md
