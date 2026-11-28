---
name: themeInitScript
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.2"
related: [createM3UI, useTheme, useColorPalette, viewportFromHeaders]
keywords: [theme init script, flash of wrong theme, fouc, dark mode before paint, ssr theme, inline script, head script, no flash, anti flicker, skrypt motywu, migotanie motywu, tryb ciemny przed renderem, motyw przy ładowaniu, renderowanie po stronie serwera, ciasteczka motywu]
sources:
  - "pkg:src/composables/themeInitScript.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/__tests__/themeInitScript.test.ts"
  - "nuxt:dist/runtime/plugin.js"
  - "nuxt:README.md"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/NuxtPage.vue"
  - "https://m3ui.dev/getting-started/nuxt.md"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

Returns a string of plain ES5 JavaScript to inline in `<head>` of a server-rendered page, so the dark class, the palette and the contrast level are already on `<html>` before the first paint instead of when the app's JS loads (source: pkg:src/composables/themeInitScript.ts:15-27; pkg:src/composables/themeInitScript.ts:36-53).

## Usage

- Use it on a custom SSR setup (Vite SSR, Express, Hono...). In Nuxt you do not call it: `@m3ui-vue/nuxt` inlines it for you through `useHead` with `tagPriority: 'critical'` whenever the `themeScript` option is on, which is the default (source: nuxt:dist/runtime/plugin.js:41-49; nuxt:README.md:109).
- Pass it the same options as `createM3UI`: `palette`, `contrast`, `persistPalette` and `storagePrefix`. It then reproduces what `useTheme` and `useColorPalette` would decide once they load (source: pkg:src/composables/themeInitScript.ts:4-13; pkg:src/composables/themeInitScript.ts:15-22).
- It only sets `<html>` state; it does not write storage or cookies and does not touch `createM3UI` (inferred from source: pkg:src/composables/themeInitScript.ts:37-53).

## Returns

A string `(function(o){...})({...})` (an immediately invoked function with the options as a JSON literal). It has no dependencies and no module syntax, so it can be placed in a `<script>` tag as is (source: pkg:src/composables/themeInitScript.ts:36-53).

## Lifecycle and SSR

- Runs in the browser before anything else, once, while the HTML is parsed. Calling `themeInitScript()` itself is pure string building and safe on the server (source: pkg:src/composables/themeInitScript.ts:27-35).
- What it applies, in order (source: pkg:src/composables/themeInitScript.ts:42-52):
  1. Theme: the stored value or `'system'`; the `dark` class is on `<html>` for `dark`, or for `system` when `prefers-color-scheme: dark` matches.
  2. Palette: the stored palette, else `options.palette`; with `persistPalette: false` the option wins over the stored value. `purple` gets no `data-palette` because it is the `:root` baseline.
  3. Cached CSS of a generated (seed) palette is injected into a `<style id="m3-dynamic-palette">` only when the cached id equals the palette being applied.
  4. Contrast: stored value (an unknown stored value counts as `standard`), else `options.contrast`, else `standard`; `system` resolves to `high` when `prefers-contrast: more` matches. `data-contrast` is omitted for `standard`.
- Storage keys are `m3-theme`, `m3-palette`, `m3-contrast` and `m3-palette-css`, each with `storagePrefix` in front when it is set (source: pkg:src/composables/themeInitScript.ts:29-31; pkg:src/__tests__/themeInitScript.test.ts:53-61).

## Behavior

