---
id: dynamic-color-and-palettes
group: foundations
title: "Dynamic color, palettes and seed colors"
titlePl: "Kolor dynamiczny, palety i kolor źródłowy"
summary: "A whole light/dark scheme comes from one source color (hand-picked brand color, image or palette); M3UI offers 40 built-in palettes, seed generation with Material Color Utilities and per-subtree schemes with MScheme."
summaryPl: "Cały schemat jasny i ciemny powstaje z jednego koloru źródłowego (kolor marki, obraz lub paleta); M3UI ma 40 palet, generowanie ze seeda przez Material Color Utilities i schematy dla fragmentu drzewa przez MScheme."
keywords: [dynamic color, seed color, source color, palette, scheme, brand color, material you, tonal spot, content color, kolor dynamiczny, kolor źródłowy, paleta, motyw, kolor marki, kolor z logo, schemat kolorów]
principles:
  - id: one-source-color
    statement: "Build the scheme from a single source color run through Material's algorithm, so every role keeps accessible contrast; do not hand-edit individual roles."
    statementPl: "Buduj schemat z jednego koloru źródłowego przepuszczonego przez algorytm Material, aby każda rola zachowała dostępny kontrast; nie poprawiaj ról pojedynczo ręcznie."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: composable
        ref: "generateScheme"
        note: "generateScheme(seed, { variant, contrast }) returns light and dark schemes for '#rrggbb' (MCU HCT/DynamicScheme, loaded lazily)."
      - kind: option
        ref: "m3ui.seed"
        note: "createM3UI / Nuxt module: first-visit default scheme generated from a seed; palette wins when both are set."
      - kind: composable
        ref: "useColorPalette"
        note: "setSeed(seed, options) switches the whole app at runtime; seed ref reports the active one."
    gap: null
  - id: choose-source-type
    statement: "Choose the source by what matters most: a hand-picked brand color for a branded product, a content image for media-centric screens, the user's choice for personalization."
    statementPl: "Źródło wybieraj według tego, co najważniejsze: ręcznie dobrany kolor marki dla produktu z marką, obraz treści dla ekranów skupionych na mediach, wybór użytkownika dla personalizacji."
    url: "https://m3.material.io/styles/color/dynamic/choosing-a-source"
    mechanisms:
      - kind: composable
        ref: "seedFromImage"
        note: "Picks the source color of an image (URL with CORS, img, ImageBitmap or Blob) like Android picks a wallpaper color; browser only."
      - kind: composable
        ref: "seedFromPixels"
        note: "Same from raw RGBA bytes (QuantizerCelebi + Score)."
      - kind: option
        ref: "m3ui.palette"
        note: "One of 40 built-in palettes (palettes.css) as the hand-picked option."
    gap: null
  - id: content-color-locally
    statement: "Content-based color works best on elements adjacent to the source image, not necessarily the whole app."
    statementPl: "Kolor z treści najlepiej działa na elementach przy obrazie źródłowym, niekoniecznie w całej aplikacji."
    url: "https://m3.material.io/styles/color/dynamic/choosing-a-source"
    mechanisms:
      - kind: component
        ref: "MScheme"
        note: "Paints its subtree with its own scheme from seed, image or palette; every bg-*/text-* utility and component inside follows it."
      - kind: prop
        ref: "MScheme.image"
        note: "Image URL whose dominant color becomes the seed (cross-origin images need CORS)."
    gap: null
  - id: scheme-variants
    statement: "A scheme variant decides how strongly the source color spreads: tonal spot is calm and seed-led; content and fidelity keep the source hue most visible; neutral and monochrome are near-gray."
    statementPl: "Wariant schematu decyduje, jak mocno rozchodzi się kolor źródłowy: tonal spot jest spokojny, content i fidelity najwierniej oddają odcień źródła, neutral i monochrome są prawie szare."
    url: "https://m3.material.io/styles/color/system/how-the-system-works"
    mechanisms:
      - kind: prop
        ref: "MScheme.variant"
        note: "SchemeVariant: tonal-spot (default), expressive, vibrant, fidelity, content, neutral, monochrome, rainbow, fruit-salad."
      - kind: option
        ref: "m3ui.seedOptions"
        note: "{ variant, contrast } for the app-wide seed."
    gap: null
  - id: static-colors-stay
    statement: "Static (semantic) colors stay fixed while the dynamic scheme changes; they may be harmonized toward primary."
    statementPl: "Kolory statyczne (semantyczne) zostają stałe, gdy schemat dynamiczny się zmienia; można je harmonizować w stronę primary."
    url: "https://m3.material.io/styles/color/advanced/define-new-colors"
    mechanisms:
      - kind: token
        ref: "bg-success-container"
        note: "success* is excluded from schemeRoles, so it stays as themed; no harmonization is applied."
    gap: "gaps.md#static-color-harmonization"
  - id: named-palettes-and-custom
    statement: "Offer a curated set of schemes when free color choice is not wanted; custom palettes must define both light and dark."
    statementPl: "Gdy swobodny wybór koloru nie jest pożądany, daj wybór spośród gotowych schematów; własna paleta musi mieć wersję jasną i ciemną."
    url: "https://m3.material.io/styles/color/static/baseline"
    mechanisms:
      - kind: option
        ref: "m3ui.customPalettes"
        note: "Adds { id, label, seed } entries to useColorPalette().palettes; without its own [data-palette] CSS the scheme is generated from seed."
      - kind: composable
        ref: "schemeToCss"
        note: "Turns a generated scheme into [data-palette='<id>'] and [data-palette='<id>'].dark CSS, like palettes.css."
      - kind: composable
        ref: "palettes"
        note: "List of all palettes (built-in + custom) for a picker."
    gap: null
  - id: theme-color-meta
    statement: "Extend the scheme to system chrome where the platform allows (status bar, browser bar) so the app feels whole."
    statementPl: "Rozciągnij schemat na elementy systemu, gdzie platforma pozwala (pasek stanu, pasek przeglądarki), by aplikacja była spójna."
    url: "https://m3.material.io/styles/color/dynamic/user-generated-source"
    mechanisms:
      - kind: option
        ref: "m3ui.themeColor"
        note: "Keeps <meta name=theme-color> in sync with a role ('surface' matches a top app bar); Android Chrome ignores it in a regular tab in system dark mode, PWAs get it."
    gap: null
