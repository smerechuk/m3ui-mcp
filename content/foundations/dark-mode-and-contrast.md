---
id: dark-mode-and-contrast
group: foundations
title: "Dark theme and contrast levels"
titlePl: "Motyw ciemny i poziomy kontrastu"
summary: "M3 has a light and a dark scheme and three user-selectable contrast levels (standard, medium 3:1, high 7:1); M3UI toggles a .dark class on html (useTheme) and a data-contrast attribute (useColorPalette, createM3UI contrast), with a head script that sets both before first paint."
summaryPl: "M3 ma schemat jasny i ciemny oraz trzy poziomy kontrastu wybierane przez użytkownika (standard, medium 3:1, high 7:1); M3UI przełącza klasę .dark na html (useTheme) i atrybut data-contrast (useColorPalette, createM3UI contrast), a skrypt w head ustawia oba przed pierwszym malowaniem."
keywords: [dark mode, dark theme, light theme, contrast, high contrast, medium contrast, prefers-color-scheme, prefers-contrast, theme switch, theme-color, tryb ciemny, motyw ciemny, kontrast, wysoki kontrast, przełącznik motywu, magazyn]
principles:
  - id: both-schemes-from-roles
    statement: "Build screens from color roles only; the same roles resolve to a light or a dark scheme, so no per-theme styling is needed."
    statementPl: "Ekrany buduj wyłącznie z ról koloru; te same role przyjmują wartości schematu jasnego lub ciemnego, więc nie potrzeba stylów osobnych dla motywów."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: css-var
        ref: "--color-surface"
        note: "Redefined under .dark (theme.css) and per palette; utilities bg-surface, text-on-surface follow automatically. Avoid dark: variants unless a role does not exist."
      - kind: composable
        ref: "useTheme"
        note: "theme: 'light' | 'dark' | 'system', cycle(); toggles the dark class on <html>, stores in localStorage and a cookie."
    gap: null
  - id: follow-system-by-default
    statement: "Default to the system setting and let the user override it; remember the choice."
    statementPl: "Domyślnie podążaj za ustawieniem systemu i pozwól użytkownikowi je zmienić; zapamiętaj wybór."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: composable
        ref: "useTheme"
        note: "Initial value 'system' (prefers-color-scheme listener). A change while the page is open animates over 250ms unless prefers-reduced-motion."
    gap: null
  - id: three-contrast-levels
    statement: "Offer standard, medium (about 3:1 for those who need more but dislike glare) and high (7:1) contrast, applied on top of light or dark."
    statementPl: "Oferuj kontrast standardowy, średni (ok. 3:1 dla osób, które potrzebują więcej, ale męczy je oślepianie) i wysoki (7:1), nałożone na jasny lub ciemny motyw."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: composable
        ref: "useColorPalette"
        note: "setContrast('standard' | 'medium' | 'high' | 'system'), contrast and activeContrast refs; writes data-contrast on <html> (not set for standard); medium and high on built-in palettes need @m3ui-vue/m3ui-vue/palettes-contrast imported."
      - kind: option
        ref: "createM3UI.contrast"
        note: "First-visit default; 'system' follows prefers-contrast: more (high)."
    gap: null
  - id: no-flash-on-load
    statement: "Apply theme and contrast before the first paint so the page never flashes the wrong scheme."
    statementPl: "Stosuj motyw i kontrast przed pierwszym malowaniem, aby strona nie błyskała niewłaściwym schematem."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: composable
        ref: "themeInitScript"
        note: "Returns an inline ES5 script for <head>; reads storage, then cookie, sets .dark, data-palette, data-contrast."
      - kind: option
        ref: "m3ui.themeScript"
        note: "Nuxt module, default true; and m3ui.cookies (default true) so SSR knows the choice."
    gap: null
  - id: browser-chrome-matches
    statement: "Colour the browser or status bar to match the top app bar, in both themes."
    statementPl: "Koloruj pasek przeglądarki lub statusu tak, aby pasował do górnego paska aplikacji, w obu motywach."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: option
        ref: "createM3UI.themeColor"
        note: "'surface', 'surface-container', 'primary' or any role; keeps <meta name=theme-color> in sync with palette, seed and dark mode. Off by default."
    gap: null
  - id: dark-is-not-inverted
    statement: "Dark surfaces are slightly tinted, low-glare neutrals, not pure black and not an inverted light theme; hierarchy is kept by container roles instead of shadows."
    statementPl: "Ciemne powierzchnie to lekko zabarwione, mało rażące neutralne kolory, nie czerń i nie odwrócony motyw jasny; hierarchię zachowują role kontenerów zamiast cieni."
    url: "https://m3.material.io/styles/color/system/overview"
    mechanisms:
      - kind: token
        ref: "bg-surface-container-high"
        note: "Container ladder lowest to highest; see color and elevation."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/styles/color/system/how-the-system-works"
  - "https://m3.material.io/styles/color/system/overview"
  - "https://m3.material.io/foundations/designing/color-contrast"
  - "pkg:src/styles/theme.css:265-272"
  - "pkg:src/styles/theme.css:325-350"
  - "pkg:src/composables/useTheme.ts:9-75"
  - "pkg:src/composables/useColorPalette.ts:105-136"
  - "pkg:src/composables/useColorPalette.ts:296-316"
  - "pkg:src/composables/themeInitScript.ts:4-54"
  - "pkg:src/composables/_themeTransition.ts:1-48"
  - "pkg:src/plugin.ts:51-68"
  - "pkg:src/__tests__/contrast.test.ts"
  - "pkg:src/__tests__/themeInitScript.test.ts"
  - "pkg:package.json:85-86"
  - "nuxt:dist/module.d.mts:41-60"
  - "nuxt:dist/module.mjs:71"
  - "pkg:src/styles/palettes-contrast.css"
