---
id: optional-peers
title: "Optional entry points in Nuxt: maps, charts, PDF, editors"
titlePl: "Opcjonalne punkty wejścia w Nuxt: mapy, wykresy, PDF, edytory"
summary: "The module auto-imports a component or composable of an optional entry point (chart, map, pdf, code-editor…) only when its peer package resolves at build time; otherwise the whole entry point is skipped and the tag renders as an unknown element. Workers for maps and PDFs are set in client plugins."
keywords: [nuxt, nuxt module, moduł nuxt, m3ui nuxt, optional, peer dependency, chart.js, maplibre-gl, pdfjs-dist, codemirror, tiptap, worker, mapworker, setpdfworker, restart, unknown element, zależność opcjonalna, mapa, wykres, pdf]
options: [components, composables, mapWorker]
sources:
  - "nuxt:dist/module.mjs:7-18"
  - "nuxt:dist/module.mjs:50-70"
  - "nuxt:dist/module.mjs:72-87"
  - "nuxt:README.md:97-112"
  - "pkg:src/composables/usePdf.ts:107-109"
verified:
  by: "nuxt-coverage"
  at: "2026-12-03"
  method: source-read
---

# Optional entry points in Nuxt: maps, charts, PDF, editors

## Summary

Heavy components live in their own entry points (`@m3ui-vue/m3ui-vue/chart`, `/map`, `/pdf`, `/pdf-sign`, `/code-editor`, `/markdown`, `/rich-text-editor`, `/terminal`, `/qrcode`, `/barcode`), each tied to one peer package. The Nuxt module registers them only when that package is installed in the app (source: nuxt:dist/module.mjs:7-18; nuxt:dist/module.mjs:50-62). Nothing fails at build time when it is missing: the tag simply stays an unknown element, so a blank `<MChart>` or `<MMap>` usually means the peer is not installed.

## Details

### Which package unlocks which entry point

The module checks exactly one package per entry point (source: nuxt:dist/module.mjs:7-18):

| Entry point | Package the module looks for |
|---|---|
| `@m3ui-vue/m3ui-vue/chart` | `chart.js` |
| `@m3ui-vue/m3ui-vue/code-editor` | `codemirror` |
| `@m3ui-vue/m3ui-vue/markdown` | `markdown-it` |
| `@m3ui-vue/m3ui-vue/rich-text-editor` | `@tiptap/vue-3` |
| `@m3ui-vue/m3ui-vue/terminal` | `@xterm/xterm` |
| `@m3ui-vue/m3ui-vue/qrcode` | `qrcode-generator` |
| `@m3ui-vue/m3ui-vue/barcode` | `jsbarcode` |
| `@m3ui-vue/m3ui-vue/map` | `maplibre-gl` |
| `@m3ui-vue/m3ui-vue/pdf` | `pdfjs-dist` |
| `@m3ui-vue/m3ui-vue/pdf-sign` | `pdf-lib` |

An entry point may need more packages than the one the module looks for (for example the components' own peer list in their cards: `get_component` shows `peerDependencies`). Install everything the card lists; the module's check is only the switch for auto-import.

### What is skipped

- Components: every component whose `import` is an optional entry point is skipped when the package does not resolve (source: nuxt:dist/module.mjs:57-62).
- Composables: the same check applies to the `use*` values of that entry point, so `useM3Map`, `useM3MapLayers`, `useM3MapFilter` or `useM3Pdf` do not exist either (source: nuxt:dist/module.mjs:63-70). Calling them gives "useM3Map is not defined" at run time.
- The check runs once while Nuxt builds (`tryResolveModule` from the app's `modulesDir`), so after `npm i maplibre-gl` restart `nuxt dev` (source: nuxt:dist/module.mjs:50-56).

### Workers

- **Map (maplibre-gl 6):** with `mapWorker: true` (default) the module emits the worker file and adds a client plugin that calls `setMapWorker()`; maplibre-gl 5 needs nothing (source: nuxt:dist/module.mjs:72-87). Set `mapWorker: false` only when you call `setMapWorker()` yourself.
- **PDF:** the module does not set the pdf.js worker. Call `setPdfWorker()` from `@m3ui-vue/m3ui-vue/pdf` in a client plugin; without it pdf.js parses on the main thread (source: pkg:src/composables/usePdf.ts:107-109). Details: `get_composable` setPdfWorker.

### Explicit imports still work

Turning auto-import off (`components: false`) or importing from the entry point by hand (`import { MChart } from '@m3ui-vue/m3ui-vue/chart'`) bypasses the module's check; a missing peer then fails loudly at build time instead of rendering nothing.

## Examples

### Installing a chart and using it without imports

```bash
npm i chart.js vue-chartjs
```

```vue
<!-- nuxt -->
<script setup lang="ts">
const { data } = await useFetch('/api/stats/daily')
const labels = computed(() => data.value?.map((d: { day: string }) => d.day) ?? [])
const values = computed(() => data.value?.map((d: { count: number }) => d.count) ?? [])
</script>

<template>
  <MChart
    type="bar"
    :data="{ labels, datasets: [{ label: 'Zamówienia', data: values }] }"
  />
</template>
```

### The pdf.js worker in a client plugin

```ts
// plugins/pdf-worker.client.ts
import { setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export default defineNuxtPlugin(() => {
  setPdfWorker(workerSrc)
})
```

## Pitfalls

- A component of an optional entry point renders as nothing and Vue warns "Failed to resolve component": the peer is missing or `nuxt dev` was not restarted after installing it.
- `useM3Map()` / `useM3Pdf()` "is not defined": same cause; the composables follow the components.
- `check_template` in Nuxt mode adds an info line (`nuxt-optional-peer`) for every optional entry point a template uses, as a reminder.
- `mapWorker` covers maplibre-gl only; PDFs need their own `setPdfWorker()` plugin.
