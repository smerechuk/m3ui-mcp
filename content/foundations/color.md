---
id: color
group: foundations
title: "Color roles"
titlePl: "Role kolorów"
summary: "Pick colors by role (surface, container, on-color pairs, outline) instead of by hue; M3UI exposes every M3 role as a Tailwind utility and a --color-* variable."
summaryPl: "Kolor wybieraj według roli (powierzchnia, kontener, para on-, obrys), nie odcienia; M3UI wystawia każdą rolę M3 jako klasę Tailwind i zmienną --color-*."
keywords: [color, colour, color roles, surface, container, on-color, primary, secondary, tertiary, outline, error, success, kolor, kolory, role kolorów, tło, powierzchnia, kontener, obrys]
principles:
  - id: roles-not-hues
    statement: "Assign colors by role, never by raw hue: accents (primary, secondary, tertiary) for emphasis, surfaces for large low-emphasis areas, outline for boundaries, error for problems."
    statementPl: "Kolory przypisuj według roli, nigdy surowego odcienia: akcenty (primary, secondary, tertiary) dla nacisku, powierzchnie dla dużych spokojnych obszarów, outline dla granic, error dla problemów."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: css-var
        ref: "--color-primary"
        note: "All 52 roles are @theme variables in theme.css (--color-primary … --color-inverse-primary); palettes and seeds only redefine them."
      - kind: token
        ref: "bg-primary"
        note: "Tailwind v4 turns each --color-* into bg-*, text-*, border-*, fill-*, ring-* … utilities."
    gap: null
  - id: on-color-pairing
    statement: "Text and icons on a filled role use its matching on-role (primary with on-primary, secondary-container with on-secondary-container); other pairings may lose contrast when the scheme or contrast level changes."
    statementPl: "Tekst i ikony na wypełnionej roli dostają jej parę on- (primary z on-primary, secondary-container z on-secondary-container); inne połączenia mogą stracić kontrast po zmianie schematu lub poziomu kontrastu."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "text-on-primary-container"
        note: "Use bg-X together with text-on-X; components already do (MButton filled = bg-primary text-on-primary)."
      - kind: prop
        ref: "MButton.color"
        note: "'primary' | 'error' or any CSS color; a CSS color overrides --color-primary locally for that button."
    gap: null
  - id: containers-are-fills
    statement: "Container roles fill foreground elements such as buttons, chips and cards; they are not text colors."
    statementPl: "Role container wypełniają elementy pierwszego planu (przyciski, chipy, karty); nie są kolorem tekstu."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-secondary-container"
        note: "Tonal MButton, selected nav indicators and MAlert use container fills with their on-container text."
    gap: null
  - id: surface-container-ladder
    statement: "Express nesting and depth with the five surface-container tones (lowest, low, default, high, highest) instead of shadows; brighter or dimmer surfaces separate regions."
    statementPl: "Zagnieżdżenie i głębię wyrażaj pięcioma tonami surface-container (lowest, low, domyślny, high, highest), a nie cieniem; surface-dim i surface-bright oddzielają obszary."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-surface-container-low"
        note: "MCard elevated uses surface-container-low; MToolbar surface uses surface-container; MTopAppBar elevated swaps surface for surface-container."
      - kind: token
        ref: "bg-surface-dim"
        note: "surface-dim / surface-bright exist as tokens for a rail or a chat pane that should stand apart."
    gap: null
  - id: variant-means-lower-emphasis
    statement: "Roles ending in variant (on-surface-variant, outline-variant) are the lower-emphasis twin: secondary text, decorative dividers."
    statementPl: "Role z końcówką variant (on-surface-variant, outline-variant) to słabszy odpowiednik: tekst pomocniczy, dekoracyjne linie podziału."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "text-on-surface-variant"
        note: "MSubtitle defaults to on-surface-variant."
      - kind: token
        ref: "border-outline-variant"
        note: "MTopAppBar bordered and outlined MButton use outline-variant."
    gap: null
  - id: fixed-accents
    statement: "Fixed accent roles keep the same tone in light and dark; use them only when an element must look identical in both themes."
    statementPl: "Role fixed mają ten sam ton w jasnym i ciemnym motywie; używaj ich tylko wtedy, gdy element ma wyglądać tak samo w obu."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-primary-fixed"
        note: "primary/secondary/tertiary-fixed, -fixed-dim, on-*-fixed, on-*-fixed-variant; theme.css .dark does not override them."
    gap: null
  - id: inverse-for-contrast-moments
    statement: "Inverse roles (inverse-surface, inverse-on-surface, inverse-primary) create a reversed surface for elements that must stand out from the page, such as snackbars."
    statementPl: "Role inverse (inverse-surface, inverse-on-surface, inverse-primary) tworzą odwróconą powierzchnię dla elementów, które mają odcinać się od strony, np. snackbarów."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-inverse-surface"
        note: "Pair with text-inverse-on-surface; an action on it uses text-inverse-primary."
    gap: null
  - id: semantic-status-colors
    statement: "M3 defines only error as a status role; success and warning are app-level custom colors that should be generated with the same tonal logic."
    statementPl: "M3 definiuje tylko error jako rolę stanu; success i warning to kolory własne aplikacji, które powinny powstać tą samą logiką tonalną."
    url: "https://m3.material.io/styles/color/advanced/define-new-colors"
    mechanisms:
      - kind: token
        ref: "bg-success-container"
        note: "M3UI adds success, on-success, success-container, on-success-container (library extension, not regenerated from a seed)."
      - kind: prop
        ref: "MAlert.type"
        note: "'warning' is painted with tertiary-container, not a warning role."
    gap: "gaps.md#warning-color-role"
