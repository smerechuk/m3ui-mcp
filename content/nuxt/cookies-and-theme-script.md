---
id: cookies-and-theme-script
title: "Cookies and the inline theme script"
titlePl: "Ciasteczka i skrypt motywu w nagłówku"
summary: "The four cookies the library keeps (theme, palette, contrast, window size), how storagePrefix renames them, and the small script inlined in <head> that puts dark mode, palette and contrast on <html> before the first paint."
keywords: [cookies, theme script, themeinitscript, storageprefix, m3-theme, m3-palette, m3-contrast, m3-viewport, csp, flash of wrong theme, ciasteczka, skrypt motywu, prefiks, migotanie motywu, polityka csp]
options: [cookies, themeScript, storagePrefix]
sources:
  - "nuxt:README.md:135-157"
  - "nuxt:dist/runtime/plugin.js:7-49"
  - "nuxt:dist/module.d.mts:23-31"
  - "nuxt:dist/module.d.mts:56-60"
  - "pkg:src/plugin.ts:76-113"
  - "pkg:src/plugin.ts:154-189"
  - "pkg:src/composables/_ssrState.ts:43-80"
  - "pkg:src/composables/_storageKeys.ts:1-34"
  - "pkg:src/composables/themeInitScript.ts:15-54"
  - "lib@5999b7c:CHANGELOG.md:594-604"
  - "nuxtrepo@24c58d9:test/prefix.test.ts:5-31"
  - "nuxtrepo@24c58d9:CHANGELOG.md:32-40"
verified:
  by: "A5"
  at: "2026-11-26"
  method: source-read
---

# Cookies and the inline theme script

## Summary

With `cookies` on (the default), the library keeps the user's theme, palette, contrast level and window size in cookies in addition to `localStorage`, so the server can render with them. The module also inlines a short script in `<head>` (`themeScript`, default on) that applies dark mode, palette and contrast to `<html>` before the first paint (source: nuxt:README.md:135-157; nuxt:dist/module.d.mts:42-60).

## Details

### The cookies

| Cookie (no prefix) | Value | Written by |
|---|---|---|
| `m3-theme` | `light`, `dark` or `system` | the library, when the choice changes and once at install |
| `m3-palette` | palette id, or the generated palette marker | the same |
| `m3-contrast` | `standard`, `medium`, `high` or `system` | the same |
| `m3-viewport` | `<width>x<height>` | the library, on load and (debounced 300 ms) on resize |

All are written by script with `Max-Age=31536000` (one year), `Path=/` and `SameSite=Lax`, with the value URI-encoded; none is `HttpOnly` (source: pkg:src/plugin.ts:76-81; pkg:src/composables/_ssrState.ts:52-80; pkg:src/composables/_storageKeys.ts:5-6).

When the plugin installs in the browser it copies what `localStorage` already holds into the cookies, so users from before `cookies` get them on their next visit (source: pkg:src/plugin.ts:180-188; lib@5999b7c:CHANGELOG.md:594). A cookie with no stored value (storage cleared, or set by a server) is kept and honored by `useTheme`, `useColorPalette` and the theme script; `localStorage` still wins when it has a value (source: lib@5999b7c:CHANGELOG.md:604; nuxt:README.md:154-157).

Your server may set `m3-theme`, `m3-palette` or `m3-contrast` itself, for instance to apply a theme saved in the user's account (source: nuxt:README.md:155-157).

### storagePrefix

`storagePrefix` is prepended to every cookie and storage key: `'shop'` gives `shop-m3-theme`, `shop-m3-palette`, `shop-m3-contrast`, `shop-m3-viewport` and the same for the library's other stored keys such as recent colors. It exists so apps on one domain under different paths keep separate settings, and the server then reads only its own prefixed cookies (source: nuxt:dist/module.d.mts:23-31; pkg:src/composables/_storageKeys.ts:8-19; nuxtrepo@24c58d9:test/prefix.test.ts:12-22). The value may contain letters, digits, `-` and `_`, and needs library 1.2.2 (source: nuxt:dist/module.d.mts:23-31; nuxtrepo@24c58d9:CHANGELOG.md:32-40).

### The inline theme script

On the server only, the plugin adds a `<head>` script with key `m3ui-theme` and critical priority, containing the output of `themeInitScript()` (source: nuxt:dist/runtime/plugin.js:41-49). In the browser it does, before any app code (source: pkg:src/composables/themeInitScript.ts:36-54):

1. read the stored theme (localStorage, then the cookie; default `system`) and toggle the `dark` class on `<html>`, using `prefers-color-scheme` for `system`;
2. pick the palette (stored one, or the configured default; `persistPalette: false` forces the configured one), insert the cached CSS of a generated palette when it is the active one, and set `data-palette` unless it is `purple`;
3. pick the contrast level the same way, resolve `system` to `high` with `prefers-contrast: more`, and set `data-contrast` unless it is `standard`.

The module hands it only `palette`, `contrast`, `persistPalette` and `storagePrefix`. It does not pass `seed`, `seedOptions` or `themeColor`: a generated palette from `seed` appears after the app loads on a first visit, and `themeColor` is synchronized by the library in the browser (source: nuxt:dist/runtime/plugin.js:45; pkg:src/plugin.ts:167-179; pkg:src/composables/themeInitScript.ts:15-26).

Storage access in the script is wrapped in try/catch, so blocked site data does not break the page (source: pkg:src/composables/themeInitScript.ts:36-40).

## Examples

### Turning the pieces on or off

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: {
    palette: 'green',
    storagePrefix: 'admin',   // cookies: admin-m3-theme, admin-m3-palette, …
    cookies: true,            // default
    themeScript: true         // default: inline script in <head>
  }
})
```

### A server route that applies the account's theme

```ts
// server/middleware/theme.ts
export default defineEventHandler((event) => {
  const saved: { theme?: string } = { theme: 'dark' } // from your own session or database
  if (saved.theme && !getCookie(event, 'admin-m3-theme')) {
    setCookie(event, 'admin-m3-theme', saved.theme, { maxAge: 31536000, path: '/', sameSite: 'lax' })
  }
})
```

The cookie name in this example uses the example's prefix (inferred from source: nuxt:README.md:155-157).

## Pitfalls

- With a strict content security policy the inline script needs a nonce, a hash, or `themeScript: false` (inferred from source: nuxt:dist/runtime/plugin.js:41-49).
- Changing `storagePrefix` later resets every user's theme, palette and contrast, because the old keys are no longer read (inferred from source: pkg:src/composables/_storageKeys.ts:17-19).
- Two apps on the same origin without a prefix share cookies and `localStorage`, and the server of one reads the other's choice (source: nuxt:dist/module.d.mts:23-31; nuxtrepo@24c58d9:test/prefix.test.ts:12-16).
- The viewport cookie changes on every resize, so a cache keyed on cookies would fragment; keep it out of any cache key (inferred from source: pkg:src/composables/_ssrState.ts:52-65).
- The first visit of a user with a `seed` configured shows the baseline palette until the app loads; use a named `palette` when that flash matters (source: pkg:src/composables/themeInitScript.ts:15-26).
- These cookies hold interface preferences and a window size only; no personal data is stored by the library (source: pkg:src/composables/_ssrState.ts:43-80).
