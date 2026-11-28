---
id: dashboard
title: "Dashboard"
uses: [MChart, MDataTable, MStatCard, MNavigationSuite, MDateRangePicker, MCommandPalette, MExportButton, MSegmentedButton]
components: [MAvatar, MButton, MChart, MChip, MCommandPalette, MDataTable, MDateRangePicker, MExportButton, MIcon, MIconButton, MKbd, MNavigationSuite, MProgressBar, MSegmentedButton, MStatCard, MTooltip]
composables: [palettes, useColorPalette, useTheme, useWindowSizeClass]
patterns: [stat-cards-with-trend, data-table-search-sort-select, adaptive-navigation, command-palette, themed-charts, date-range-filter]
packioRelevance: high
source:
  path: "src/examples/dashboard"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/dashboard"
  site: "https://m3ui.dev/examples/dashboard"
keywords: [dashboard, analytics, stat card, chart, data table, command palette, panel kierownika, statystyki, wykres, tabela danych, paleta poleceń]
sources:
  - "docs@51b7fdc:src/examples/dashboard/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:39-47"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Dashboard

## Summary

Store analytics built only from M3UI parts: key numbers with trends, revenue over time against the previous period, sales by channel and country, and full order and customer tables. Navigation is an `MNavigationSuite`, and Ctrl/Cmd+K opens an `MCommandPalette`. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33; docs@51b7fdc:src/examples/registry.ts:39-47)

## What it shows

- Every number derived from the orders in the selected range in one composable, with each `MStatCard` trend compared against the previous period of the same length; long ranges switch the chart to weekly buckets. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)
- Charts from the optional `/chart` entry point (needs the `chart.js` and `vue-chartjs` peers). `MChart` styles axes, legend and tooltips from the theme and fills unset dataset colors from its `colors` prop, so charts follow light and dark, palette and contrast changes. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)
- `MNavigationSuite` showing a bottom bar on phones and a rail on tablets, forced to the expanded rail on large windows with `useWindowSizeClass()` and `layout="rail-expanded"`. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)
- An orders table with status filter chips, search, sorting, selection, expandable rows, a column toggle and an `MExportButton`; a command palette that jumps between views and changes period, theme or palette. (source: docs@51b7fdc:src/examples/dashboard/README.md:6-21; docs@51b7fdc:src/examples/dashboard/README.md:22-33)

## Patterns worth reusing

- Derive every dashboard figure from one filtered list and one date range, so cards, charts and tables cannot drift apart. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)
- Compare a metric to the previous period of equal length to feed `MStatCard` trends. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)
- Pass theme color roles to charts through the `colors` prop instead of hard-coding colors. (source: docs@51b7fdc:src/examples/dashboard/README.md:22-33)

## Relevance for Packio

High for the manager interface under `/admin`: stat cards with trends for throughput, a data table with search, sorting and selection for orders and stock, and a date range filter. `MChart` needs optional peer packages that Packio does not install yet. `MExportButton` exports CSV, and Packio has decided not to offer CSV export unless asked, so leave it out.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/dashboard (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/dashboard
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/dashboard/README.md
