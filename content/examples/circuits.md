---
id: circuits
title: "Circuits"
uses: [MFlow, MFlowHandle, MFlowControls, MFlowMinimap, MSwitch, MSegmentedButton, MSelect, MMenu, MSideSheet, useToast]
components: [MButton, MDialog, MFlow, MFlowControls, MFlowHandle, MFlowMinimap, MIcon, MIconButton, MMenu, MMenuDivider, MMenuItem, MNumberField, MSegmentedButton, MSelect, MSideSheet, MSwitch, MTextField, MTooltip, MTour]
composables: [getRoutedPath, getSmoothStepPath, useFlow, useFlowNode, useTheme, useToast, useWindowSizeClass]
patterns: [flow-canvas, web-worker-simulation, custom-nodes-and-edges, tutorial-tour, share-link, export-png-svg]
relevance: low
source:
  path: "src/examples/circuits"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/circuits"
  site: "https://m3ui.dev/examples/circuits"
keywords: [circuits, logic simulator, bitloom, flow, worker, tutorial, symulator, układy logiczne, samouczek, płótno, diagram]
sources:
  - "docs@a6d865f:src/examples/circuits/README.md"
  - "docs@a6d865f:src/examples/registry.ts:192-200"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Circuits

## Summary

Bitloom, a digital logic simulator in the spirit of Logisim Evolution, built on `MFlow` with a part drawn per node and a wire per edge. It is the largest example: a compiled event-driven simulation, a Worker for fast clocks, devices and sound, a gallery of presets and a self-checking tutorial. (source: docs@a6d865f:src/examples/circuits/README.md:7-42; docs@a6d865f:src/examples/circuits/README.md:43-159; docs@a6d865f:src/examples/registry.ts:192-200)

## What it shows

- Parts as a `#node-part` slot with an `MFlowHandle` per pin and wires as an `#edge-wire` slot routed with `pathType: 'smoothstep'`; the wires read simulation state directly so a running clock never touches the nodes or edges and undo only sees real edits. (source: docs@a6d865f:src/examples/circuits/README.md:43-159)
- Only pins of the same width connect, enforced through `isValidConnection`; click a wire and drag its grips to reroute it (`edgesReroutable`), and `edgeSpacing` keeps wires from different outputs apart. (source: docs@a6d865f:src/examples/circuits/README.md:43-159)
- A simulation that moves into a Worker from 1 kHz up; user actions travel to it as plain data and the page draws once per frame. (source: docs@a6d865f:src/examples/circuits/README.md:43-159)
- A welcome gallery with a thumbnail per preset, a two-lesson tutorial whose steps check themselves against the circuit, an export to PNG or SVG, a share link that packs the project into the URL, and autosave. (source: docs@a6d865f:src/examples/circuits/README.md:7-42; docs@a6d865f:src/examples/circuits/README.md:43-159)

## Patterns worth reusing

- Keep fast-changing runtime state out of the reactive nodes and edges of the canvas; feed it to the drawing slots separately. (source: docs@a6d865f:src/examples/circuits/README.md:43-159)
- Do heavy work in a Worker and send it operations as data, so the interface stays smooth. (source: docs@a6d865f:src/examples/circuits/README.md:43-159)
- Use `MTour` for a self-checking guided tutorial (the circuits tutorial is an interactive `MTour`), and a gallery as the first screen of a first visit. (source: docs@a6d865f:src/examples/circuits/README.md:7-42; docs@a6d865f:src/examples/circuits/README.md:43-159)

## Use cases

Interactive diagramming, simulators, and canvas-heavy editors. Two architectural ideas transfer well to any Vue/Nuxt app: keep high-frequency state outside Vue's reactive graph, and offload heavy computation to a Web Worker. Note that the demo persists autosave directly to browser storage; in production apps, route persistence through your app's chosen state/storage layer.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/circuits (docs@a6d865f, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/circuits
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/circuits/README.md
