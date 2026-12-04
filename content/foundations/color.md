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
  - token: secondary
    group: color
    use: "Less prominent accent than primary: filter chips, secondary actions"
    usePl: "Słabszy akcent niż primary: chipy filtrów, akcje drugorzędne"
  - token: on-secondary
    group: color
    use: "Text and icons on secondary"
    usePl: "Tekst i ikony na secondary"
  - token: tertiary
    group: color
    use: "Contrasting accent that balances primary and secondary or draws attention to one element"
    usePl: "Kontrastowy akcent równoważący primary i secondary albo zwracający uwagę na jeden element"
  - token: on-tertiary
    group: color
    use: "Text and icons on tertiary"
    usePl: "Tekst i ikony na tertiary"
  - token: on-tertiary-container
    group: color
    use: "Text and icons on tertiary-container"
    usePl: "Tekst i ikony na tertiary-container"
  - token: on-error
    group: color
    use: "Text and icons on error (a filled destructive button)"
    usePl: "Tekst i ikony na error (wypełniony przycisk usuwania)"
  - token: on-error-container
    group: color
    use: "Text and icons on error-container (an error banner or field message)"
    usePl: "Tekst i ikony na error-container (baner lub komunikat błędu)"
  - token: success
    group: color
    use: "Success status color (library extension, not an M3 role): a filled confirmation, a positive value"
    usePl: "Kolor powodzenia (rozszerzenie biblioteki, nie rola M3): wypełnione potwierdzenie, wartość dodatnia"
  - token: on-success
    group: color
    use: "Text and icons on success"
    usePl: "Tekst i ikony na success"
  - token: on-success-container
    group: color
    use: "Text and icons on success-container (a success banner or message)"
    usePl: "Tekst i ikony na success-container (baner lub komunikat powodzenia)"
  - token: primary-fixed
    group: color
    use: "Primary fill with the same tone in light and dark themes"
    usePl: "Wypełnienie primary o tym samym tonie w jasnym i ciemnym motywie"
  - token: primary-fixed-dim
    group: color
    use: "Stronger primary-fixed fill, same in both themes"
    usePl: "Mocniejsze wypełnienie primary-fixed, takie samo w obu motywach"
  - token: on-primary-fixed
    group: color
    use: "Text and icons on primary-fixed or primary-fixed-dim"
    usePl: "Tekst i ikony na primary-fixed lub primary-fixed-dim"
  - token: on-primary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on primary-fixed"
    usePl: "Słabszy tekst i ikony na primary-fixed"
  - token: secondary-fixed
    group: color
    use: "Secondary fill with the same tone in light and dark themes"
    usePl: "Wypełnienie secondary o tym samym tonie w jasnym i ciemnym motywie"
  - token: secondary-fixed-dim
    group: color
    use: "Stronger secondary-fixed fill, same in both themes"
    usePl: "Mocniejsze wypełnienie secondary-fixed, takie samo w obu motywach"
  - token: on-secondary-fixed
    group: color
    use: "Text and icons on secondary-fixed or secondary-fixed-dim"
    usePl: "Tekst i ikony na secondary-fixed lub secondary-fixed-dim"
  - token: on-secondary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on secondary-fixed"
    usePl: "Słabszy tekst i ikony na secondary-fixed"
  - token: tertiary-fixed
    group: color
    use: "Tertiary fill with the same tone in light and dark themes"
    usePl: "Wypełnienie tertiary o tym samym tonie w jasnym i ciemnym motywie"
  - token: tertiary-fixed-dim
    group: color
    use: "Stronger tertiary-fixed fill, same in both themes"
    usePl: "Mocniejsze wypełnienie tertiary-fixed, takie samo w obu motywach"
  - token: on-tertiary-fixed
    group: color
    use: "Text and icons on tertiary-fixed or tertiary-fixed-dim"
    usePl: "Tekst i ikony na tertiary-fixed lub tertiary-fixed-dim"
  - token: on-tertiary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on tertiary-fixed"
    usePl: "Słabszy tekst i ikony na tertiary-fixed"
  - token: background
    group: color
    use: "Older name for the page background kept for compatibility; prefer surface"
    usePl: "Starsza nazwa tła strony, zachowana dla zgodności; używaj surface"
  - token: on-background
    group: color
    use: "Text on background; prefer on-surface"
    usePl: "Tekst na background; używaj on-surface"
  - token: surface-variant
    group: color
    use: "Older contrasting surface role; prefer a surface-container tone"
    usePl: "Starsza rola kontrastowej powierzchni; używaj tonu surface-container"
  - token: surface-bright
    group: color
    use: "Brightest surface, stays bright in the dark theme: an area that must stand apart"
    usePl: "Najjaśniejsza powierzchnia, jasna także w ciemnym motywie: obszar, który ma się wyróżniać"
  - token: shadow
    group: color
    use: "Color of elevation shadows"
    usePl: "Kolor cieni uniesienia"
  - token: inverse-on-surface
    group: color
    use: "Text and icons on inverse-surface (snackbar, tooltip)"
    usePl: "Tekst i ikony na inverse-surface (snackbar, podpowiedź)"
  - token: inverse-primary
    group: color
    use: "Action color on inverse-surface (the snackbar's action button)"
    usePl: "Kolor akcji na inverse-surface (przycisk akcji w snackbarze)"
