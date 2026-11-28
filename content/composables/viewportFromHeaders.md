---
name: viewportFromHeaders
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.2.0"
related: [VIEWPORT_HINTS, createM3UI, useWindowSizeClass, themeInitScript, MNavigationSuite, MListDetail, MSupportingPane]
keywords: [viewport from headers, server side window size, ssr viewport, client hints, sec-ch-viewport-width, adaptive layout ssr, first paint layout, hydration mismatch layout, user agent guess, m3-viewport cookie, rozmiar okna na serwerze, układ adaptacyjny ssr, nagłówki żądania, ciasteczko rozmiaru okna, pierwsze renderowanie, urządzenie z user agenta]
sources:
  - "pkg:src/composables/viewportHints.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/__tests__/viewportHints.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "nuxt:README.md"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/NuxtPage.vue"
  - "https://m3ui.dev/getting-started/nuxt.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Works out, from a request's headers, the window size the server should render the adaptive layouts at, returning `{ width, height }` or `undefined`; the result goes to `createM3UI({ initialState: { viewport } })` (source: pkg:src/composables/viewportHints.ts:59-80).

## Usage

- Use it in a custom SSR entry (Vite SSR, Express, Hono). In Nuxt the module calls it for you (source: nuxt:dist/runtime/plugin.js:15-19).
- It matters for `MNavigationSuite`, `MListDetail`, `MSupportingPane` and `useWindowSizeClass()`: they measure their own size, which a server cannot, so without a viewport they render compact on the server and then switch once mounted (source: pkg:src/plugin.ts:93-96; nuxt:README.md:156-162).
- Sources, in priority order (source: pkg:src/composables/viewportHints.ts:59-64; pkg:src/__tests__/viewportHints.test.ts:11-18):
  1. The `m3-viewport` cookie (`<width>x<height>`), written by the browser when `createM3UI({ cookies: true })` is on: any visit after the first.
  2. Chromium's viewport client hints `Sec-CH-Viewport-Width` and `Sec-CH-Viewport-Height`, once the server asked for them with `VIEWPORT_HINTS`. Older Chromium sends only the width: the height is then `width * 2.2` below 600 px, else `width * 0.625`, rounded.
  3. A first-visit guess standing for the device kind, unless `guess: false`.
- Pass `storagePrefix` when `createM3UI` has one, so the prefixed cookie name is read (source: pkg:src/composables/viewportHints.ts:36-37; pkg:src/composables/viewportHints.ts:72).

## Returns

`ViewportSize | undefined`. `undefined` means nothing in the request tells; the layouts then render compact (source: pkg:src/composables/viewportHints.ts:56-58; pkg:src/composables/viewportHints.ts:80).

The device guess uses fixed sizes (source: pkg:src/composables/viewportHints.ts:19-25; pkg:src/composables/viewportHints.ts:45-57):

| Request says | Size | Class |
|---|---|---|
| `Sec-CH-UA-Mobile: ?1` | 412 x 915 | compact |
| iPad, Tablet, PlayBook, Silk, Kindle, or Android without "Mobile" in the user agent | 820 x 1180 | medium |
| `Sec-CH-UA-Mobile: ?0` | 1280 x 800 | large |
| user agent with Mobi, iPhone, iPod, Android, BlackBerry, Opera Mini or IEMobile | 412 x 915 | compact |
| any other user agent | 1280 x 800 | large |
| no user agent | `undefined` | compact |

## Lifecycle and SSR

- Server-side only in practice: it is a pure function of the headers and never touches `window` or `document`. It accepts a fetch `Headers` or a plain object (Node, h3) and matches header names case-insensitively (source: pkg:src/composables/viewportHints.ts:3-32; pkg:src/__tests__/viewportHints.test.ts:31-36).
- Sizes must be finite, positive and below 20 000; anything else (a garbled cookie such as `wide`) is ignored and the next source is tried (source: pkg:src/composables/viewportHints.ts:34-43; pkg:src/__tests__/viewportHints.test.ts:33).
- The server size is only the first paint: after hydration the layouts measure and settle on the exact size. A layout placed in a narrower column than the window corrects itself on the client (source: nuxt:README.md:156-162).

## Behavior

- A tablet check comes before the mobile hint's `?0`, so an Android tablet whose Chromium says `?0` and omits "Mobile" is a tablet and not a desktop. Only `?1` is trusted ahead of the user agent (source: pkg:src/composables/viewportHints.ts:49-53; pkg:src/__tests__/viewportHints.test.ts:23-25).
- If the cookie exists it wins even over fresh hints, so a resized window shows up from the next request that carries the updated cookie (the browser rewrites it on load and, debounced 300 ms, on resize) (source: pkg:src/composables/viewportHints.ts:72-73; pkg:src/composables/_ssrState.ts:55-65).

