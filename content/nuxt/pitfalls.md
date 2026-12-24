---
id: pitfalls
title: "Nuxt module pitfalls"
summary: "A checklist of what goes wrong when using M3UI in Nuxt: silent no-op without the library, missing optional peers, empty composable prefix, JSON-only options, theme and contrast CSS, first-visit flashes, versions, CSP and naming collisions."
keywords: [pitfalls, gotchas, nuxt, troubleshooting, hydration warning, unknown component, contrast, version mismatch, csp]
options: [components, composables, cookies, viewportHints, mapWorker, locale]
sources:
  - "nuxt:README.md:13-16"
  - "nuxt:README.md:40-50"
  - "nuxt:README.md:181-193"
  - "nuxt:README.md:196-212"
  - "nuxt:dist/module.mjs:57-120"
  - "nuxt:dist/module.mjs:136"
  - "nuxt:dist/runtime/plugin.js:16-58"
  - "pkg:src/plugin.ts:63-68"
  - "pkg:src/components/MChart.vue:103-106"
  - "nuxt:dist/module.mjs:8-19"
  - "pkg:src/plugin.ts:267-279"
  - "nuxtrepo@792a350:CHANGELOG.md:51-118"
  - "issue:m3ui-vue/m3ui-vue#1"
  - "nuxt:dist/module.d.mts:75-81"
  - "pkg:src/locales/ar.ts:4-6"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

# Nuxt module pitfalls

## Summary

The module is small and mostly mechanical, so most problems come from what it quietly does not do. This page lists them, each with the page that explains the mechanism: `module-options`, `auto-imports`, `ssr-and-hydration`, `cookies-and-theme-script`, `i18n-auto`.

## Details

### Setup and versions

- The module is beta according to its author. Report hydration warnings and rendering differences upstream (source: nuxt:README.md:13-16).
- If `@m3ui-vue/m3ui-vue` is not installed, or its `dist/api.json` is unreadable, the module logs one error and registers nothing (source: nuxt:dist/module.mjs:57-64).
- Keep `vue` in the app's own dependencies; with pnpm a second copy of Vue can end up on the server (source: nuxt:README.md:40-41).
- Options need minimum library versions: `cookies` 1.0.3, device guess for the first visit 1.2.0, `storagePrefix` 1.2.2, `mapWorker` 1.6.0, `dir` and the `ar` locale 1.9.0, `ripple` 1.10.0, `motionScheme`, `reducedMotion` and the `pl` locale 1.11.0. Module 0.8.0 was tested with library 1.11.0 (source: nuxtrepo@792a350:CHANGELOG.md:42-49; nuxtrepo@792a350:CHANGELOG.md:54; nuxtrepo@792a350:CHANGELOG.md:64-66; nuxtrepo@792a350:CHANGELOG.md:97-100).
- The module's development stub types the `m3ui` options loosely (no palette autocompletion); the published build types them properly (source: nuxt:README.md:210-212).

### Components and imports

- The module checks only the main package of an optional entry (for `/chart` that is `chart.js`; for `/pdf-sign` it is `pdf-lib`, though `MPdfSigner` also needs `pdfjs-dist`), so `MChart` is registered even without `vue-chartjs`, which it also loads (source: pkg:src/components/MChart.vue:103-106; nuxt:dist/module.mjs:8-19).
- A tag of an entry point with an optional peer (map, PDF, charts, editors, QR, barcode, terminal, markdown, rich text) is simply unknown when the peer package is missing (source: nuxt:dist/module.mjs:72-77).
- The default composable prefix is `M3`; an options object without `prefix` removes it entirely (source: nuxt:dist/module.mjs:79-84).
- Functions, constants, types and `palettes` are not auto-imported (source: nuxt:README.md:114).

### Theme, CSS and first paint

- Plugin options and a custom `locale` are serialized to JSON; functions and refs are lost (inferred from source: nuxt:dist/module.mjs:136).
- The theme and palette CSS go into your own stylesheet after Tailwind; medium and high contrast for built-in palettes also need the `palettes-contrast` import (source: nuxt:README.md:43-50; pkg:src/plugin.ts:63-68).
- A `seed` default cannot be generated before the app loads, so the first visit shows the baseline palette (source: nuxt:README.md:192-193).
- `themeColor` is applied only in the browser; the server-rendered HTML does not contain it (source: pkg:src/plugin.ts:267-279).
- `system` theme and contrast are unknown to the server (source: nuxt:README.md:174-177).

### Rendering and caching

- Anything that reads the window while rendering will mismatch; use `useM3WindowSizeClass()` or `onMounted` (inferred from source: nuxt:README.md:181-183).
- `viewportHints` costs a first visit in Chromium one repeated request and adds `Vary` headers (source: nuxt:README.md:186-190; nuxt:dist/runtime/plugin.js:22-30).
- Pages that are prerendered or cached for all users do not see per-user cookies (inferred from source: nuxt:dist/runtime/plugin.js:16-37).
- With `maplibre-gl` 6 the module must register the worker or maps stay blank; with `mapWorker: false` call `setMapWorker()` yourself (source: nuxt:README.md:130).

### Other

- Right-to-left needs two settings: `locale: 'ar'` for the strings and `dir: 'rtl'` (or `app.head.htmlAttrs.dir`) for the direction; the locale does not set `dir`, and without it the server renders left to right (source: nuxt:dist/module.mjs:50-55; nuxt:dist/module.d.mts:75-81; pkg:src/locales/ar.ts:4-6).
- `ripple: false` in `nuxt.config.ts` is what puts `data-m3-ripple="off"` in the server HTML (source: nuxt:dist/module.mjs:51).
- A language without a preset needs a `Partial<M3Locale>` object (see `i18n-auto`).
- With a strict content security policy (`script-src`), the inline theme script (`themeScript: true`) needs `'unsafe-inline'`, a nonce/hash, or disabling (`themeScript: false`) (inferred from source: nuxt:dist/runtime/plugin.js:45-58).
- Avoid naming local components with `M` + capital letters when Nuxt auto-imports them without a path prefix, so they don't collide with M3UI components (inferred from source: nuxt:dist/module.mjs:75).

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

- Do not copy examples written for plain Vue into a Nuxt page without checking imports: the Nuxt names are `useM3*` and need no import, while functions still do (source: nuxt:README.md:90-114).
- When something is unknown after an upgrade, restart the dev server so the module re-reads the library's `api.json` (inferred from source: nuxt:dist/module.mjs:57-85).