sources:
  - "https://m3.material.io/styles/color/system/how-the-system-works"
  - "https://m3.material.io/styles/color/dynamic/choosing-a-source"
  - "https://m3.material.io/styles/color/dynamic/user-generated-source"
  - "https://m3.material.io/styles/color/advanced/define-new-colors"
  - "https://m3.material.io/styles/color/static/baseline"
  - "pkg:src/composables/dynamicColor.ts:6-130"
  - "pkg:src/composables/useColorPalette.ts:7-80"
  - "pkg:src/composables/useColorPalette.ts:269-320"
  - "pkg:src/plugin.ts:27-67"
  - "pkg:src/components/MScheme.vue:46-60"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "pkg:src/__tests__/MScheme.test.ts"
  - "pkg:src/__tests__/useColorPalette.test.ts"
  - "pkg:src/styles/palettes.css:1-60"
  - "pkg:README.md:373-430"
  - "packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:328"
  - "packio:ARCHITECTURE.md:153"
  - "pkg:src/composables/themeInitScript.ts"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

Dynamic color turns one **source color** into a full scheme (all roles, light and dark, at a chosen contrast)
with Material Color Utilities (source: https://m3.material.io/styles/color/system/how-the-system-works). M3UI has three
ways to get a scheme: a built-in **palette** (40 in `palettes.css`, applied by `data-palette` on `<html>`), a **seed**
color generated at runtime (`generateScheme`, `useColorPalette().setSeed`, `createM3UI({ seed })`), and **MScheme**,
which gives one subtree its own scheme from a seed, an image or a palette (source: pkg:src/composables/dynamicColor.ts:6-130;
pkg:src/composables/useColorPalette.ts:269-320; pkg:src/components/MScheme.vue:46-60).

## Principles

### one-source-color

The algorithm guarantees role pairs keep their contrast; editing one role by hand breaks that guarantee
(source: https://m3.material.io/styles/color/system/how-the-system-works). `generateScheme(seed, options)` sets
exactly the roles in `schemeRoles` (source: pkg:src/composables/dynamicColor.ts:31-80). The MCU package is loaded with
a dynamic import, so apps that never use a seed do not download it (source: pkg:src/composables/dynamicColor.ts:1-5).

### choose-source-type

Three sources: wallpaper (user-generated), in-app content (content-based) or hand-picked (brand)
(source: https://m3.material.io/styles/color/dynamic/choosing-a-source). On the web there is no wallpaper; M3UI
covers content-based color with `seedFromImage` / `seedFromPixels` and hand-picked color with palettes or a hex seed
(source: pkg:src/composables/dynamicColor.ts:91-130).

### content-color-locally

Content color is best on elements next to the image (a player, a product page)
(source: https://m3.material.io/styles/color/dynamic/choosing-a-source). `MScheme` scopes the scheme to its own
element, so the rest of the app keeps its theme (source: pkg:src/components/MScheme.vue:46-60;
pkg:src/__tests__/MScheme.test.ts).

### scheme-variants

Variants trade color strength for calm (source: https://m3.material.io/styles/color/system/how-the-system-works).
M3UI's `SchemeVariant` lists tonal-spot (default), expressive, vibrant, fidelity, content, neutral, monochrome,
rainbow, fruit-salad (source: pkg:src/composables/dynamicColor.ts:6-16). `content` and `fidelity` keep the brand hue
closest to the input, which matters for a recognizable brand color.

### static-colors-stay

Static colors (formerly custom colors) do not follow the dynamic scheme
(source: https://m3.material.io/styles/color/advanced/define-new-colors). `success*` is outside `schemeRoles`
and stays as themed (source: pkg:src/composables/dynamicColor.ts:31). M3UI does not harmonize static colors to primary.

### named-palettes-and-custom

A curated set of palettes is the safe option when free choice would break brand
(source: https://m3.material.io/styles/color/static/baseline). Custom palettes go through `customPalettes`; an entry
without its own `[data-palette]` CSS is generated from its `seed` (source: pkg:src/plugin.ts:27-67;
pkg:src/composables/useColorPalette.ts:7-20).

### theme-color-meta

Android extends the scheme to system UI (source: https://m3.material.io/styles/color/dynamic/user-generated-source).
On the web the closest equivalent is `<meta name="theme-color">`, which `themeColor` keeps in sync
(source: pkg:src/plugin.ts:58-67).

## In M3UI

- App-wide: `m3ui.palette`, `m3ui.seed` + `m3ui.seedOptions`, `m3ui.customPalettes`, `m3ui.persistPalette`
  (false = the configured palette always wins and choices are not remembered).
- Runtime: `useColorPalette()` (Nuxt: `useM3ColorPalette()`): `palette`, `palettes`, `set(id)`, `seed`, `setSeed()`,
  `contrast`, `setContrast()`, `persistPalette`.
- Subtree: `<MScheme seed="#…">`, `<MScheme image="…">`, `<MScheme palette="teal">`, with `variant` and `contrast`.
- CSS order: `tailwindcss` → `@m3ui-vue/m3ui-vue/theme` → `/palettes` → (`/palettes-contrast`) → `/styles`
  (source: pkg:README.md:88-100; pkg:README.md:373-384). The Nuxt module adds `styles` itself (`css: true`).
- Persistence: the library stores palette/seed/contrast in localStorage (and cookies with `cookies: true`), keyed
  with `storagePrefix` (source: pkg:src/composables/useColorPalette.ts:76-100).

## In Packio

- Packio has a brand (lime CTA, dark green, off-white background) (source: packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:328).
  Generated schemes will **not** reproduce those exact hexes; tonal-spot would mute the lime. Two honest options:
  (1) a seed with `variant: 'content'` or `'fidelity'` and accept M3 tones, or (2) a hand-written
  `[data-palette='packio']` block (light + `.dark`) registered via `customPalettes` with `persistPalette: false` so
  workers cannot drift to another palette. Check every on-pair for contrast if you write the block by hand.
- The warehouse app and `/admin` already have separate looks (source: packio:ARCHITECTURE.md:153). With M3UI give
  them separate stored choices through `storagePrefix` (e.g. `admin`) rather than two libraries; a scheme limited to
  part of a page belongs in `MScheme`.
- Product photos: `MScheme image` can color a product detail sheet from its photo; keep it off scanning screens,
  where color must signal status, not decoration.
- "How to give the screen the color of the company logo": `seedFromImage(logoUrl)` → `useM3ColorPalette().setSeed(seed,
  { variant: 'content' })`. The logo must be same-origin or CORS-enabled.

## Pitfalls

- A `seed` default cannot be generated before first paint: the first visit shows the baseline until the app loads;
  later visits use the cached CSS (source: pkg:src/composables/themeInitScript.ts:27).
- `palette` and `seed` both set: `palette` wins (source: pkg:src/plugin.ts:44-52).
- Medium/high contrast for built-in palettes needs `@m3ui-vue/m3ui-vue/palettes-contrast` (~27 KB gzipped); seed
  palettes are regenerated instead (source: pkg:README.md:373-384).
- `seedFromImage` with a cross-origin image without CORS cannot read the canvas.
- Library storage uses localStorage directly; this is the library's own persistence, not a Packio component, so it
  does not violate Packio's "only usePersistentState" rule, but do not mirror the palette into a second store.
