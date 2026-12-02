---
name: setMapWorker
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.6.0"
related: [MMap, useMap, setPdfWorker]
keywords: [map worker, maplibre worker, setworkerurl, blank map, empty map, maplibre-gl 6, vite worker url, bundler, map does not render, mapa pusta, worker mapy, pusta mapa, biała mapa, konfiguracja mapy, start aplikacji]
sources:
  - "pkg:src/composables/useMap.ts"
  - "pkg:src/components/MMap.vue"
  - "pkg:src/__tests__/MMap.test.ts"
  - "pkg:src/map.ts"
  - "pkg:src/composables/usePdf.ts"
  - "nuxt:dist/module.mjs"
  - "nuxt:dist/module.d.mts"
  - "nuxt:README.md"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/main.ts"
  - "https://m3ui.dev/composables/usemap.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Stores one default URL of MapLibre's worker for every `MMap`; `MMap` passes it to maplibre's `setWorkerUrl()` right before it creates its first map. Without it, maplibre-gl 6 under a bundler leaves maps blank (source: pkg:src/composables/useMap.ts:9-19; pkg:src/components/MMap.vue:282-288).

## Usage

- Call it once at app startup (client side), before any `MMap` mounts. With Vite: `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'` then `setMapWorker(workerUrl)` (source: pkg:src/composables/useMap.ts:11-16).
- A single map can override it with the `workerUrl` prop of `MMap`; the prop wins over the global value (source: pkg:src/components/MMap.vue:66-69; pkg:src/components/MMap.vue:287; pkg:src/__tests__/MMap.test.ts:47-60).
- maplibre-gl 5 does not need it; maplibre-gl 6 runs its worker from a separate file that the bundler has to emit (source: lib@5999b7c:CHANGELOG.md:150).
- Pass `undefined` to clear the default (source: pkg:src/composables/useMap.ts:17-19; pkg:src/__tests__/MMap.test.ts:59).
- Why not call maplibre's own `setWorkerUrl()`: that would load `maplibre-gl` at startup, while `setMapWorker` only stores a string and `MMap` applies it after it loads maplibre for the first map (source: pkg:src/composables/useMap.ts:14-15).

## Lifecycle and SSR

- It only assigns a module-level variable, so it is safe on the server; the URL is read in `MMap`'s `onMounted` (client only) (source: pkg:src/composables/useMap.ts:9-24; pkg:src/components/MMap.vue:282-288).
- The value is read on each `MMap` mount, so a later call affects maps mounted afterwards, not a map already created (inferred from source: pkg:src/components/MMap.vue:287-288).
- Nuxt: `@m3ui-vue/nuxt` does it for you by default. When `mapWorker` is true (default), `maplibre-gl` is installed and its major version is 6 or higher, the module adds a client plugin that imports the worker as `?worker&url` and calls `setMapWorker`. Set `mapWorker: false` to do it yourself (source: nuxt:dist/module.mjs:72-87; nuxt:dist/module.d.mts:62-66; nuxt:README.md:111).
- `setMapWorker` is a function, not a `use*` composable, so the module does not auto-import it: import it from `@m3ui-vue/m3ui-vue/map` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- `MMap` calls `setWorkerUrl` only when a URL exists (`props.workerUrl ?? mapWorkerUrl()` is truthy); with neither it leaves MapLibre's default alone (source: pkg:src/components/MMap.vue:287-288; pkg:src/__tests__/MMap.test.ts:49-51).
- Priority in the test: no URL, nothing is set; the `workerUrl` prop is used; the global value is used when the prop is missing; the prop beats the global (source: pkg:src/__tests__/MMap.test.ts:47-59).

## Examples

### Minimal (Vue + Vite, one line at startup)

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { MMap, setMapWorker } from '@m3ui-vue/m3ui-vue/map'

// Once, before the first MMap mounts
setMapWorker(workerUrl)
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :center="[21.01, 52.23]" :zoom="10" class="h-80" />
</template>
```

### Typical: in `main.ts`

```ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { setMapWorker } from '@m3ui-vue/m3ui-vue/map'
import mapWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import App from './App.vue'

setMapWorker(mapWorker)
createApp(App).use(createM3UI()).mount('#app')
```

### Advanced: one map with its own worker

The `workerUrl` prop beats the global value for that map only.

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap } from '@m3ui-vue/m3ui-vue/map'

// For example a copy of the worker served from your own path
const customWorker = '/assets/maplibre-gl-worker.js'
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :worker-url="customWorker" class="h-80" />
</template>
```

### Nuxt

By default nothing to write: the module registers the plugin itself for maplibre-gl 6. To do it by hand, switch the option off and add a client plugin.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { mapWorker: false },
})
```

```ts
// plugins/map-worker.client.ts
import { setMapWorker } from '@m3ui-vue/m3ui-vue/map'
import mapWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

export default defineNuxtPlugin(() => {
  setMapWorker(mapWorker)
})
```

## Pitfalls

- Forgetting it with maplibre-gl 6 gives a blank map and no obvious error. It is the first thing to check (source: pkg:src/composables/useMap.ts:11-13).
- Do not call `maplibre-gl`'s `setWorkerUrl()` at startup instead; that pulls the whole library into the initial bundle (source: pkg:src/composables/useMap.ts:14-15).
- Setting it after the first `MMap` has mounted does not fix that map (inferred from source: pkg:src/components/MMap.vue:287-288).
- The Nuxt module only registers its plugin when `maplibre-gl` is resolvable and its version is at least 6; with a wrong or missing peer nothing is added (source: nuxt:dist/module.mjs:72-87).
- Not to be confused with `setPdfWorker`, which configures pdf.js (source: pkg:src/composables/usePdf.ts:104-109).

## Demo

- The docs app calls it in its `main.ts` next to `setPdfWorker` (source: docs@b784151:src/main.ts:17-19).
- Site: https://m3ui.dev/composables/usemap (the worker is described with `useMap`).