tokens:
  - token: primary
    group: color
    use: "Main accent: filled buttons, active states, key icons"
    usePl: "Główny akcent: wypełnione przyciski, stany aktywne, kluczowe ikony"
  - token: on-primary
    group: color
    use: "Text and icons on primary"
    usePl: "Tekst i ikony na primary"
  - token: primary-container
    group: color
    use: "Prominent fill for a key element (FAB, hero card) on a surface"
    usePl: "Wyraźne wypełnienie kluczowego elementu (FAB, główna karta) na powierzchni"
  - token: on-primary-container
    group: color
    use: "Text and icons on primary-container"
    usePl: "Tekst i ikony na primary-container"
  - token: secondary-container
    group: color
    use: "Tonal buttons, selected navigation indicator, selected chips"
    usePl: "Przyciski tonalne, wskaźnik wybranej nawigacji, wybrane chipy"
  - token: on-secondary-container
    group: color
    use: "Text and icons on secondary-container"
    usePl: "Tekst i ikony na secondary-container"
  - token: tertiary-container
    group: color
    use: "Contrasting accent fill to balance primary/secondary or flag attention"
    usePl: "Kontrastowe wypełnienie akcentu, równoważy primary/secondary albo zwraca uwagę"
  - token: error
    group: color
    use: "Error text, icons and destructive actions"
    usePl: "Tekst i ikony błędu, akcje niszczące"
  - token: error-container
    group: color
    use: "Background of an error banner or field message"
    usePl: "Tło baneru lub komunikatu błędu"
  - token: success-container
    group: color
    use: "Background of a success message (M3UI extension)"
    usePl: "Tło komunikatu sukcesu (rozszerzenie M3UI)"
  - token: surface
    group: color
    use: "Page background"
    usePl: "Tło strony"
  - token: on-surface
    group: color
    use: "Default text and icons"
    usePl: "Domyślny tekst i ikony"
  - token: on-surface-variant
    group: color
    use: "Supporting, secondary text and inactive icons"
    usePl: "Tekst pomocniczy, drugorzędny i nieaktywne ikony"
  - token: surface-container-lowest
    group: color
    use: "Lowest-emphasis container, e.g. a field background on a busy page"
    usePl: "Kontener o najniższym nacisku, np. tło pola na gęstej stronie"
  - token: surface-container-low
    group: color
    use: "Card or sheet background on a surface"
    usePl: "Tło karty lub arkusza na powierzchni"
  - token: surface-container
    group: color
    use: "Navigation bar, toolbar, scrolled top app bar"
    usePl: "Pasek nawigacji, toolbar, przewinięty górny pasek"
  - token: surface-container-high
    group: color
    use: "Dialogs, menus, raised panels"
    usePl: "Dialogi, menu, uniesione panele"
  - token: surface-container-highest
    group: color
    use: "Highest container: filled text field, selected rows on a container"
    usePl: "Najwyższy kontener: wypełnione pole tekstowe, zaznaczone wiersze na kontenerze"
  - token: surface-dim
    group: color
    use: "Dimmed region that should recede (side rail, background area)"
    usePl: "Przygaszony obszar, który ma się cofnąć (boczny pasek, tło)"
  - token: outline
    group: color
    use: "Important boundaries: text field outline, focusable borders"
    usePl: "Ważne granice: obrys pola tekstowego, obramowania elementów aktywnych"
  - token: outline-variant
    group: color
    use: "Decorative dividers and card outlines"
    usePl: "Dekoracyjne linie podziału i obrysy kart"
  - token: inverse-surface
    group: color
    use: "Reversed surface: snackbar, tooltip, dark hero card on a light page"
    usePl: "Odwrócona powierzchnia: snackbar, podpowiedź, ciemna karta na jasnej stronie"
  - token: scrim
    group: color
    use: "Dimming layer behind modal dialogs and sheets"
    usePl: "Warstwa przyciemnienia za modalnym dialogiem i arkuszem"
