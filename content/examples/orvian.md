---
id: orvian
title: "Orvian"
uses: [MMap, MMapLayers, MMapBaseLayers, MMapIdentify, MMapHover, MMapMeasure, MMapSearch, MWindow, MFab]
components: [MFab, MIcon, MIconButton, MMap, MMapBaseLayers, MMapFeatureInfo, MMapHover, MMapIdentify, MMapLayers, MMapMeasure, MMapSearch, MTooltip, MTopAppBar, MWindow]
composables: [orvianAdapter, useTheme]
patterns: [map-viewer, layer-manager, identify-on-click, hover-summary, measure-tool, floating-windows]
relevance: low
source:
  path: "src/examples/orvian"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/orvian"
  site: "https://m3ui.dev/examples/orvian"
keywords: [map, maplibre, gis, layers, identify, base map, measure, mapa, warstwy, mapa bazowa, pomiar, wyszukiwanie miejsc]
sources:
  - "docs@b784151:src/examples/orvian/README.md"
  - "docs@b784151:src/examples/registry.ts:120-128"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Orvian

## Summary

A public map viewer for the styles of an MVT Server, built on `MMap` and the map family; it is the showcase for `MMap`. Layer management, click-to-identify, hover info and measuring are components that read the style's metadata through the `orvianAdapter()`, over an invented town generated in the browser. (source: docs@b784151:src/examples/orvian/README.md:1-25; docs@b784151:src/examples/registry.ts:120-128)

## What it shows

- The style's layers in groups with legends and opacity (`MMapLayers`), base maps (`MMapBaseLayers`), click for a lot's data (`MMapIdentify` with a feature-info window), hover summaries, place search, measuring and a remembered view. (source: docs@b784151:src/examples/orvian/README.md:1-25; docs@b784151:src/examples/registry.ts:120-128)
- The data is made up (a seeded town of blocks, lots, streets, parks and schools) and shows the same metadata conventions a real deployment would load from an MVT Server; legends are SVG data URIs. (source: docs@b784151:src/examples/orvian/README.md:20-25)
- Screen composition: a top app bar with the style name, FABs opening the layer window and the base map window, and `MWindow` for the info window. (source: docs@b784151:src/examples/orvian/README.md:10-25)

## Patterns worth reusing

- Open secondary map tools from FABs into floating windows instead of keeping a permanent side panel on small screens. (source: docs@b784151:src/examples/orvian/README.md:10-25)
- Feed a family of map components from one adapter so layers, legends, identify and hover share the same metadata. (source: docs@b784151:src/examples/orvian/README.md:1-25)

## Use cases

GIS viewers, location-aware apps, and interactive vector maps. The `/map` entry point requires the optional `maplibre-gl` peer dependency, and the Nuxt module's `mapWorker` option applies only when it is installed.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/orvian (docs@b784151, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/orvian
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/orvian/README.md
