---
name: createM3UI
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: caveats
since: "0.1.0"
related: [useTheme, useColorPalette, useLocale, themeInitScript, viewportFromHeaders, useWindowSizeClass, vRipple]
keywords: [createm3ui, plugin, vue plugin, app.use, setup, install, options, palette, seed, contrast, custompalettes, persistpalette, storageprefix, cookies, locale]
sources:
  - "pkg:src/directives/vRipple.ts"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "pkg:src/plugin.ts:37-187"
  - "pkg:src/plugin.ts:198-305"
  - "pkg:src/__tests__/plugin.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "nuxt:dist/runtime/plugin.js:39-58"
  - "lib@cdd6293:CHANGELOG.md:1404-1405"
  - "https://m3ui.dev/getting-started/setup.md"
  - "pkg:src/locales/index.ts"
verified: { by: "audit-1.10.1", at: "2026-12-02", method: "source-read" }
---

## Summary

The Vue plugin factory of M3UI: `app.use(createM3UI(options))` registers the 11 global directives and applies the app-wide defaults (palette or seed colour, contrast, locale, `theme-color` meta, cookies, storage prefix, SSR initial state, reading direction, press ripple, motion scheme and reduced motion) (source: pkg:src/plugin.ts:214-305). In Nuxt the `@m3ui-vue/nuxt` module calls it for you from the `m3ui` config key (source: nuxt:dist/runtime/plugin.js:44).

## Usage

