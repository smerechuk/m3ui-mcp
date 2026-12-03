---
id: module-options
title: "Module options"
titlePl: "Opcje modułu"
summary: "Everything under `m3ui` in nuxt.config: the library's own plugin options (palette, seed, contrast, locale, themeColor, storagePrefix…) plus the module's switches for auto-imports, CSS, cookies, viewport hints, the theme script and the MapLibre worker."
keywords: [nuxt, module, m3ui, nuxt.config, options, palette, storageprefix, themecolor, defaults, moduł nuxt, opcje, konfiguracja, ustawienia, motyw, paleta]
options: [components, composables, css, cookies, viewportHints, themeScript, mapWorker, locale, storagePrefix, dir, ripple]
sources:
  - "nuxt:dist/module.d.mts:16-78"
  - "nuxt:dist/module.mjs:19-125"
  - "nuxt:dist/runtime/plugin.js:10-51"
  - "nuxt:README.md:18-53"
  - "nuxt:README.md:97-112"
  - "pkg:src/plugin.ts:27-113"
  - "pkg:src/composables/themeInitScript.ts:15-54"
  - "nuxtrepo@24c58d9:CHANGELOG.md:8-75"
  - "pkg:src/locales/ar.ts:4-6"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

# Module options

## Summary

`@m3ui-vue/nuxt` is configured under the `m3ui` key of `nuxt.config.ts` (source: nuxt:dist/module.mjs:19-24). Its type, `ModuleOptions`, is the library's `M3UIOptions` without `locale`, plus the module's own switches (source: nuxt:dist/module.d.mts:16-78). The module needs `@m3ui-vue/m3ui-vue` installed next to it and declares Nuxt `>=3.0.0` (source: nuxt:dist/module.mjs:19-24; nuxt:dist/module.mjs:42-49).

## Details

### What setup does

In order (source: nuxt:dist/module.mjs:34-125):

