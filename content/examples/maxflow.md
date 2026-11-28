---
id: maxflow
title: "Max Flow"
uses: [MFlow, MFlowHandle, MFlowControls, MAnimatedNumber, MSegmentedButton, MSelect, MNumberField, MSlider, MProgressBar, MSideSheet]
components: [MAnimatedNumber, MButton, MDivider, MFlow, MFlowControls, MIcon, MIconButton, MNumberField, MProgressBar, MSegmentedButton, MSelect, MSideSheet, MSlider, MTextField, MTooltip]
composables: [useTheme, useWindowSizeClass]
patterns: [step-through-visualisation, restyled-default-nodes, locked-canvas, graph-editing]
packioRelevance: low
source:
  path: "src/examples/maxflow"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/maxflow"
  site: "https://m3ui.dev/examples/maxflow"
keywords: [max flow, graph algorithm, visualisation, edmonds karp, dinic, flow network, algorytm, wizualizacja, graf, maksymalny przepływ, krok po kroku]
sources:
  - "docs@51b7fdc:src/examples/maxflow/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:165-173"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Max Flow

## Summary

An interactive teaching tool for maximum flow (Edmonds-Karp, Dinic and a wave variant) drawn on `MFlow` without any custom slots. Each algorithm records its steps as frames that the page can step through or play, ending with the minimum cut. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41; docs@51b7fdc:src/examples/registry.ts:165-173)

## What it shows

- Algorithms work on a residual graph and record every step as a frame (flows, path, levels, explanation), so the page can step back and forth. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41)
- No slots: the vertices are `MFlow`'s own `circle` nodes and the edges its default ones, restyled for each step through node `color`, `badge` and `ring` and edge `label`, `labelTone`, `color`, `width`, `animated` and `dashed`; `MFlow` animates the changes. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41)
- Editing while not running: double click the canvas to add a vertex (`pane-dblclick`), drag from a vertex into empty space to add a connected vertex (`connect-end`), drop a loose vertex on an edge to splice it in (`insertOnEdge`); the canvas is `locked` during a run but still pans and zooms. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41)

## Patterns worth reusing

- Drive a diagram's appearance from derived data by rewriting node and edge properties per step instead of writing custom slots. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41)
- Disable editing while an animation runs but keep navigation (pan and zoom) available. (source: docs@51b7fdc:src/examples/maxflow/README.md:20-41)

## Relevance for Packio

Low. It is a graph teaching tool. The only transferable idea is the recorded-steps model for replaying a process, for example a pick route or a state history.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/maxflow (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/maxflow
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/maxflow/README.md