- Call it once, in `main.ts` (Vue) or let the Nuxt module do it. It is optional for plain Vue use of components, but without it `v-ripple`, `v-tooltip` and the other directives are not registered, and none of the options below apply (source: pkg:src/plugin.ts:221-232).
- Every option is only a **first-visit default**: a stored choice (`localStorage` or cookie) wins over `palette`, `seed` and `contrast`, unless `persistPalette: false` makes them forced (source: pkg:src/plugin.ts:268-278; pkg:src/__tests__/plugin.test.ts:36-57).
- Import the stylesheets in the order `tailwindcss`, `theme`, `palettes`, optionally `palettes-contrast`, `styles` (source: https://m3ui.dev/getting-started/setup.md).

### Options that matter

| Option | Effect |
|---|---|
| `palette` | Built-in or custom palette id as the first-visit default. Wins over `seed` when both are given (source: pkg:src/plugin.ts:271-277; pkg:src/__tests__/dynamicColor.test.ts:131-137) |
| `seed` + `seedOptions` | Generate the whole scheme from one `#rrggbb` colour (see `generateScheme`) |
| `contrast` | `'standard' \| 'medium' \| 'high' \| 'system'`; medium and high of built-in palettes need the `palettes-contrast` stylesheet (source: pkg:src/plugin.ts:61-68) |
| `persistPalette: false` | `palette`/`seed`/`contrast` always win on boot and later `set()` calls no longer persist (source: pkg:src/plugin.ts:39-47) |
| `customPalettes` | Extra `{ id, label, seed }` entries appended to `palettes`; same `id` replaces a built-in one. CSS for a palette without own rules is generated from `seed` (source: pkg:src/plugin.ts:260-264; pkg:src/composables/useColorPalette.ts:222-230) |
| `themeColor` | Keeps `<meta name="theme-color">` equal to a colour role (`'surface'`, `'primary'`...). Off by default; the library then owns that meta (source: pkg:src/plugin.ts:81-89) |
| `locale` | `Partial<M3Locale>` or a ref of it; provided to the app and registered as the fallback for `useToast` hosts (source: pkg:src/plugin.ts:291-294) |
| `storagePrefix` | Prefix for every localStorage key and cookie (`admin` gives `admin-m3-theme`...) (source: pkg:src/plugin.ts:103-110) |
| `cookies` | Mirrors theme, palette, contrast and the window size (`m3-viewport`) into cookies so a server can render for the user (source: pkg:src/plugin.ts:97-102) |
| `dir` | `'ltr' \| 'rtl'`, since 1.9.0. Server-side rendering of a right-to-left app: the page's reading direction. The server has no page to read it from, so without it what is placed by the direction at render time (the edge `MNavigationDrawer` sits on) renders left to right there and jumps once hydrated. Not needed in an app rendered only in the browser, where components read `dir` from the page (source: pkg:src/plugin.ts:120-127; pkg:src/plugin.ts:257; lib@cdd6293:CHANGELOG.md:775) |
| `ripple` | `false` turns the press ripple off everywhere (buttons, chips, cards, list and menu items, selection controls, `v-ripple`), leaving the state layer as the only press feedback; same as `data-m3-ripple="off"` on `<html>`. Since 1.10.0 (source: pkg:src/plugin.ts:128-133; pkg:src/plugin.ts:235; pkg:src/directives/vRipple.ts:53-54; lib@cdd6293:CHANGELOG.md:742) |
| `motionScheme` | `'standard'` (default) or `'expressive'`, since 1.11.0: the app's motion scheme, read by the components that follow it (sheets, drawers, menus...) when an animation starts; same as `data-m3-motion-scheme` on `<html>`. Components that are Expressive by design keep their springs; read it in your code with `getMotionScheme()` (source: pkg:src/plugin.ts:134-139; pkg:src/plugin.ts:236-253) |
| `reducedMotion` | `'system'` (default, follows the device) or `'always'`, since 1.11.0: cuts the library's animations down whatever the device says; same as `data-m3-motion="reduce"` on `<html>`; check it with `shouldReduceMotion()` (source: pkg:src/plugin.ts:150-155; pkg:src/plugin.ts:236-253) |
| `initialState` + `isHydrating` | SSR: what the server knows (`theme`, `palette`, `contrast`, `viewport`) and whether the client is still hydrating (source: pkg:src/plugin.ts:90-119) |

## Lifecycle and SSR

- On the server (`typeof window === 'undefined'`) only the directives, the hydrating flag, `initialState` and the locale are set up; palette, seed, contrast, theme-color and cookies are applied in the browser (source: pkg:src/plugin.ts:265-294).
- `storagePrefix` is applied first, before any stored choice is read, and makes already-loaded modules re-read their state under the new keys (source: pkg:src/plugin.ts:254-255; pkg:src/composables/_storageKeys.ts:25-29).
- `initialState` is passed through `resolveInitialState`: invalid theme or contrast values (cookies are user input) and non-positive or absurd viewport sizes are dropped (palette ids are not validated, since custom ids are arbitrary strings), and missing values fall back to the plugin defaults, with `persistPalette: false` taking the plugin default over the cookie (source: pkg:src/plugin.ts:193-212; pkg:src/__tests__/ssr.test.ts:216-223).
- With `cookies: true` the plugin first copies the stored theme, palette and contrast into cookies, and starts tracking the window size (written on load and, debounced 300 ms, on resize) (source: pkg:src/plugin.ts:282-288; pkg:src/composables/_ssrState.ts:69-79).

## Behavior

- `dir` is only provided to the app (`M3_DIR_KEY`); the plugin does not write `dir` on `<html>`. Set the attribute yourself (or use the Nuxt module's `dir` option, which sets `dir` on `<html>` and passes it here). A `dir` set on an inner element is still followed by layout (source: pkg:src/plugin.ts:120-127; pkg:src/plugin.ts:257; nuxt:dist/module.d.mts:74-81; nuxt:dist/module.mjs:54-55).
- `ripple: false` sets `data-m3-ripple="off"` on `<html>` in the browser; the `v-ripple` directive checks that attribute on every press. Its options type is `RippleOptions` (`disabled`, `color`, and since 1.10.0 `layer` and `centered`), the value type `RippleValue` also accepts `true`, `false` or a CSS color string (source: pkg:src/plugin.ts:235; pkg:src/directives/vRipple.ts:3-19; pkg:src/directives/vRipple.ts:53-66; lib@cdd6293:CHANGELOG.md:741).

- `palette: 'purple'` as a default is a no-op for the attribute: purple is the `:root` baseline and gets no `data-palette` (source: pkg:src/plugin.ts:275; pkg:src/__tests__/plugin.test.ts:30-34).
- A palette the user already picked is never overwritten on boot (source: pkg:src/__tests__/plugin.test.ts:36-43).
- `seed` generates the scheme asynchronously and caches the CSS so the next load does not flash the baseline; a named `palette` wins over `seed` on the first visit, while at runtime the last choice wins (source: lib@cdd6293:CHANGELOG.md:1404; pkg:src/composables/useColorPalette.ts:233-240).
- `customPalettes` mutate the shared module-level `palettes` array, so they are global to the JS realm, not per app instance (inferred from source: pkg:src/plugin.ts:260-264).
- `contrast` default is skipped when a contrast is already stored (unless persistence is off) (source: pkg:src/composables/useColorPalette.ts:391-394).

## Examples

### Minimal

```ts
// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

createApp(App).use(createM3UI()).mount('#app')
```

### Typical: palette, contrast, theme-color and a locale

`lang` drives `Intl` formatting in locale-aware components (source: pkg:src/composables/useLocale.ts:4-5). Presets ship in `@m3ui-vue/m3ui-vue/locales`; a partial object of your own works too, and unspecified keys stay English (source: pkg:src/locales/index.ts:1-10; pkg:src/composables/useLocale.ts:3658-3667).

```ts
// main.ts
import { createApp, h } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'

const plugin = createM3UI({
  palette: 'teal',
  contrast: 'system',
  themeColor: 'surface',
  locale: { lang: 'de', search: 'Suchen', close: 'Schließen', cancel: 'Abbrechen', confirm: 'Bestätigen', loading: 'Wird geladen…' },
})
createApp({ render: () => h('div', 'My App') }).use(plugin).mount('#app')
```

### Advanced: two apps on one origin, forced palette, own brand palette

`storagePrefix` keeps two separate apps on one origin (e.g. `/admin` and `/shop` built as different apps) from sharing theme and palette; a single Nuxt app needs only one prefix. `customPalettes` adds a brand entry that gets its scheme generated from `seed` because no `[data-palette='brand']` CSS exists (source: pkg:src/composables/useColorPalette.ts:222-230).

```ts
// main.ts
import { createApp, h } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'

createApp({ render: () => h('div', 'Admin') })
  .use(createM3UI({
    storagePrefix: 'admin',
    palette: 'brand',
    persistPalette: false, // brand palette always wins, picker changes are session-only
    customPalettes: [{ id: 'brand', label: 'Brand', seed: '#0B6E4F' }],
    cookies: true,
  }))
  .mount('#app')
```

### Right-to-left app with the Arabic preset and no ripple

`dir` matters for server rendering; in a browser-only app the components read `dir` from the page. `arLocale` (since 1.9.0) is the bundled Arabic strings (source: pkg:src/locales/index.ts:1-10; lib@cdd6293:CHANGELOG.md:772).

```ts
// main.ts
import { createApp, h } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { arLocale } from '@m3ui-vue/m3ui-vue/locales'

document.documentElement.dir = 'rtl'
createApp({ render: () => h('div', 'مرحبا') })
  .use(createM3UI({ dir: 'rtl', locale: arLocale, ripple: false }))
  .mount('#app')
```

### Nuxt (module config instead of calling it)

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { palette: 'teal', contrast: 'system', storagePrefix: 'admin', locale: 'de' } }) -->
<!-- for a right-to-left Nuxt app: m3ui: { dir: 'rtl', locale: 'ar' }; ripple: false turns the press ripple off -->
<script setup lang="ts">
const { palette } = useM3ColorPalette()
</script>

