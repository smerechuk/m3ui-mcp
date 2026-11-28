---
name: createM3UI
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: caveats
since: "0.1.0"
related: [useTheme, useColorPalette, useLocale, themeInitScript, viewportFromHeaders, useWindowSizeClass, vRipple]
keywords: [createm3ui, plugin, vue plugin, app.use, setup, install, options, palette, seed, contrast, custompalettes, persistpalette, storageprefix, cookies, locale, konfiguracja, instalacja, motyw domyślny, paleta domyślna, ciasteczka]
sources:
  - "pkg:src/plugin.ts:26-98"
  - "pkg:src/plugin.ts:109-179"
  - "pkg:src/__tests__/plugin.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "pkg:src/composables/useColorPalette.ts"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/composables/_storageKeys.ts"
  - "pkg:src/composables/_ssrState.ts"
  - "nuxt:dist/runtime/plugin.js:35-49"
  - "lib@9a05736:CHANGELOG.md:549-550"
  - "https://m3ui.dev/getting-started/setup.md"
  - "pkg:src/locales/index.ts"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-26", method: "test-read" }
---

## Summary

The Vue plugin factory of M3UI: `app.use(createM3UI(options))` registers the 11 global directives and applies the app-wide defaults (palette or seed colour, contrast, locale, `theme-color` meta, cookies, storage prefix, SSR initial state) (source: pkg:src/plugin.ts:124-179). In Nuxt the `@m3ui-vue/nuxt` module calls it for you from the `m3ui` config key (source: nuxt:dist/runtime/plugin.js:40).

## Usage

