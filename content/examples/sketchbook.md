---
id: sketchbook
title: "Sketchbook"
uses: [MDrawCanvas, MDrawToolbar, MDrawLayers, MMenu, MSideSheet, useToast]
components: [MButton, MDrawCanvas, MDrawLayers, MDrawToolbar, MIcon, MIconButton, MMenu, MMenuDivider, MMenuItem, MSideSheet, MTooltip]
composables: [drawId, toDrawSvg, useTheme, useToast, useWindowSizeClass]
patterns: [draw-canvas, document-as-data, svg-thumbnails, export-png-svg]
packioRelevance: low
source:
  path: "src/examples/sketchbook"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/sketchbook"
  site: "https://m3ui.dev/examples/sketchbook"
keywords: [sketchbook, drawing, canvas, pen, layers, notebook, whiteboard, rysowanie, szkicownik, płótno, warstwy, notatnik]
sources:
  - "docs@51b7fdc:src/examples/sketchbook/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:201-209"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Sketchbook

## Summary

A sketchbook on `MDrawCanvas` with `MDrawToolbar` and `MDrawLayers`: documents are plain data, either an infinite board or a notebook of pages, with thumbnails and exports produced by the library's pure helpers. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28; docs@51b7fdc:src/examples/registry.ts:201-209)

## What it shows

- A document is only data (items, layers, paper, and a `mode` of `infinite` or `pages`), every edit goes through `v-model`, so saving is watching the list with a debounce. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28)
- Thumbnails from `toDrawSvg` as SVG data URLs, with no canvas mounted for them; export to PNG or SVG through the canvas' `exportPng()` and `exportSvg()`, either the whole board or the page in the middle of the view. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28)
- The pen (tool, color, size) belongs to the app and is shared by every document; the toolbar's `#end` slot holds Layers, Add a page and Fit; tracing a photo puts it under a page as `backgroundImage`. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28)

## Patterns worth reusing

- Persist a canvas by watching its model, not by instrumenting each edit. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28)
- Generate previews from data with a pure function so list screens never mount heavy components. (source: docs@51b7fdc:src/examples/sketchbook/README.md:17-28)

## Relevance for Packio

Low. If a signature or a quick sketch were ever needed on a delivery, `MSignaturePad` is the smaller component; the drawing canvas is a different scale of tool.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/sketchbook (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/sketchbook
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/sketchbook/README.md