## Examples

### Minimal

```ts
import { viewportFromHeaders } from '@m3ui-vue/m3ui-vue'

const viewport = viewportFromHeaders({ 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148' })
console.log(viewport) // { width: 412, height: 915 }
```

### Typical: a custom SSR entry

```ts
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createM3UI, MNavigationSuite, viewportFromHeaders } from '@m3ui-vue/m3ui-vue'

export async function render(request: Request): Promise<string> {
  const viewport = viewportFromHeaders(request.headers)
  const app = createSSRApp({
    render: () => h(MNavigationSuite, { modelValue: 'orders', items: [{ value: 'orders', label: 'Zamówienia', icon: 'inventory_2' }] }),
  })
  app.use(createM3UI({ cookies: true, initialState: { viewport } }))
  return renderToString(app)
}
```

With a desktop size the suite renders a rail beside the content; with `undefined` it renders a bar under it (source: pkg:src/__tests__/ssr.test.ts:154-159).

### Advanced: exact size on the first visit with client hints, and a prefix

```ts
import { createM3UI, VIEWPORT_HINTS, viewportFromHeaders } from '@m3ui-vue/m3ui-vue'

const storagePrefix = 'admin'

export function responseHeaders(): Record<string, string> {
  return { 'Accept-CH': VIEWPORT_HINTS, 'Critical-CH': VIEWPORT_HINTS, Vary: VIEWPORT_HINTS }
}

export function plugin(headers: Headers) {
  // `guess: false`: when nothing exact is known, render compact instead of a guessed device size
  const viewport = viewportFromHeaders(headers, { storagePrefix, guess: false })
  return createM3UI({ cookies: true, storagePrefix, initialState: { viewport } })
}
```

`Critical-CH` makes Chromium repeat the very first request once with the hints; the Nuxt module also sets `Vary` to the hints (source: nuxt:dist/runtime/plugin.js:20-28; pkg:src/composables/viewportHints.ts:12-17).

### Nuxt

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { cookies: true, viewportHints: false } }) -->
<script setup lang="ts">
const { widthClass } = useM3WindowSizeClass()
</script>

<template>
  <p>Klasa szerokości: {{ widthClass }}</p>
</template>
```

The module reads the cookie or the headers on the server (`fromHeaders(useRequestHeaders(), { storagePrefix })`) and stores the result in `useState('m3ui-viewport')`; no code of yours is needed (source: nuxt:dist/runtime/plugin.js:15-19).

### Scenario: the worker app on a scanner phone

Phones should get their compact layout from the first byte. Keep `cookies: true` (the default guess already treats a mobile user agent as 412 x 915) and turn `viewportHints` on only if a wrong first paint is visible on tablets (source: nuxt:README.md:156-162).

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: m3ui: { cookies: true, viewportHints: true } -->
<script setup lang="ts">
const { widthClass, heightClass } = useM3WindowSizeClass()
</script>

<template>
  <p>{{ widthClass }} / {{ heightClass }}</p>
</template>
```

## Pitfalls

- Needs `cookies: true` on the plugin for anything beyond the device guess and the hints: without it no `m3-viewport` cookie is ever written (source: pkg:src/composables/_ssrState.ts:55-58).
- Forgetting the same `storagePrefix` makes it read the unprefixed cookie of another app (source: pkg:src/composables/viewportHints.ts:36-37; pkg:src/plugin.ts:84-88).
- The guess is a size standing for a device kind, not a measurement: a desktop browser in a narrow window is rendered as 1280 x 800 on the first visit and corrected on the client (source: nuxt:README.md:156-162).
- Client hints are Chromium only; Safari and Firefox fall back to the guess (source: pkg:src/composables/viewportHints.ts:12-13; pkg:src/composables/viewportHints.ts:80).
- Client hints cost one repeated first request (`Critical-CH`); this is why the Nuxt option `viewportHints` is off by default (source: nuxt:README.md:108; pkg:src/composables/viewportHints.ts:14-16).
- It does not set any response header; use `VIEWPORT_HINTS` for that (source: pkg:src/composables/viewportHints.ts:17).

## Demo

- Docs: https://m3ui.dev/getting-started/nuxt.md
- Source: docs@51b7fdc:src/pages/NuxtPage.vue