- Call it once, in `main.ts` (Vue) or let the Nuxt module do it. It is optional for plain Vue use of components, but without it `v-ripple`, `v-tooltip` and the other directives are not registered, and none of the options below apply (source: pkg:src/plugin.ts:127-137).
- Every option is only a **first-visit default**: a stored choice (`localStorage` or cookie) wins over `palette`, `seed` and `contrast`, unless `persistPalette: false` makes them forced (source: pkg:src/plugin.ts:151-161; pkg:src/__tests__/plugin.test.ts:36-57).
- Import the stylesheets in the order `tailwindcss`, `theme`, `palettes`, optionally `palettes-contrast`, `styles` (source: https://m3ui.dev/getting-started/setup.md).

### Options that matter

| Option | Effect |
|---|---|
| `palette` | Built-in or custom palette id as the first-visit default. Wins over `seed` when both are given (source: pkg:src/plugin.ts:154-160; pkg:src/__tests__/dynamicColor.test.ts:130-136) |
| `seed` + `seedOptions` | Generate the whole scheme from one `#rrggbb` colour (see `generateScheme`) |
| `contrast` | `'standard' \| 'medium' \| 'high' \| 'system'`; medium and high of built-in palettes need the `palettes-contrast` stylesheet (source: pkg:src/plugin.ts:50-57) |
| `persistPalette: false` | `palette`/`seed`/`contrast` always win on boot and later `set()` calls no longer persist (source: pkg:src/plugin.ts:28-36) |
| `customPalettes` | Extra `{ id, label, seed }` entries appended to `palettes`; same `id` replaces a built-in one. CSS for a palette without own rules is generated from `seed` (source: pkg:src/plugin.ts:143-147; pkg:src/composables/useColorPalette.ts:218-226) |
| `themeColor` | Keeps `<meta name="theme-color">` equal to a colour role (`'surface'`, `'primary'`...). Off by default; the library then owns that meta (source: pkg:src/plugin.ts:59-67) |
| `locale` | `Partial<M3Locale>` or a ref of it; provided to the app and registered as the fallback for `useToast` hosts (source: pkg:src/plugin.ts:173-176) |
| `storagePrefix` | Prefix for every localStorage key and cookie (`admin` gives `admin-m3-theme`...) (source: pkg:src/plugin.ts:81-88) |
| `cookies` | Mirrors theme, palette, contrast and the window size (`m3-viewport`) into cookies so a server can render for the user (source: pkg:src/plugin.ts:75-80) |
| `initialState` + `isHydrating` | SSR: what the server knows (`theme`, `palette`, `contrast`, `viewport`) and whether the client is still hydrating (source: pkg:src/plugin.ts:68-97) |

## Lifecycle and SSR

- On the server (`typeof window === 'undefined'`) only the directives, the hydrating flag, `initialState` and the locale are set up; palette, seed, contrast, theme-color and cookies are applied in the browser (source: pkg:src/plugin.ts:148-176).
- `storagePrefix` is applied first, before any stored choice is read, and makes already-loaded modules re-read their state under the new keys (source: pkg:src/plugin.ts:138-139; pkg:src/composables/_storageKeys.ts:25-29).
- `initialState` is passed through `resolveInitialState`: invalid theme or contrast values (cookies are user input) and non-positive or absurd viewport sizes are dropped (palette ids are not validated, since custom ids are arbitrary strings), and missing values fall back to the plugin defaults, with `persistPalette: false` taking the plugin default over the cookie (source: pkg:src/plugin.ts:104-122; pkg:src/__tests__/ssr.test.ts:145-152).
- With `cookies: true` the plugin first copies the stored theme, palette and contrast into cookies, and starts tracking the window size (written on load and, debounced 300 ms, on resize) (source: pkg:src/plugin.ts:165-171; pkg:src/composables/_ssrState.ts:55-65).

## Behavior

- `palette: 'purple'` as a default is a no-op for the attribute: purple is the `:root` baseline and gets no `data-palette` (source: pkg:src/plugin.ts:158; pkg:src/__tests__/plugin.test.ts:30-34).
- A palette the user already picked is never overwritten on boot (source: pkg:src/__tests__/plugin.test.ts:36-43).
- `seed` generates the scheme asynchronously and caches the CSS so the next load does not flash the baseline; a named `palette` wins over `seed` on the first visit, while at runtime the last choice wins (source: lib@9a05736:CHANGELOG.md:549; pkg:src/composables/useColorPalette.ts:229-236).
- `customPalettes` mutate the shared module-level `palettes` array, so they are global to the JS realm, not per app instance (inferred from source: pkg:src/plugin.ts:143-147).
- `contrast` default is skipped when a contrast is already stored (unless persistence is off) (source: pkg:src/composables/useColorPalette.ts:379-382).

## Examples

### Minimal

```ts
// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

createApp(App).use(createM3UI()).mount('#app')
```

### Typical: palette, contrast, theme-color and a Polish locale

`lang` drives `Intl` formatting in locale-aware components (source: pkg:src/composables/useLocale.ts:4-5). There is no bundled Polish preset (only es, fr, pt, de, ja, zh, ko), so pass your own partial object; unspecified keys stay English (source: pkg:src/locales/index.ts:1-7; pkg:src/composables/useLocale.ts:1213-1222).

```ts
// main.ts
import { createApp, h } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'

const plugin = createM3UI({
  palette: 'teal',
  contrast: 'system',
  themeColor: 'surface',
  locale: { lang: 'pl', search: 'Szukaj', close: 'Zamknij', cancel: 'Anuluj', confirm: 'Potwierdź', loading: 'Ładowanie…' },
})
createApp({ render: () => h('div', 'Magazyn') }).use(plugin).mount('#app')
```

### Advanced: two apps on one origin, forced palette, own brand palette

`storagePrefix` keeps two separate apps on one origin (e.g. `/admin` and `/shop` built as different apps) from sharing theme and palette; a single Nuxt app such as Packio needs only one. `customPalettes` adds a brand entry that gets its scheme generated from `seed` because no `[data-palette='brand']` CSS exists (source: pkg:src/composables/useColorPalette.ts:218-226).

```ts
// main.ts
import { createApp, h } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'

createApp({ render: () => h('div', 'Panel kierownika') })
  .use(createM3UI({
    storagePrefix: 'admin',
    palette: 'brand',
    persistPalette: false, // brand palette always wins, picker changes are session-only
    customPalettes: [{ id: 'brand', label: 'Firma', seed: '#0B6E4F' }],
    cookies: true,
  }))
  .mount('#app')
```

### Nuxt (module config instead of calling it)

```vue
<!-- nuxt -->
<!-- nuxt.config.ts: export default defineNuxtConfig({ modules: ['@m3ui-vue/nuxt'], m3ui: { palette: 'teal', contrast: 'system', storagePrefix: 'admin', locale: { lang: 'pl' } } }) -->
<script setup lang="ts">
const { palette } = useM3ColorPalette()
</script>

<template>
  <p>Paleta: {{ palette }}</p>
</template>
```

The module passes `cookies`, `initialState` and `isHydrating` itself (source: nuxt:dist/runtime/plugin.js:29-40).

## Pitfalls

- Expecting `palette`/`seed` to reset a returning user's choice: they are first-visit defaults. Use `persistPalette: false` for a hard default (source: pkg:src/plugin.ts:151-161).
- Passing both `palette` and `seed`: `palette` wins on the first visit (source: pkg:src/__tests__/dynamicColor.test.ts:130-136).
- `themeColor` takes ownership of the meta tag: an existing light/dark `media` pair becomes one tag. Chrome and Samsung Internet on Android ignore it in a normal tab while the system is dark; installed PWAs honour it (source: pkg:src/plugin.ts:59-67; pkg:src/__tests__/dynamicColor.test.ts:194-200).
- Different `storagePrefix` values must also be given to `themeInitScript()` and `viewportFromHeaders()`, or they read the wrong keys (source: pkg:src/plugin.ts:84-88).
- Medium and high contrast of the built-in palettes need the `palettes-contrast` stylesheet; without it the `data-contrast` attribute changes nothing for them (source: pkg:src/plugin.ts:54-56).
- Components rendered outside the app (toasts and notifications mount their own app) only get the locale through the plugin's app-wide fallback, so install the plugin even when you do not use directives (source: pkg:src/composables/useLocale.ts:1200-1211).

## Demo

- Setup: https://m3ui.dev/getting-started/setup.md
- Docs page source: docs@51b7fdc:src/pages/SetupPage.vue