- Reading falls back to a cookie of the same name when `localStorage` has no value, so a choice stored only in a cookie counts (a server can set `m3-theme` to apply a theme saved in a user account). `localStorage` wins when it has a value, and the generated-palette CSS is never read from a cookie (source: pkg:src/composables/themeInitScript.ts:39-40; pkg:src/__tests__/themeInitScript.test.ts:105-121; nuxt:README.md:151-155).
- A blocked or throwing `localStorage` does not break the script; the defaults are used (source: pkg:src/composables/themeInitScript.ts:40; pkg:src/__tests__/themeInitScript.test.ts:123-127).
- The options are inlined as JSON with every `<` escaped as `\u003c`, so a value cannot close the script tag (source: pkg:src/composables/themeInitScript.ts:35; pkg:src/__tests__/themeInitScript.test.ts:129-131).
- A first-visit `palette` default is used only when nothing is stored; a stored palette wins (source: pkg:src/__tests__/themeInitScript.test.ts:45-51).

## Examples

### Minimal: Nuxt, no code at all

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { themeScript: true } }) -->
<script setup lang="ts">
const { theme, cycle } = useM3Theme()
</script>

<template>
  <MButton @click="cycle()">Motyw: {{ theme }}</MButton>
</template>
```

`themeScript: true` is the default; the module calls `themeInitScript` with its own `palette`, `contrast`, `persistPalette` and `storagePrefix` options (source: nuxt:dist/runtime/plugin.js:41-49).

### Typical: your own Vite SSR template

```ts
import { themeInitScript } from '@m3ui-vue/m3ui-vue'

const options = { palette: 'teal', contrast: 'system', storagePrefix: 'wms' } as const

export function renderHtml(appHtml: string): string {
  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8">
    <script>${themeInitScript(options)}</script>
  </head>
  <body><div id="app">${appHtml}</div></body>
</html>`
}
```

On the client use the very same `options` in `createM3UI(options)` so the script and the plugin agree (source: pkg:src/composables/themeInitScript.ts:19-22).

### Advanced: forced company palette and a Content-Security-Policy hash

```ts
import { createHash } from 'node:crypto'
import { themeInitScript } from '@m3ui-vue/m3ui-vue'

// The script text depends only on the options, so its hash is stable per deployment
const script = themeInitScript({ palette: 'brand', persistPalette: false, contrast: 'standard', storagePrefix: 'admin' })
const hash = createHash('sha256').update(script).digest('base64')

export const cspScriptSrc = `script-src 'self' 'sha256-${hash}'`
export const headScript = `<script>${script}</script>`
```

`persistPalette: false` makes the given palette win over whatever is stored. The `'brand'` id must exist as a `customPalettes` entry in `createM3UI`; the script only sets `data-palette` and cannot generate CSS (source: pkg:src/composables/themeInitScript.ts:45-47).

### Scenario: one config for the worker app and the manager panel

Both interfaces run from one codebase, so the Nuxt module config is where the options live; the inlined script follows it automatically (source: nuxt:dist/runtime/plugin.js:41-49).

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { cookies: true, contrast: 'system' } }) -->
<script setup lang="ts">
const { theme } = useM3Theme()
</script>

<template>
  <p>Aktualny motyw: {{ theme }}</p>
</template>
```

## Pitfalls

- Passing different options than `createM3UI`: the script paints one palette and the plugin switches to another once the app loads, which is a visible flash (source: pkg:src/composables/themeInitScript.ts:19-22).
- A `seed` default cannot be generated this early: on the first visit the page shows the baseline palette until the app loads; later visits use the cached CSS (source: pkg:src/composables/themeInitScript.ts:20-21; nuxt:README.md:165-166).
- Calling it in Nuxt in addition to the module's own `themeScript` duplicates the script (inferred from source: nuxt:dist/runtime/plugin.js:41-49).
- Forgetting `storagePrefix` when the plugin has one: the script reads `m3-theme` instead of `admin-m3-theme` and applies another app's choice (source: pkg:src/__tests__/themeInitScript.test.ts:53-61).
- With the `system` theme or contrast the server cannot know the result; only the browser decides, which is exactly what this script does before paint (nuxt:README.md:149-153).

## Demo

- Docs: https://m3ui.dev/getting-started/nuxt.md
- Source: docs@51b7fdc:src/pages/NuxtPage.vue