sources:
  - "https://m3.material.io/styles/color/roles"
  - "https://m3.material.io/styles/color/advanced/define-new-colors"
  - "pkg:src/styles/theme.css:20-83"
  - "pkg:src/styles/theme.css:272-323"
  - "pkg:src/components/MButton.vue:158-184"
  - "pkg:src/components/MAlert.vue:34-55"
  - "pkg:src/components/MSnackbar.vue:50-88"
  - "pkg:src/components/MChip.vue:20-105"
  - "pkg:src/components/MStatCard.vue:23-38"
  - "pkg:src/components/MScheme.vue:5-16"
  - "pkg:src/composables/_themeTransition.ts:12-66"
  - "pkg:src/composables/useThemeTokens.ts:59-63"
  - "pkg:src/components/MCard.vue:80-104"
  - "pkg:src/components/MToolbar.vue:51-52"
  - "pkg:src/composables/dynamicColor.ts:31"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

Material 3 colors are **roles**, not swatches: every role has a job (fill an accent element, carry text on that fill,
paint a surface, draw a boundary). M3UI defines all of them as Tailwind v4 `@theme` variables in `theme.css`
(`--color-*`), redefines them for `.dark`, for every palette (`[data-palette]`) and for contrast levels
(`[data-contrast]`), so a component styled with role utilities follows every theme change for free
(source: pkg:src/styles/theme.css:20-83; pkg:src/styles/theme.css:272-323).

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
`MCard` is `bg-surface-container-low` with `shadow-elevation-1` (source: pkg:src/components/MCard.vue:80-104) and a
surface `MToolbar` is `bg-surface-container` (source: pkg:src/components/MToolbar.vue:51-52).

### variant-means-lower-emphasis

