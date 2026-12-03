---
id: fonts-and-icons
title: "Fonts and icons in Nuxt: Roboto and Material Symbols"
titlePl: "Fonty i ikony w Nuxt: Roboto i Material Symbols"
summary: "The library ships the CSS rule for icons but no font files: a Nuxt app loads Material Symbols Outlined (and optionally Roboto) itself, either from Google Fonts in app.head.link or self-hosted through the css array, and can swap the text font with the --font-sans token."
keywords: [nuxt, nuxt module, moduł nuxt, m3ui nuxt, fonts, icons, material symbols, roboto, fontsource, google fonts, self-hosted, offline, pwa, app.head, font-sans, fonty, ikony, czcionka, krój, bez sieci]
options: [css]
sources:
  - "pkg:README.md:33-89"
  - "pkg:src/styles/theme.css:17-18"
  - "pkg:src/styles/theme.css:360-374"
  - "nuxt:README.md:52-53"
verified:
  by: "nuxt-coverage"
  at: "2026-12-03"
  method: source-read
---

# Fonts and icons in Nuxt: Roboto and Material Symbols

## Summary

`MIcon` and every `icon` prop only apply the `material-symbols-outlined` class; the font itself is not bundled (source: pkg:README.md:33-35; pkg:src/styles/theme.css:360-374). The module adds the components' stylesheet but no fonts, and its README sends you to the library's font section (source: nuxt:README.md:52-53). Without the icon font, icon names show up as plain words ("home", "delete").

## Details

### Two ways to load Material Symbols

- **Google Fonts link** (simplest): one stylesheet link for Roboto, Roboto Mono and Material Symbols Outlined with its variable axes (source: pkg:README.md:37-44). In Nuxt it goes in `app.head.link` of `nuxt.config.ts`.
- **Self-hosted** (offline, PWA, strict CSP, no third-party requests): install `material-symbols` (an optional peer of the library) and import `material-symbols/outlined.css` (source: pkg:README.md:46-56). In Nuxt add it to the `css` array or `@import` it from your main stylesheet. An installable app that must open without network should self-host: a CDN font is not in the app's cache on a first offline start.

### Text font

- Roboto is optional: `--font-sans` falls back to `system-ui` (source: pkg:src/styles/theme.css:17-18; pkg:README.md:71). Self-host it with `@fontsource/roboto` and `@fontsource/roboto-mono` (source: pkg:README.md:56-69).
- Another typeface: override `--font-sans` / `--font-mono` in `@theme` after the theme import and load the font yourself (source: pkg:README.md:73-82). A Nuxt fonts module can provide the files; the library only reads the two tokens.

### Order in the stylesheet

Keep the order the setup asks for (Tailwind, theme, palettes, then your overrides); font `@import`s go at the top of the file because CSS ignores an `@import` that follows other rules. See `get_setup({"target":"nuxt"})`.

## Examples

### Google Fonts in nuxt.config

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap',
        },
      ],
    },
  },
})
```

### Self-hosted (offline-ready)

```bash
npm i material-symbols @fontsource/roboto @fontsource/roboto-mono
```

```css
/* assets/css/main.css */
@import 'material-symbols/outlined.css';
@import '@fontsource/roboto/400.css';
@import '@fontsource/roboto/500.css';
@import '@fontsource/roboto/700.css';
@import '@fontsource/roboto-mono/400.css';
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
```

### Icons in a template

```vue
<!-- nuxt -->
<template>
  <MIcon name="inventory_2" />
  <MButton icon="barcode_scanner">Skanuj</MButton>
</template>
```

## Pitfalls

- Words instead of icons: the Material Symbols font is not loaded (no link, no `material-symbols` import), or a CSP blocks `fonts.gstatic.com`.
- Icon names are Material Symbols names (`inventory_2`), not Lucide or Heroicons names; find them with `search_icons`.
- `@import` of fonts placed after other rules is ignored by the browser.
- A PWA that should work offline needs the self-hosted variant (or the CDN files in its service-worker cache).
