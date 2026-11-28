---
name: setPdfWorker
kind: function
entry: "@m3ui-vue/m3ui-vue/pdf"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [usePdf, MPdfViewer, setMapWorker]
keywords: [pdf worker, pdfjs worker, pdf.worker.min.mjs, worker src, pdf main thread, pdf slow, pdf viewer setup, vite url import, pdfjs-dist, konfiguracja pdf, worker pdf, wolne ładowanie pdf, start aplikacji, podgląd pdf]
sources:
  - "pkg:src/composables/usePdf.ts"
  - "pkg:src/components/MPdfViewer.vue"
  - "pkg:src/pdf.ts"
  - "pkg:src/composables/useMap.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/main.ts"
  - "https://m3ui.dev/composables/usepdf.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "source-read" }
---

## Summary

Sets the pdf.js worker URL once for the whole app, used by every `usePdf` and `MPdfViewer` that does not have its own `workerSrc` (source: pkg:src/composables/usePdf.ts:104-109; pkg:src/composables/usePdf.ts:113-124).

## Usage

- Call it once at startup, before the first PDF loads. With Vite: `import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'` then `setPdfWorker(workerSrc)` (source: pkg:src/composables/usePdf.ts:58-61; docs@51b7fdc:src/main.ts:5-17).
- A single viewer or composable can take its own `workerSrc` option or prop; that wins over the global value (source: pkg:src/composables/usePdf.ts:114-118; pkg:src/components/MPdfViewer.vue:144-145).
- Needs the `pdfjs-dist` package installed (an optional peer of the library) (source: pkg:src/components/MPdfViewer.vue:86).

## Lifecycle and SSR

- It only stores a string, so it is safe anywhere. pdf.js itself is imported dynamically on the first `usePdf` load in the browser (`typeof window === 'undefined'` skips loading on the server) (source: pkg:src/composables/usePdf.ts:104-124; pkg:src/composables/usePdf.ts:192-195).
- The URL is applied once, when pdf.js is first loaded: the loader caches its promise in a module variable, so later calls (or a different `workerSrc`) do not reconfigure a loaded pdf.js (inferred from source: pkg:src/composables/usePdf.ts:111-123).
- Nuxt: the module does not register a PDF worker for you (only the map worker); set it in a client plugin (inferred from source: nuxt:dist/module.mjs:67-80).

## Behavior

- With a worker URL: `GlobalWorkerOptions.workerSrc` is set to it (source: pkg:src/composables/usePdf.ts:117-118).
- Without one (and none already set on pdf.js): the library imports `pdfjs-dist/build/pdf.worker.min.mjs` itself, so pdf.js runs on the main thread. It works but parsing a big file blocks the page meanwhile (source: pkg:src/composables/usePdf.ts:119-121; pkg:src/composables/usePdf.ts:57-61).
- Precedence: the explicit `workerSrc` option or prop, then the global value (source: pkg:src/composables/usePdf.ts:117).

## Examples

### Minimal (Vue + Vite, in `main.ts`)

```ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import App from './App.vue'

setPdfWorker(workerSrc)
createApp(App).use(createM3UI()).mount('#app')
```

### Typical: next to the map worker

```ts
import { setMapWorker } from '@m3ui-vue/m3ui-vue/map'
import { setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'
import mapWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// Both heavy libraries parse off the main thread
setMapWorker(mapWorker)
setPdfWorker(pdfWorker)
```

### Advanced: one viewer with its own worker

```vue
<script setup lang="ts">
import { MPdfViewer } from '@m3ui-vue/m3ui-vue/pdf'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

defineProps<{ src: string }>()
</script>

<template>
  <!-- workerSrc here wins over setPdfWorker for this viewer -->
  <MPdfViewer :src="src" :worker-src="workerSrc" class="h-[32rem]" />
</template>
```

### Nuxt

```ts
// plugins/pdf-worker.client.ts
import { setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export default defineNuxtPlugin(() => {
  setPdfWorker(workerSrc)
})
```

## Pitfalls

- Forgetting it is not fatal (pdf.js falls back to the main thread) but large documents freeze the page while they parse (source: pkg:src/composables/usePdf.ts:57-61).
- Calling it after the first PDF has loaded does nothing for pdf.js already initialised (inferred from source: pkg:src/composables/usePdf.ts:111-123).
- It takes a `string`; `undefined` is not accepted (unlike `setMapWorker`), so there is no way to clear it (source: pkg:src/composables/usePdf.ts:107).
- Not to be confused with `setMapWorker` from the `/map` entry point (source: pkg:src/composables/useMap.ts:17-19).

## Demo

- The docs app sets both workers in its `main.ts`: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/main.ts ; reference page: https://m3ui.dev/composables/usepdf.
