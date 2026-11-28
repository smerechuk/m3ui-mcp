---
id: ssr-and-hydration
title: "Server rendering and hydration"
titlePl: "Renderowanie na serwerze i hydratacja"
summary: "How the module lets the server render the user's theme and the adaptive layouts at the right size, what it cannot know (system preferences, first-visit window size) and how the first client frame is kept identical to the server's HTML."
keywords: [ssr, hydration, server rendering, viewport, window size, mismatch, clientonly, initialstate, ishydrating, client hints, renderowanie serwerowe, hydratacja, rozmiar okna, niezgodność, pierwsza wizyta]
options: [cookies, viewportHints, themeScript]
sources:
  - "nuxt:README.md:13-16"
  - "nuxt:README.md:132-166"
  - "nuxt:dist/runtime/plugin.js:10-51"
  - "nuxt:dist/module.d.mts:41-54"
  - "nuxt:dist/module.mjs:7-17"
  - "pkg:src/plugin.ts:68-122"
  - "pkg:src/composables/_ssrState.ts:26-80"
  - "pkg:src/composables/_hydration.ts:3-10"
  - "pkg:src/composables/viewportHints.ts:71-81"
  - "lib@9a05736:CHANGELOG.md:339"
  - "lib@9a05736:CHANGELOG.md:410"
  - "lib@9a05736:CHANGELOG.md:456-472"
  - "lib@9a05736:CHANGELOG.md:475"
  - "nuxtrepo@df2bc63:test/basic.test.ts:8-45"
  - "nuxtrepo@df2bc63:test/browser.test.ts:9-30"
  - "packio:nuxt.config.ts:26"
verified:
  by: "A5"
  at: "2026-11-26"
  method: test-read
---

# Server rendering and hydration

## Summary

Every component renders on the server, and the author says server rendering and the Nuxt module are new and in beta (source: nuxt:README.md:13-16). Two things the server cannot know are bridged by the module: the user's theme choice (through cookies) and the browser window's size (through a cookie, client hints, or a guess from the device). A flag tells the library when the app is still hydrating so the first client frame matches the server's HTML (source: nuxt:README.md:132-166; pkg:src/plugin.ts:68-98).

## Details

### Theme on the server

With `cookies` on (the default) the plugin reads the cookies `m3-theme`, `m3-palette` and `m3-contrast` (with the `storagePrefix`, if any) and passes them to the library as `initialState` (source: nuxt:dist/runtime/plugin.js:14-34). `useM3Theme()` and `useM3ColorPalette()` then report the user's choice during server rendering and while hydrating, so UI built from them needs no `<ClientOnly>` (source: pkg:src/composables/_ssrState.ts:26-41; nuxt:README.md:134-137).

Missing or invalid cookie values fall back to the plugin's defaults by the same rules as the client: an invalid theme becomes `system`, an invalid contrast is ignored, a missing palette uses `palette`, or the baseline when a `seed` is configured (source: pkg:src/plugin.ts:109-122).

What the server cannot know is the operating system's preferences. With the `system` theme the server reports `theme` as `system` (whether the page ends up dark is decided in the browser), and a `system` contrast resolves to `standard` there (source: nuxt:README.md:149-152; lib@9a05736:CHANGELOG.md:456).

### Window size and adaptive layouts

`MNavigationSuite`, `MListDetail`, `MSupportingPane` and `useWindowSizeClass()` measure their own size, which the server does not have (source: nuxt:README.md:156-158). The server resolves a size in this order (source: pkg:src/composables/viewportHints.ts:71-81; nuxt:dist/runtime/plugin.js:15-19):

| Order | Source | When it is available |
|---|---|---|
| 1 | The `m3-viewport` cookie (`<width>x<height>`), written on load and, debounced, on resize | From the second visit on, with `cookies` |
| 2 | Client hints `Sec-CH-Viewport-Width` and `Sec-CH-Viewport-Height` | First visit, Chromium, only with `viewportHints` |
| 3 | A guess for the kind of device (phone, tablet or desktop) from `Sec-CH-UA-Mobile` and the user agent | First visit, library 1.2.0 or later |

(source: nuxt:README.md:156-163; lib@9a05736:CHANGELOG.md:339; pkg:src/composables/_ssrState.ts:52-65)

The resolved size is stored with `useState('m3ui-viewport')` so it travels to the client in the payload (source: nuxt:dist/runtime/plugin.js:15-19; nuxtrepo@df2bc63:test/basic.test.ts:35-37). On the client, the cookie is read when there is no payload value (source: nuxt:dist/runtime/plugin.js:17-18).

