---
id: module-options
title: "Module options"
titlePl: "Opcje modułu"
summary: "Everything under `m3ui` in nuxt.config: the library's own plugin options (palette, seed, contrast, locale, themeColor, storagePrefix…) plus the module's switches for auto-imports, CSS, cookies, viewport hints, the theme script and the MapLibre worker."
keywords: [nuxt, module, m3ui, nuxt.config, options, palette, storageprefix, themecolor, defaults, moduł nuxt, opcje, konfiguracja, ustawienia, motyw, paleta]
options: [components, composables, css, cookies, viewportHints, themeScript, mapWorker, locale, storagePrefix]
sources:
  - "nuxt:dist/module.d.mts:15-66"
  - "nuxt:dist/module.mjs:18-121"
  - "nuxt:dist/runtime/plugin.js:10-51"
  - "nuxt:README.md:18-53"
  - "nuxt:README.md:96-111"
  - "pkg:src/plugin.ts:26-98"
  - "pkg:src/composables/themeInitScript.ts:15-54"
  - "nuxtrepo@df2bc63:CHANGELOG.md:8-75"
  - "packio:nuxt.config.ts:26"
verified:
  by: "A5"
  at: "2026-11-26"
  method: source-read
---

# Module options

## Summary

`@m3ui-vue/nuxt` is configured under the `m3ui` key of `nuxt.config.ts` (source: nuxt:dist/module.mjs:20-23). Its type, `ModuleOptions`, is the library's `M3UIOptions` without `locale`, plus the module's own switches (source: nuxt:dist/module.d.mts:15-66). The module needs `@m3ui-vue/m3ui-vue` installed next to it and declares Nuxt `>=3.0.0` (source: nuxt:dist/module.mjs:20-23; nuxt:dist/module.mjs:37-44).

## Details

### What setup does

In order (source: nuxt:dist/module.mjs:33-120):

1. Reads `dist/api.json` of the installed library. If it cannot be read the module logs an error and stops: nothing is registered (source: nuxt:dist/module.mjs:37-44).
2. With `components` on, registers every component of `api.json` under its own name, skipping entry points whose optional peer package is not installed (source: nuxt:dist/module.mjs:45-57).
3. With `composables` on, registers every `use*` value as `use<prefix><Name>`, by default `useM3Theme` (source: nuxt:dist/module.mjs:58-65).
4. With `css` on, adds `@m3ui-vue/m3ui-vue/styles` to the page CSS (source: nuxt:dist/module.mjs:66).
5. With `mapWorker` on and `maplibre-gl` 6 or newer installed, adds a client plugin that calls `setMapWorker()` (source: nuxt:dist/module.mjs:67-82).
6. Resolves `locale` (preset code, own strings, or `'auto'`), see the `i18n-auto` page (source: nuxt:dist/module.mjs:83-90).
7. Writes the options to a generated template and installs the runtime plugin (source: nuxt:dist/module.mjs:91-119).

At runtime the plugin builds `createM3UI({ ...options, locale, cookies, initialState, isHydrating })` and installs it on the Vue app. On the server it also inlines the theme script (source: nuxt:dist/runtime/plugin.js:35-49).

### Defaults and meaning