<template>
  <p>Palette: {{ palette }}</p>
</template>
```

The module passes `cookies`, `initialState` and `isHydrating` itself (source: nuxt:dist/runtime/plugin.js:32-44).

## Pitfalls

- `ripple: false` is applied in the browser only. On a server-rendered page put `data-m3-ripple="off"` on `<html>` yourself (the Nuxt module does it for its `ripple: false` option), otherwise the attribute appears only after hydration (source: pkg:src/plugin.ts:235; nuxt:dist/module.mjs:51).
- `motionScheme` and `reducedMotion` are applied the same way: in the browser, at install, and never removed. A server-rendered plain-Vue page should put `data-m3-motion-scheme` / `data-m3-motion` on `<html>` itself (the Nuxt module does), and an in-app switch changes the attribute directly (source: pkg:src/plugin.ts:236-253).
- `dir` does not set the page direction: it only tells the components, on the server, which way to place direction-dependent parts. Set `dir="rtl"` on `<html>` as well (source: pkg:src/plugin.ts:120-127; pkg:src/plugin.ts:257).

- Expecting `palette`/`seed` to reset a returning user's choice: they are first-visit defaults. Use `persistPalette: false` for a hard default (source: pkg:src/plugin.ts:268-278).
- Passing both `palette` and `seed`: `palette` wins on the first visit (source: pkg:src/__tests__/dynamicColor.test.ts:131-137).
- `themeColor` takes ownership of the meta tag: an existing light/dark `media` pair becomes one tag. Chrome and Samsung Internet on Android ignore it in a normal tab while the system is dark; installed PWAs honour it (source: pkg:src/plugin.ts:81-89; pkg:src/__tests__/dynamicColor.test.ts:195-201).
- Different `storagePrefix` values must also be given to `themeInitScript()` and `viewportFromHeaders()`, or they read the wrong keys (source: pkg:src/plugin.ts:106-110).
- Medium and high contrast of the built-in palettes need the `palettes-contrast` stylesheet; without it the `data-contrast` attribute changes nothing for them (source: pkg:src/plugin.ts:65-67).
- Components rendered outside the app (toasts and notifications mount their own app) only get the locale through the plugin's app-wide fallback, so install the plugin even when you do not use directives (source: pkg:src/composables/useLocale.ts:3579-3656).

## Demo

- Setup: https://m3ui.dev/getting-started/setup.md
- Docs page source: docs@e5c48b9:src/pages/SetupPage.vue
