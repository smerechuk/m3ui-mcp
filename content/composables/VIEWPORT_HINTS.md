---
name: VIEWPORT_HINTS
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.2.0"
related: [viewportFromHeaders, createM3UI, useWindowSizeClass]
keywords: [viewport hints, client hints, accept-ch, critical-ch, sec-ch-viewport-width, sec-ch-viewport-height, response header, chromium, exact window size first visit, podpowiedzi klienta, nagłówek odpowiedzi, rozmiar okna, pierwsza wizyta]
sources:
  - "pkg:src/composables/viewportHints.ts"
  - "pkg:src/__tests__/viewportHints.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "nuxt:README.md"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/NuxtPage.vue"
  - "https://m3ui.dev/getting-started/nuxt.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

The string `'Sec-CH-Viewport-Width, Sec-CH-Viewport-Height'`: the HTTP client hints that carry the browser window's size (Chromium), meant as the value of the `Accept-CH` and `Critical-CH` response headers (source: pkg:src/composables/viewportHints.ts:12-17; pkg:src/__tests__/viewportHints.test.ts:38-40).

## Usage

- Set it as `Accept-CH` and `Critical-CH` on the HTML response so Chromium sends the window's size with the next request, and the server (through `viewportFromHeaders`) can render the adaptive layouts at the exact size on a first visit too (source: pkg:src/composables/viewportHints.ts:59-64; nuxt:README.md:164-167).
- With `Critical-CH`, Chromium repeats the very first request once to send the hints; later requests carry them after `Accept-CH` alone (source: pkg:src/composables/viewportHints.ts:14-16).
- In Nuxt set `m3ui: { cookies: true, viewportHints: true }` instead: the module sets `Accept-CH`, `Critical-CH` and a `Vary` header with this exact value, only when `cookies` and `viewportHints` are both on and headers were not yet sent (source: nuxt:dist/runtime/plugin.js:20-28; nuxt:dist/module.d.mts:50-55).

## Returns

A constant `string`; there is nothing to call (source: pkg:src/composables/viewportHints.ts:17).

## Behavior

- Not a list: it is already formatted as a comma-separated header value (source: pkg:src/composables/viewportHints.ts:17).
- Hints reach the server only in Chromium-based browsers; others ignore the headers and the server falls back to the device guess of `viewportFromHeaders` (source: pkg:src/composables/viewportHints.ts:12-13; pkg:src/composables/viewportHints.ts:80).

## Examples

### Minimal

```ts
import { VIEWPORT_HINTS } from '@m3ui-vue/m3ui-vue'

export const hintHeaders = { 'Accept-CH': VIEWPORT_HINTS }
```

### Typical: ask on every HTML response, repeat the first request

```ts
import { VIEWPORT_HINTS } from '@m3ui-vue/m3ui-vue'

export function addViewportHints(headers: Headers): void {
  headers.set('Accept-CH', VIEWPORT_HINTS)
  headers.set('Critical-CH', VIEWPORT_HINTS)
  // The page depends on the hints now, so caches must keep copies apart
  headers.append('Vary', VIEWPORT_HINTS)
}
```

The Nuxt module sends the same three headers (source: nuxt:dist/runtime/plugin.js:23-26).

### Advanced: hints plus the server-side read

```ts
import { createM3UI, VIEWPORT_HINTS, viewportFromHeaders } from '@m3ui-vue/m3ui-vue'

export function handle(request: Request): { headers: Record<string, string>; plugin: ReturnType<typeof createM3UI> } {
  // First visit: no cookie, no hints yet. The critical hint makes the browser retry with them
  const viewport = viewportFromHeaders(request.headers, { guess: true })
  return {
    headers: { 'Accept-CH': VIEWPORT_HINTS, 'Critical-CH': VIEWPORT_HINTS, Vary: VIEWPORT_HINTS },
    plugin: createM3UI({ cookies: true, initialState: { viewport } }),
  }
}
```

### Nuxt

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { cookies: true, viewportHints: true } }) -->
<script setup lang="ts">
const { width, widthClass } = useM3WindowSizeClass()
</script>

<template>
  <p>{{ width }} px ({{ widthClass }})</p>
</template>
```

## Pitfalls

- It sets no header by itself; passing it to nothing does nothing (source: pkg:src/composables/viewportHints.ts:17).
- `Critical-CH` costs one repeated request on the first visit, which is why the Nuxt option `viewportHints` defaults to `false` (source: nuxt:README.md:109; nuxt:dist/module.mjs:30).
- Forgetting `Vary` can let a shared cache serve one device's rendered layout to another (inferred from source: nuxt:dist/runtime/plugin.js:25-26).
- In Nuxt the option works only together with `cookies` (source: nuxt:dist/runtime/plugin.js:20).

## Demo

- Docs: https://m3ui.dev/getting-started/nuxt.md
- Source: docs@a6d865f:src/pages/NuxtPage.vue
