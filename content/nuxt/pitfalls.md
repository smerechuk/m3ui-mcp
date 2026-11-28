---
id: pitfalls
title: "Nuxt module pitfalls"
titlePl: "Pułapki modułu Nuxt"
summary: "A checklist of what goes wrong when using M3UI in Nuxt: silent no-op without the library, missing optional peers, empty composable prefix, JSON-only options, theme and contrast CSS, first-visit flashes, versions, CSP and the sibling Packio project's specifics."
keywords: [pitfalls, gotchas, nuxt, troubleshooting, hydration warning, unknown component, contrast, version mismatch, csp, pułapki, rozwiązywanie problemów, nieznany komponent, kontrast, wersje, błędy hydratacji]
options: [components, composables, cookies, viewportHints, mapWorker, locale]
sources:
  - "nuxt:README.md:13-16"
  - "nuxt:README.md:40-50"
  - "nuxt:README.md:156-166"
  - "nuxt:README.md:168-184"
  - "nuxt:dist/module.mjs:37-82"
  - "nuxt:dist/module.mjs:97"
  - "nuxt:dist/runtime/plugin.js:14-49"
  - "pkg:src/plugin.ts:52-57"
  - "pkg:src/components/MChart.vue:103-106"
  - "nuxt:dist/module.mjs:7-17"
  - "pkg:src/plugin.ts:150-162"
  - "nuxtrepo@df2bc63:CHANGELOG.md:8-75"
  - "issue:SrWither/m3ui-vue#1"
  - "packio:nuxt.config.ts:11"
verified:
  by: "A5"
  at: "2026-11-26"
  method: source-read
---

# Nuxt module pitfalls

## Summary

The module is small and mostly mechanical, so most problems come from what it quietly does not do. This page lists them, each with the page that explains the mechanism: `module-options`, `auto-imports`, `ssr-and-hydration`, `cookies-and-theme-script`, `i18n-auto`.

## Details

### Setup and versions

- The module is beta according to its author. Report hydration warnings and rendering differences upstream (source: nuxt:README.md:13-16).
- If `@m3ui-vue/m3ui-vue` is not installed, or its `dist/api.json` is unreadable, the module logs one error and registers nothing (source: nuxt:dist/module.mjs:37-44).
- Keep `vue` in the app's own dependencies; with pnpm a second copy of Vue can end up on the server (source: nuxt:README.md:40-41).
- Options need minimum library versions: `cookies` 1.0.3, device guess for the first visit 1.2.0, `storagePrefix` 1.2.2, `mapWorker` 1.6.0. Module 0.5.0 was tested with library 1.6.0 (source: nuxtrepo@df2bc63:CHANGELOG.md:8-75).
- The module's development stub types the `m3ui` options loosely (no palette autocompletion); the published build types them properly (source: nuxt:README.md:182-184).

### Components and imports

- The module checks only the main package of an optional entry (for `/chart` that is `chart.js`), so `MChart` is registered even without `vue-chartjs`, which it also loads (source: pkg:src/components/MChart.vue:103-106; nuxt:dist/module.mjs:7-17).
- A tag of an entry point with an optional peer (map, PDF, charts, editors, QR, barcode, terminal, markdown, rich text) is simply unknown when the peer package is missing (source: nuxt:dist/module.mjs:45-57).
- The default composable prefix is `M3`; an options object without `prefix` removes it entirely (source: nuxt:dist/module.mjs:59-64).
- Functions, constants, types and `palettes` are not auto-imported (source: nuxt:README.md:94).

### Theme, CSS and first paint

- Plugin options and a custom `locale` are serialized to JSON; functions and refs are lost (inferred from source: nuxt:dist/module.mjs:97).
- The theme and palette CSS go into your own stylesheet after Tailwind; medium and high contrast for built-in palettes also need the `palettes-contrast` import (source: nuxt:README.md:43-50; pkg:src/plugin.ts:52-57).
- A `seed` default cannot be generated before the app loads, so the first visit shows the baseline palette (source: nuxt:README.md:165-166).
- `themeColor` is applied only in the browser; the server-rendered HTML does not contain it (source: pkg:src/plugin.ts:150-162).
- `system` theme and contrast are unknown to the server (source: nuxt:README.md:149-152).

### Rendering and caching

- Anything that reads the window while rendering will mismatch; use `useM3WindowSizeClass()` or `onMounted` (inferred from source: nuxt:README.md:156-158).
- `viewportHints` costs a first visit in Chromium one repeated request and adds `Vary` headers (source: nuxt:README.md:161-163; nuxt:dist/runtime/plugin.js:20-28).
- Pages that are prerendered or cached for all users do not see per-user cookies (inferred from source: nuxt:dist/runtime/plugin.js:14-34).
- With `maplibre-gl` 6 the module must register the worker or maps stay blank; with `mapWorker: false` call `setMapWorker()` yourself (source: nuxt:README.md:110).

### Other

- Right-to-left support is undocumented; an upstream question about it is open (source: issue:SrWither/m3ui-vue#1).
- No Polish preset exists for the built-in text; see `i18n-auto`.

### Packio specifics

- This repository's `nuxt.config.ts` still uses `@nuxt/ui` and has no `m3ui` key; the migration is in the sibling `packio-m3` project (source: packio:nuxt.config.ts:26).
- The content security policy allows `'unsafe-inline'` scripts today, which the inline theme script needs. Tightening the policy later requires a hash or a nonce for it (source: packio:nuxt.config.ts:11).
- The library's cookies are an accepted exception to "persist only through `usePersistentState`", because the server reads them before the first paint (see `cookies-and-theme-script`).
- Contrast: the sibling project sets no `contrast` option and imports only `theme` and `palettes`; a user-facing contrast switch would need `palettes-contrast`.
- Local component names must not collide with library names (`M` plus capital letters), because local components are registered without a path prefix.

## Examples

### Checking what the module registered

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()
</script>

<template>
  <MButton @click="toast.info('The module is working')">Test</MButton>
</template>
```

## Pitfalls

- Do not copy examples written for plain Vue into a Nuxt page without checking imports: the Nuxt names are `useM3*` and need no import, while functions still do (source: nuxt:README.md:73-94).
- When something is unknown after an upgrade, restart the dev server so the module re-reads the library's `api.json` (inferred from source: nuxt:dist/module.mjs:37-65).