With `viewportHints: true` the server sends `Accept-CH`, `Critical-CH` and `Vary` for the two hint headers, and Chromium repeats the first request once with them; later visits have the cookie anyway (source: nuxt:dist/runtime/plugin.js:20-28; nuxt:README.md:161-163; nuxtrepo@df2bc63:test/basic.test.ts:39-44).

### The hydration rule

The plugin passes `isHydrating: () => !!nuxtApp.isHydrating` to the library (source: nuxt:dist/runtime/plugin.js:40). While a component is being hydrated:

- the adaptive layouts and `useWindowSizeClass()` render their first frame at the server's size, then adapt once mounted;
- `useM3Theme()` and `useM3ColorPalette()` return the initial state until the component is mounted, then switch to the live stored value.

(source: pkg:src/plugin.ts:68-74; pkg:src/composables/_ssrState.ts:26-41; pkg:src/composables/_hydration.ts:3-10)

So when the cookie was missing or the window differs, the layout may change right after hydration instead of producing a mismatch warning (inferred from source: pkg:src/composables/_ssrState.ts:31-41).

### Known server-rendering fixes in the library

These explain odd advice in older issues and tell you the minimum versions to expect:

- Importing the library used to read `localStorage`, `window` and `document` at module load; since 1.0.2 theme, palette, contrast and theme-color are applied only in the browser (source: lib@9a05736:CHANGELOG.md:475).
- A dialog mounted open on the server used to touch `ResizeObserver`; the open watcher now handles the server (source: lib@9a05736:CHANGELOG.md:410).
- `MLightbox` open on load opens once mounted while hydrating, and a choice kept only in a cookie is no longer erased (source: lib@9a05736:CHANGELOG.md:465-466).
- The module's own tests build fixture apps, check their server-rendered HTML and hydrate one in Chromium, failing on any hydration warning or page error; the browser test is skipped without a Chromium (source: nuxtrepo@df2bc63:test/browser.test.ts:9-30; nuxt:README.md:178-180).

### Comparison with Packio

The sibling project `packio-m3` renders on the server (no `ssr: false`) and sets `viewportHints: true`, so a first visit in Chromium renders the adaptive shell at the exact size. Its work layout reads `widthClass` from `useM3WindowSizeClass()` and switches the navigation to the expanded rail from 840 px up. Its pages sit behind a login, so shared caching of rendered HTML is not a concern there. This repository's own `nuxt.config.ts` does not use the module yet (source: packio:nuxt.config.ts:26).

## Examples

### Layout that follows the window size

```vue
<!-- nuxt -->
<script setup lang="ts">
const { widthClass } = useM3WindowSizeClass()
const wide = computed(() => !['compact', 'medium'].includes(widthClass.value))
</script>

<template>
  <MNavigationSuite :layout="wide ? 'rail-expanded' : 'auto'" model-value="/" :items="[]">
    <slot />
  </MNavigationSuite>
</template>
```

### Theme-dependent label without ClientOnly

```vue
<!-- nuxt -->
<script setup lang="ts">
const { theme } = useM3Theme()
</script>

<template>
  <MChip>{{ theme === 'dark' ? 'Dark' : 'Light or system' }}</MChip>
</template>
```

## Pitfalls

- Code of your own that reads `window.innerWidth` or `matchMedia` during setup will not match the server's HTML. Use `useM3WindowSizeClass()` or measure in `onMounted` (inferred from source: pkg:src/composables/_hydration.ts:3-10).
- A page that is prerendered or cached for everyone cannot read a user's cookies; it renders for whatever size and theme the build or the first request had, and the layout adapts after hydration (inferred from source: nuxt:dist/runtime/plugin.js:14-34).
- `viewportHints` adds `Vary` headers for the hint names, which can split shared caches in front of the app; use it only where the pages are personalized anyway (inferred from source: nuxt:dist/runtime/plugin.js:20-28).
- Disabling `cookies` removes the server's knowledge of theme and size: `useM3Theme()` then reports the library defaults on the server, and a theme toggle's icon may differ until hydration (source: nuxt:dist/runtime/plugin.js:29-34; nuxt:README.md:134-137).
- The `system` theme and `system` contrast cannot be resolved on the server, so the first paint for such users depends on the inline theme script (see `cookies-and-theme-script`) (source: nuxt:README.md:149-152).
- Optional entry points (maps, PDF, charts, editors) work on the server only when their peer packages are installed; the module does not register them otherwise (source: nuxt:dist/module.mjs:7-17).