verified:
  by: "R2"
  at: "2026-12-02"
  method: test-read
---

## Summary

Colour roles come in light and dark, and independently in three contrast levels: standard, medium (minimum 3:1) and
high (7:1); high contrast applies to content in a card, not to the card container (source:
https://m3.material.io/styles/color/system/how-the-system-works). In M3UI dark mode is the `dark` class on `<html>`
(source: pkg:src/composables/useTheme.ts:23-30; pkg:src/styles/theme.css:269) and contrast is `data-contrast` on `<html>`
(source: pkg:src/composables/useColorPalette.ts:133-137). The theme switch animates the colour tokens for 250ms, or just
applies at once under reduced motion (source: pkg:src/composables/_themeTransition.ts:40-46).

## Principles

### both-schemes-from-roles

Roles are `@theme` variables; `.dark` and palette files redefine them (source: pkg:src/styles/theme.css:265-272).
`color-scheme` is set to light or dark so native controls follow (source: pkg:src/styles/theme.css:329-346).

### follow-system-by-default

`useTheme()` starts as `'system'` unless storage or a cookie says otherwise, and listens to the media query
(source: pkg:src/composables/useTheme.ts:15-23; pkg:src/composables/useTheme.ts:60-66). `cycle()` goes light, dark, system
(source: pkg:src/composables/useTheme.ts:68-72).

### three-contrast-levels

Medium and high use values from `palettes-contrast.css`, generated per palette; the built-in purple baseline is included
(source: pkg:src/styles/palettes-contrast.css:1-6). Seed palettes use contrast amounts 0, 0.5, 1 (source:
pkg:src/composables/useColorPalette.ts:126-136). The Nuxt module only adds the base stylesheet (`@m3ui-vue/m3ui-vue/styles`),
so for medium/high you add `@m3ui-vue/m3ui-vue/palettes-contrast` (and `palettes` for named palettes) to your CSS
(source: nuxt:dist/module.mjs:71; pkg:package.json:85-86).

### no-flash-on-load

The script is plain ES5 and tolerates blocked storage (source: pkg:src/composables/themeInitScript.ts:36-56; tests in
pkg:src/__tests__/themeInitScript.test.ts). The Nuxt module inlines it by default (source: nuxt:dist/module.d.mts:56-60).

### browser-chrome-matches

`themeColor` is opt-in and follows the active palette and dark mode (source: pkg:src/plugin.ts:59-68).

### dark-is-not-inverted

M3's tone-based surface roles replaced elevation overlays and slightly darkened dark surfaces (source:
https://m3.material.io/styles/color/system/overview). Use container roles for depth.

## In M3UI

```ts
const { theme, cycle } = useTheme()                 // Nuxt: useM3Theme()
const { setContrast, contrast } = useColorPalette() // Nuxt: useM3ColorPalette()
setContrast('system')                               // follow the OS
```

```css
@import '@m3ui-vue/m3ui-vue/palettes-contrast';
```

In `createM3UI({ contrast: 'system' })` or the `m3ui` key of `nuxt.config.ts`, set the first-visit default.

## Application guide

- **Warehouse phone**: strong glare in halls and dim cold rooms: offer a theme and contrast switch in settings (`MSegmentedButton`
  for light/dark/system, a second for contrast) and remember it per device; high contrast is a real option for outdoor
  yard work. A dark theme also saves battery on handheld terminals.
- **Admin**: default to system; test dense tables in dark and in high contrast, and keep row separation on `outline-variant` borders
  rather than on subtle fill differences.
- Enable `cookies` and `themeScript` (module defaults) to avoid a white flash when opening the app at night.
- Status colors (success, warning) must stay readable in dark: use `success` roles; there is no `warning` role in the
  package (see color).

## Pitfalls

- Hard-coded hex or `bg-white` ignore the scheme (and break the project's own `theme-contract` test).
- `data-contrast` has no effect on named palettes unless `palettes-contrast.css` is loaded.
- A manual `.dark` class toggle bypasses storage and the transition; use `useTheme`.
- `prefers-contrast` is read at runtime; the server cannot know it, so `system` renders standard on the first server paint
  (source: pkg:src/composables/useColorPalette.ts:305-306).