| Option | Default | Meaning |
|---|---|---|
| `components` | `true` | Auto-import the components; each is bundled only where used. |
| `composables` | `{ prefix: 'M3' }` | Auto-import `use*` values with this prefix; `false` to import them yourself. |
| `css` | `true` | Add the components' own stylesheet. |
| `cookies` | `true` | Keep theme, palette, contrast and window size in cookies so the server renders with them. |
| `viewportHints` | `false` | Ask Chromium for the exact window size with client hints; needs `cookies`. |
| `themeScript` | `true` | Inline `themeInitScript()` in `<head>`. |
| `mapWorker` | `true` | Emit and register MapLibre 6's worker for `MMap`. |
| `locale` | English | A preset code (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`), your own strings, or `'auto'`. |
| `storagePrefix` | none | Prefix for every cookie and storage key of the library; needs library 1.2.2. |

(source: nuxt:dist/module.mjs:24-32; nuxt:dist/module.d.mts:15-66; nuxt:README.md:96-111)

The remaining options are passed unchanged to `createM3UI()`: `palette`, `persistPalette`, `customPalettes`, `seed`, `seedOptions`, `contrast` and `themeColor` (source: nuxt:dist/module.mjs:36; pkg:src/plugin.ts:26-98). Their meaning:

- `palette`: a built-in palette id (the `PaletteId` type) or your own id; only the first-visit default unless `persistPalette` is `false`.
- `persistPalette: false`: makes `palette` and `contrast` hard defaults that win over anything stored, and stops `useColorPalette().set()` from persisting.
- `seed` and `seedOptions`: generate the whole scheme from one color instead of using a named palette; `palette` wins when both are set.
- `contrast`: `standard`, `medium`, `high` or `system`. Built-in palettes need `@m3ui-vue/m3ui-vue/palettes-contrast` imported in your CSS for medium and high.
- `customPalettes`: extra palettes for pickers; each still needs its own CSS block.
- `themeColor`: keeps `<meta name="theme-color">` in sync with a color role (`'surface'`, `'primary'`, …). The library then owns that meta tag.

(source: pkg:src/plugin.ts:26-98)

### Constraints on values

- The plugin options and a custom `locale` object are written into a generated file with `JSON.stringify`, so they must be plain JSON data: no functions, no refs (inferred from source: nuxt:dist/module.mjs:91-104).
- `cookies`, `viewportHints` and `themeScript` are booleans stored in the same generated file and read by the runtime plugin (source: nuxt:dist/module.mjs:100-102; nuxt:dist/runtime/plugin.js:5).
- `locale` is removed from the pass-through options and handled by the module (source: nuxt:dist/module.mjs:36).

### Version requirements

Options newer than the module's first release need a matching library: `cookies` 1.0.3, a first-visit device guess 1.2.0, `storagePrefix` 1.2.2, `mapWorker` 1.6.0 (source: nuxtrepo@df2bc63:CHANGELOG.md:8-75). The module 0.5.0 was tested with library 1.6.0 (source: nuxtrepo@df2bc63:CHANGELOG.md:8-14).

### Comparison with Packio

The sibling project `packio-m3` (read from its working tree on 2026-11-26, not part of this repository's git history) loads the module in `nuxt.config.ts` and sets:

```ts
m3ui: {
  palette: 'green',
  locale: m3uiPl,          // own strings from app/locale/m3uiPl.ts
  storagePrefix: 'packio',
  viewportHints: true,
  themeColor: 'surface'
}
```

Observations against the defaults above:

- `components`, `composables`, `css`, `cookies`, `themeScript` and `mapWorker` are left on their defaults. `mapWorker` has no effect without `maplibre-gl`.
- `storagePrefix: 'packio'` makes the cookies `packio-m3-theme`, `packio-m3-palette`, `packio-m3-contrast` and `packio-m3-viewport`.
- `viewportHints: true` makes a first visit in Chromium render the adaptive layouts at the exact window size, at the cost of one repeated request.
- There is no `contrast` option, and the stylesheet imports `theme` and `palettes` but not `palettes-contrast`, so medium and high contrast would not restyle the built-in palettes. This matters only if a contrast setting is ever offered to users.
- `themeColor: 'surface'` replaces a static `theme-color` meta tag (the sibling project's `app.head` no longer sets one).

The same project loads `modules: ['@m3ui-vue/nuxt', …]` and `css: ['~/assets/css/main.css']`. This repository's own `nuxt.config.ts` still loads `@nuxt/ui` and has no `m3ui` key (source: packio:nuxt.config.ts:26).

## Examples

### Minimal configuration

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  m3ui: {
    palette: 'red',
    locale: 'es'
  }
})
```

(source: nuxt:README.md:25-38)

### Stylesheet order

```css
/* assets/main.css */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
/* only if you offer medium or high contrast */
@import '@m3ui-vue/m3ui-vue/palettes-contrast';
```

(source: nuxt:README.md:43-50; pkg:src/plugin.ts:52-57)

### Server-rendered theme toggle, no ClientOnly

```vue
<!-- nuxt -->
<template>
  <MIconButton :icon="theme === 'dark' ? 'dark_mode' : 'light_mode'" label="Theme" @click="cycle" />
</template>

<script setup lang="ts">
const { theme, cycle } = useM3Theme()
</script>
```

(source: nuxt:README.md:139-147)

## Pitfalls

- If `@m3ui-vue/m3ui-vue` is missing or its `dist/api.json` cannot be read, the module logs an error and registers nothing, so every `M*` tag later fails as an unknown component (source: nuxt:dist/module.mjs:37-44).
- `composables: { }` (an object without `prefix`) gives an empty prefix, so the composables are registered as `useTheme`, `useToast` and so on; `composables: true` gives the `M3` prefix (source: nuxt:dist/module.mjs:59-64).
- Keep `vue` in the app's own dependencies. With pnpm an app that only gets Vue through `nuxt` can load a second copy on the server, which fails to render (source: nuxt:README.md:40-41).
- The theme and palette CSS belong in your own stylesheet after Tailwind; the module only adds the components' stylesheet (source: nuxt:README.md:43-50; nuxt:dist/module.mjs:66).
- `seed` cannot be generated before the app loads: a first visit shows the baseline palette until then (source: nuxt:README.md:165-166; pkg:src/composables/themeInitScript.ts:15-26).
- The module is marked beta by its author; report hydration warnings upstream (source: nuxt:README.md:13-16).