0. Sets two attributes on `<html>` through `app.head.htmlAttrs`: `data-m3-ripple="off"` when `ripple` is `false`, and `dir` when the `dir` option is set. Without the `dir` option, an existing `htmlAttrs.dir` of `rtl` or `ltr` is handed to the plugin instead (source: nuxt:dist/module.mjs:38-41).
1. Reads `dist/api.json` of the installed library. If it cannot be read the module logs an error and stops: nothing is registered (source: nuxt:dist/module.mjs:42-49).
2. With `components` on, registers every component of `api.json` under its own name, skipping entry points whose optional peer package is not installed (source: nuxt:dist/module.mjs:57-62).
3. With `composables` on, registers every `use*` value as `use<prefix><Name>`, by default `useM3Theme` (source: nuxt:dist/module.mjs:63-70).
4. With `css` on, adds `@m3ui-vue/m3ui-vue/styles` to the page CSS (source: nuxt:dist/module.mjs:71).
5. With `mapWorker` on and `maplibre-gl` 6 or newer installed, adds a client plugin that calls `setMapWorker()` (source: nuxt:dist/module.mjs:72-87).
6. Resolves `locale` (preset code, own strings, or `'auto'`), see the `i18n-auto` page (source: nuxt:dist/module.mjs:88-95).
7. Writes the options to a generated template and installs the runtime plugin (source: nuxt:dist/module.mjs:96-123).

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
| `locale` | English | A preset code (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`, `ar`), your own strings, or `'auto'`. |
| `storagePrefix` | none | Prefix for every cookie and storage key of the library; needs library 1.2.2. |
| `dir` | none | `'rtl'` or `'ltr'`: written as `dir` on `<html>` and given to the components on the server, so what they place by direction (the edge `MNavigationDrawer` sits on) is right in the server HTML; needs library 1.9.0. |
| `ripple` | `true` | `false` removes the press ripple everywhere (the state layer stays) by setting `data-m3-ripple="off"` on `<html>` in the server render; needs library 1.10.0. |

(source: nuxt:dist/module.mjs:25-33; nuxt:dist/module.mjs:38-41; nuxt:dist/module.d.mts:16-78; nuxt:README.md:97-114)

The remaining options are passed unchanged to `createM3UI()`: `palette`, `persistPalette`, `customPalettes`, `seed`, `seedOptions`, `contrast`, `themeColor`, `storagePrefix`, `dir` and `ripple`; the module only takes `components`, `composables`, `css`, `cookies`, `viewportHints`, `themeScript`, `mapWorker` and `locale` out of that object (source: nuxt:dist/module.mjs:37; pkg:src/plugin.ts:27-113). Their meaning:

- `palette`: a built-in palette id (the `PaletteId` type) or your own id; only the first-visit default unless `persistPalette` is `false`.
- `persistPalette: false`: makes `palette` and `contrast` hard defaults that win over anything stored, and stops `useColorPalette().set()` from persisting.
- `seed` and `seedOptions`: generate the whole scheme from one color instead of using a named palette; `palette` wins when both are set.
- `contrast`: `standard`, `medium`, `high` or `system`. Built-in palettes need `@m3ui-vue/m3ui-vue/palettes-contrast` imported in your CSS for medium and high.
- `customPalettes`: extra palettes for pickers; each still needs its own CSS block.
- `themeColor`: keeps `<meta name="theme-color">` in sync with a color role (`'surface'`, `'primary'`, …). The library then owns that meta tag.

(source: pkg:src/plugin.ts:27-113)

### Constraints on values

- The plugin options and a custom `locale` object are written into a generated file with `JSON.stringify`, so they must be plain JSON data: no functions, no refs (inferred from source: nuxt:dist/module.mjs:96-109).
- `cookies`, `viewportHints` and `themeScript` are booleans stored in the same generated file and read by the runtime plugin (source: nuxt:dist/module.mjs:105-107; nuxt:dist/runtime/plugin.js:5).
- `locale` is removed from the pass-through options and handled by the module (source: nuxt:dist/module.mjs:37).

### Version requirements

Options newer than the module's first release need a matching library: `cookies` 1.0.3, a first-visit device guess 1.2.0, `storagePrefix` 1.2.2, `mapWorker` 1.6.0, `dir` and the `ar` locale 1.9.0, `ripple` 1.10.0 (source: nuxtrepo@24c58d9:CHANGELOG.md:8-12; nuxtrepo@24c58d9:CHANGELOG.md:19-26; nuxtrepo@24c58d9:CHANGELOG.md:51-57). The installed module 0.7.0 was tested with library 1.10.1 (source: nuxtrepo@24c58d9:CHANGELOG.md:14-15).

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

(source: nuxt:README.md:43-50; pkg:src/plugin.ts:53-58)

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

(source: nuxt:README.md:142-150)

## Pitfalls

- If `@m3ui-vue/m3ui-vue` is missing or its `dist/api.json` cannot be read, the module logs an error and registers nothing, so every `M*` tag later fails as an unknown component (source: nuxt:dist/module.mjs:42-49).
- `composables: { }` (an object without `prefix`) gives an empty prefix, so the composables are registered as `useTheme`, `useToast` and so on; `composables: true` gives the `M3` prefix (source: nuxt:dist/module.mjs:64-69).
- Keep `vue` in the app's own dependencies. With pnpm an app that only gets Vue through `nuxt` can load a second copy on the server, which fails to render (source: nuxt:README.md:40-41).
- The theme and palette CSS belong in your own stylesheet after Tailwind; the module only adds the components' stylesheet (source: nuxt:README.md:43-50; nuxt:dist/module.mjs:71).
- `seed` cannot be generated before the app loads: a first visit shows the baseline palette until then (source: nuxt:README.md:168-169; pkg:src/composables/themeInitScript.ts:15-26).
- `locale: 'ar'` (or `'auto'` with an Arabic `@nuxtjs/i18n` locale) only swaps the strings. It does not set the reading direction: add `dir: 'rtl'` yourself, or the server renders left to right and the drawer jumps after hydration (source: pkg:src/locales/ar.ts:4-6; nuxt:dist/module.d.mts:67-72). With `'auto'` the direction does not follow a language switch either; set `dir` on `<html>` from your i18n code.
- `ripple: false` set in `nuxt.config.ts` is the only way the server HTML carries `data-m3-ripple="off"`; `createM3UI({ ripple: false })` outside the module sets it in the browser only, so the ripple shows until hydration (source: nuxt:dist/module.mjs:39; pkg:src/plugin.ts:153).
- `customPalettes` registers ids for pickers only. Each id still needs `[data-palette='<id>']` and `[data-palette='<id>'].dark` CSS blocks in your stylesheet; an entry whose `id` equals a built-in one replaces that entry in the shared `palettes` array (source: pkg:src/plugin.ts:38-44; pkg:src/plugin.ts:160-164).
- The module is marked beta by its author; report hydration warnings upstream (source: nuxt:README.md:13-16).