`on-surface-variant` is for supporting text and inactive icons; `outline-variant` for decorative dividers and card
outlines, while `outline` marks boundaries that matter, such as a text field (source: https://m3.material.io/styles/color/roles).

### fixed-accents

`primary-fixed`, `primary-fixed-dim`, `on-primary-fixed`, `on-primary-fixed-variant` (and secondary/tertiary) stay the
same in light and dark; `theme.css` does not override them under `.dark` (source: pkg:src/styles/theme.css:36-48;
pkg:src/styles/theme.css:272-323).

### inverse-for-contrast-moments

Inverse roles create a reversed surface (snackbar, plain tooltip, a dark card on a light page)
(source: https://m3.material.io/styles/color/roles).

### semantic-status-colors

M3's scheme has `error` but no success or warning; extra semantic colors are custom colors built with the same tonal
logic (source: https://m3.material.io/styles/color/advanced/define-new-colors). M3UI ships a fixed `success` family
(`success`, `on-success`, `success-container`, `on-success-container`) as a library extension that generated seed
schemes do not touch (source: pkg:src/composables/dynamicColor.ts:30-31; pkg:src/styles/theme.css:55-58;
pkg:src/styles/theme.css:295-298), and `MAlert type="warning"` uses `tertiary-container` (source:
pkg:src/components/MAlert.vue:45-49). There is no `warning` and no `info` role.

#### Which semantic roles exist (1.10.2)

| Role family | In `theme.css` | Regenerated by `generateScheme` / `setSeed` / `MScheme` | Notes |
|---|---|---|---|
| `error`, `on-error`, `error-container`, `on-error-container` | yes, light and `.dark` | yes (in `schemeRoles`) | The only M3 status role |
| `success`, `on-success`, `success-container`, `on-success-container` | yes, light and `.dark` (#2e7d32 / #81c784 key) | no: a fixed green in every palette and seed | Library extension |
| `warning*` | no | no | `MAlert type="warning"` paints `tertiary-container` |
| `info*` | no | no | `MAlert type="info"` paints `primary-container`; `MSnackbar` info paints `secondary-container` |

(source: pkg:src/styles/theme.css:50-58; pkg:src/styles/theme.css:290-298; pkg:src/composables/dynamicColor.ts:30-47; pkg:src/components/MAlert.vue:34-55; pkg:src/components/MSnackbar.vue:50-60)

Components do not agree on how they paint a status. `MAlert` uses theme roles (`success-container`, `tertiary-container`,
`primary-container`, `error-container`) (source: pkg:src/components/MAlert.vue:34-55). `MChip` accepts tones `neutral`,
`primary`, `success`, `error`, `tertiary` and `secondary` (no `warning`) (source: pkg:src/components/MChip.vue:20; pkg:src/components/MChip.vue:96-103).
`MStatCard` takes `color` of `primary`, `secondary`, `tertiary`, `error` or `success` (source: pkg:src/components/MStatCard.vue:23).
`MSnackbar` (toasts) paints its `success` and `warning` variants with fixed green and amber hex values, so they ignore the
theme and the `success` role, while `info` and `error` use roles (source: pkg:src/components/MSnackbar.vue:50-88).

#### Recipe: add a `warning` role (checked)

A new role is four CSS variables in light and four in dark, mapped to Tailwind with `@theme`. Put it in your own
stylesheet after the library's theme (source: pkg:src/styles/theme.css:16; pkg:src/styles/theme.css:272-323):

```css
/* assets/main.css (Nuxt) or src/style.css (Vue + Vite) */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';

/* Tones 40/100/90/10 of an amber key color; contrast checked: 6.45:1, 13.26:1 */
@theme {
  --color-warning: #7a5900;
  --color-on-warning: #ffffff;
  --color-warning-container: #ffdf9f;
  --color-on-warning-container: #261a00;
}

/* Tones 80/20/30/90; checked 7.69:1 and 7.30:1. `.dark` is the class `useTheme()` puts on <html> */
.dark {
  --color-warning: #f0bf48;
  --color-on-warning: #402d00;
  --color-warning-container: #5c4200;
  --color-on-warning-container: #ffdf9f;
}
```

```vue
<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-start gap-3 rounded-md bg-warning-container p-4 text-on-warning-container" role="status">
    <MIcon name="warning" class="text-warning" />
    <p class="text-body-medium">Zapas poniżej minimum: zamów dostawę.</p>
  </div>
</template>
```

What was checked with Tailwind 4.3.5 (`compile()` of exactly this CSS plus `@tailwind utilities`, then `build()` of the
candidates): `bg-warning-container`, `text-on-warning-container`, `text-warning`, `border-warning`, `ring-warning`,
`bg-warning/50` and `dark:bg-warning` all generate, reading `var(--color-warning*)` (the same mechanism as every
library role, source: pkg:src/styles/theme.css:16-79). Behaviour of the role:

- **Palettes and seeds do not touch it.** `[data-palette='…']` blocks and `schemeToCss` only set the roles in `schemeRoles`, so `warning` stays the same amber in every palette, contrast level, `MScheme` subtree and generated seed. Check its contrast against each palette's `surface` yourself (source: pkg:src/composables/dynamicColor.ts:31-47; pkg:src/composables/dynamicColor.ts:81-85).
- **Dark mode comes only from your `.dark` block.** Without it the light amber is used in dark mode. Inside an `MScheme` the scheme's roles follow the page's light/dark state, but a custom role still follows the `dark` class of `<html>` only (source: pkg:src/components/MScheme.vue:5-16; pkg:src/components/MScheme.vue:133-139).
- **Unused theme variables are dropped.** Tailwind v4 emits an `@theme` variable only if a utility or `var()` in the scanned CSS uses it, so `var(--color-on-warning)` written in plain CSS and used nowhere else is missing from `:root`. Use `@theme static { … }` to always emit all four (checked); the `.dark` block is plain CSS and is always emitted.
- **No fade on a theme switch in Chromium and WebKit.** The switch animates only a fixed list of tokens (`primary`, `secondary`, `tertiary`, `error`, `success` families, surfaces, fixed roles), and it turns component transitions off while it runs, so `warning*` flips at once while everything else fades over 250 ms. Firefox fades per element and does fade it (source: pkg:src/composables/_themeTransition.ts:12-19; pkg:src/composables/_themeTransition.ts:28-30; pkg:src/composables/_themeTransition.ts:48-66).
- **JavaScript reads it like any role:** `useThemeTokens(['warning'] as const)` returns `colors.value.warning` (it reads `--color-<name>` for any name) (source: pkg:src/composables/useThemeTokens.ts:59-63).
- **Components do not know it.** `MAlert type="warning"` stays tertiary, `MChip tone="warning"` is not a named tone, so it is taken as a CSS color string and renders with an invalid color, and `MSnackbar`/`useToast().warning()` keep their fixed amber. Build the banner from role classes as above, or give `MChip` a literal six-digit hex tone: it appends `22` to the string to make the fill, so `var(--color-warning)` and short hex or `oklch()` break it (source: pkg:src/components/MChip.vue:65-76; pkg:src/components/MChip.vue:89-91).

## In M3UI

- Tokens: 52 color roles in `api.json theme.colors`, each a `--color-<role>` variable and Tailwind utilities
  (`bg-`, `text-`, `border-`, `ring-`, `fill-`, `stroke-`, `divide-`, opacity modifiers like `bg-on-surface/10`).
- Props that take a role: `MButton.color`, `MIconButton.color`, `MIconButton.contentColor`, `MButton.contentColor`,
  `MChip.tone`, `MProgressBar.color`, `MText.color` (role list), `MToolbar.color`, `MAppBar.color`.
- For values JS needs (canvas, chart datasets, MapLibre paint), read the live role with `useThemeTokens(['primary'])`
  instead of hard-coding a color.
- Scope a different scheme to one subtree with `MScheme` (see dynamic-color-and-palettes).

## Application guide

- **Touch / mobile flows**: never rely on color alone for status feedback. Pair status color with an icon and clear text: success = `bg-success-container text-on-success-container` + `check_circle`; error = `bg-error-container text-on-error-container` + `error`. Keep the main CTA on `primary` so it stands out as the single strongest accent.
- **High-emphasis hero cards**: use `bg-inverse-surface text-inverse-on-surface` with `text-inverse-primary` for actions, or wrap a subtree in `MScheme` with a dedicated palette/seed if nested components must recolor.
- **Dense dashboards / admin views**: put tables on `surface`, toolbars and filters on `surface-container`, side panels on `surface-container-low`, and dividers on `outline-variant`. Use `tertiary` sparingly for attention states and `error` only for failures.
- Custom brand colors belong in a palette or `seed` (see dynamic-color-and-palettes), not as ad-hoc hex classes in templates.

## Pitfalls

- Hex values or Tailwind palette classes (`text-red-600`) bypass themes and contrast tokens.
- `success*` is not regenerated by `setSeed`/`MScheme`: on a strongly colored seed it may clash; check contrast.
- `MAlert` warning = tertiary: if the palette's tertiary is calm (e.g. blue-ish), warnings may not read as warnings;
  add an explicit icon and wording, or add your own `warning` role (recipe above).
- `bg-warning`, `text-on-warning-container` and similar classes do nothing until you define `--color-warning*` inside `@theme`: Tailwind generates a utility only for a variable declared there, not for one set in `:root` or `.dark` alone (inferred from source: pkg:src/styles/theme.css:16).
- `MSnackbar` / `useToast().success()` do not use the `success` role: they paint fixed green hex values, while `MAlert`, `MChip` and `MStatCard` use `success-container` (source: pkg:src/components/MSnackbar.vue:61-69; pkg:src/components/MAlert.vue:40-44).
- `MAlert type="info"` is `primary-container`, not `secondary-container` like the info toast (source: pkg:src/components/MAlert.vue:35-39; pkg:src/components/MSnackbar.vue:51-60).
- `on-*-container` text on a plain `surface` is not a valid pair; use `on-surface` or the accent role itself.