sources:
  - "https://m3.material.io/styles/color/roles"
  - "https://m3.material.io/styles/color/advanced/define-new-colors"
  - "pkg:src/styles/theme.css:14-77"
  - "pkg:src/styles/theme.css:229-280"
  - "pkg:src/components/MButton.vue:158-184"
  - "pkg:src/components/MAlert.vue:40-54"
  - "pkg:src/components/MCard.vue:79-103"
  - "pkg:src/components/MToolbar.vue:51-52"
  - "pkg:src/composables/dynamicColor.ts:31"
  - "packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:178"
  - "packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:328"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

Material 3 colors are **roles**, not swatches: every role has a job (fill an accent element, carry text on that fill,
paint a surface, draw a boundary). M3UI defines all of them as Tailwind v4 `@theme` variables in `theme.css`
(`--color-*`), redefines them for `.dark`, for every palette (`[data-palette]`) and for contrast levels
(`[data-contrast]`), so a component styled with role utilities follows every theme change for free
(source: pkg:src/styles/theme.css:14-77; pkg:src/styles/theme.css:229-280).

## Principles

### roles-not-hues

Choose the role that matches the element's job: accents for emphasis, surfaces for large calm areas, outline for
boundaries, error for problems (source: https://m3.material.io/styles/color/roles). In M3UI write `bg-primary`,
`text-on-surface-variant`, `border-outline-variant`; never a hex value or a Tailwind palette color such as `bg-green-600`,
which would ignore palettes, dark mode and contrast.

### on-color-pairing

Each filled role has an on-role for content placed on it. Mixing pairs (text in `primary` on `primary-container`,
`on-surface` on `secondary-container`) can break legibility when the scheme or the contrast level changes
(source: https://m3.material.io/styles/color/roles). Components already pair correctly, e.g. filled `MButton` is
`bg-primary text-on-primary`, tonal is `bg-secondary-container text-on-secondary-container`
(source: pkg:src/components/MButton.vue:158-184).

### containers-are-fills

`*-container` roles are fills for foreground elements (buttons, chips, cards, banners); they are not meant for text
or icons (source: https://m3.material.io/styles/color/roles).

### surface-container-ladder

M3 replaced shadow-based "surface at +1…+5" with tone-based surface containers. Nest regions by stepping up the ladder
(`surface` → `surface-container-low` → `surface-container` → `-high` → `-highest`) and use `surface-dim` /
`surface-bright` to separate large regions (source: https://m3.material.io/styles/color/roles). In M3UI elevated
`MCard` is `bg-surface-container-low` with `shadow-elevation-1` (source: pkg:src/components/MCard.vue:79-103) and a
surface `MToolbar` is `bg-surface-container` (source: pkg:src/components/MToolbar.vue:51-52).

### variant-means-lower-emphasis

`on-surface-variant` is for supporting text and inactive icons; `outline-variant` for decorative dividers and card
outlines, while `outline` marks boundaries that matter, such as a text field (source: https://m3.material.io/styles/color/roles).

### fixed-accents

`primary-fixed`, `primary-fixed-dim`, `on-primary-fixed`, `on-primary-fixed-variant` (and secondary/tertiary) stay the
same in light and dark; `theme.css` does not override them under `.dark` (source: pkg:src/styles/theme.css:30-42;
pkg:src/styles/theme.css:229-280).

### inverse-for-contrast-moments

Inverse roles create a reversed surface (snackbar, plain tooltip, a dark card on a light page)
(source: https://m3.material.io/styles/color/roles).

### semantic-status-colors

M3's scheme has `error` but no success or warning; extra semantic colors are custom colors built with the same tonal
logic (source: https://m3.material.io/styles/color/advanced/define-new-colors). M3UI ships a fixed `success` family
(`success`, `on-success`, `success-container`, `on-success-container`) as a library extension that generated seed
schemes do not touch (source: pkg:src/composables/dynamicColor.ts:31), and `MAlert type="warning"` uses
`tertiary-container` (source: pkg:src/components/MAlert.vue:40-54). There is no warning role.

## In M3UI

- Tokens: 52 color roles in `api.json theme.colors`, each a `--color-<role>` variable and Tailwind utilities
  (`bg-`, `text-`, `border-`, `ring-`, `fill-`, `stroke-`, `divide-`, opacity modifiers like `bg-on-surface/10`).
- Props that take a role: `MButton.color`, `MIconButton.color`, `MIconButton.contentColor`, `MButton.contentColor`,
  `MChip.tone`, `MProgressBar.color`, `MText.color` (role list), `MToolbar.color`, `MAppBar.color`.
- For values JS needs (canvas, chart datasets, MapLibre paint), read the live role with `useThemeTokens(['primary'])`
  instead of hard-coding a color.
- Scope a different scheme to one subtree with `MScheme` (see dynamic-color-and-palettes).

## In Packio

- **Warehouse phone**: color is never the only signal (spec: "kolor nie może być jedynym komunikatem",
  source: packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:178). Pair status color with an icon and text: scan success =
  `bg-success-container text-on-success-container` + `check_circle`; wrong basket or error = `bg-error-container
  text-on-error-container` + `error`. Keep the main CTA on `primary` so it is the single strongest accent.
- **Dark hero card** (active pick, "surface-inverted" in the old UI): use `bg-inverse-surface text-inverse-on-surface`
  with `text-inverse-primary` for its action, or wrap it in `MScheme` with a palette if components inside must recolor.
- **Admin panel**: dense tables on `surface`, toolbars and filters on `surface-container`, side panels on
  `surface-container-low`; dividers `outline-variant`. Use `tertiary` sparingly for "needs attention" badges, `error`
  only for real failures.
- Brand colors from the spec (lime CTA, dark green) belong in a palette or a seed, not in classes
  (source: packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:328). See dynamic-color-and-palettes.

## Pitfalls

- Hex values or Tailwind palette classes (`text-red-600`) bypass themes; Packio's theme contract test forbids hex anyway.
- `success*` is not regenerated by `setSeed`/`MScheme`: on a strongly colored seed it may clash; check contrast.
- `MAlert` warning = tertiary: if the palette's tertiary is calm (e.g. blue-ish), warnings may not read as warnings;
  add an explicit icon and wording.
- `on-*-container` text on a plain `surface` is not a valid pair; use `on-surface` or the accent role itself.
