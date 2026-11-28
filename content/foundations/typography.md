---
id: typography
group: foundations
title: "Typography and the type scale"
titlePl: "Typografia i skala pisma"
summary: "Use the 15 baseline type styles (display, headline, title, body, label × large/medium/small) for hierarchy and the 15 emphasized styles for selection, key actions and editorial moments; M3UI ships both as text-* utilities."
summaryPl: "Hierarchię buduj 15 stylami bazowymi (display, headline, title, body, label × large/medium/small), a 15 stylów emphasized stosuj do zaznaczeń, kluczowych akcji i akcentów redakcyjnych; M3UI ma oba zestawy jako klasy text-*."
keywords: [typography, type scale, font, text style, headline, title, body, label, emphasized, typografia, skala pisma, czcionka, nagłówek, tekst, etykieta, pogrubienie]
principles:
  - id: five-roles
    statement: "Map text to its role: display for short hero numbers or words, headline for screen and section titles, title for medium-emphasis headings in components, body for reading text, label for UI text in buttons, chips and tabs."
    statementPl: "Dopasuj tekst do roli: display dla krótkich, dużych liczb lub słów, headline dla tytułów ekranu i sekcji, title dla nagłówków w komponentach, body dla tekstu do czytania, label dla tekstu interfejsu w przyciskach, chipach i zakładkach."
    url: "https://m3.material.io/styles/typography/applying-type"
    mechanisms:
      - kind: token
        ref: "text-headline-small"
        note: "Each style is a --text-<style> variable with its own line height; Tailwind exposes text-<style>."
      - kind: component
        ref: "MText"
        note: "variant (15 baseline styles) with a semantic tag chosen automatically (h1-h3 for display/headline, p for title/body, span for label)."
      - kind: component
        ref: "MTitle"
        note: "Heading wrapper: size large|medium|small maps to headline-large/medium/small at medium weight."
    gap: null
  - id: emphasized-for-emphasis
    statement: "Emphasized styles have the same size as their baseline twin but a heavier weight; use them for selected states, unread items, primary actions and headlines, alongside baseline styles, not instead of them."
    statementPl: "Style emphasized mają rozmiar bliźniaczego stylu bazowego, ale większą grubość; używaj ich dla zaznaczeń, nieprzeczytanych elementów, głównych akcji i nagłówków, obok stylów bazowych, a nie zamiast nich."
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: token
        ref: "text-title-medium-emphasized"
        note: "All 15 *-emphasized tokens exist with font-weight (500 or 700) and letter-spacing baked into the utility."
    gap: "gaps.md#mtext-emphasized-variant"
  - id: components-default-baseline
    statement: "Material components use baseline styles by default; switch a component's text to emphasized deliberately where it signals importance."
    statementPl: "Komponenty Material domyślnie używają stylów bazowych; tekst komponentu przełączaj na emphasized świadomie, tam gdzie sygnalizuje ważność."
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: class
        ref: "text-label-large-emphasized"
        note: "No component prop selects emphasized type; add the utility to slot content (e.g. a list item title slot) or your own markup."
    gap: "gaps.md#mtext-emphasized-variant"
  - id: limited-styles-per-screen
    statement: "Use few styles per screen and let size, weight and color build the hierarchy; too many sizes blur it."
    statementPl: "Na jednym ekranie używaj niewielu stylów; hierarchię budują rozmiar, grubość i kolor, a nadmiar rozmiarów ją zaciera."
    url: "https://m3.material.io/styles/typography/applying-type"
    mechanisms:
      - kind: prop
        ref: "MText.weight"
        note: "regular | medium | bold override when a style must be lighter or heavier without changing size."
      - kind: prop
        ref: "MText.color"
        note: "on-surface, on-surface-variant, primary, secondary, tertiary, error, inherit."
    gap: null
  - id: legible-contrast
    statement: "Body and label text need at least 4.5:1 contrast with the background, large text at least 3:1."
    statementPl: "Tekst body i label wymaga kontrastu co najmniej 4,5:1 z tłem, duży tekst co najmniej 3:1."
    url: "https://m3.material.io/styles/typography/applying-type"
    mechanisms:
      - kind: token
        ref: "text-on-surface-variant"
        note: "Role pairs are generated to meet contrast; keep text on its on-role."
    gap: null
  - id: brand-and-plain-typefaces
    statement: "A type scale can use a brand typeface for display and headline styles and a plain typeface for title, body and label."
    statementPl: "Skala pisma może używać kroju markowego dla display i headline oraz zwykłego kroju dla title, body i label."
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: css-var
        ref: "--font-sans"
        note: "Single text typeface for every component (default Roboto, system-ui fallback); --font-mono for code."
    gap: "gaps.md#brand-typeface-token"
  - id: truncate-with-care
    statement: "Prefer wrapping to truncation for meaningful text; when space forces truncation, keep the full text reachable."
    statementPl: "Zamiast ucinać ważny tekst, zawijaj go; gdy brak miejsca wymusza ucięcie, pełny tekst musi być osiągalny."
    url: "https://m3.material.io/styles/typography/applying-type"
    mechanisms:
      - kind: prop
        ref: "MText.truncate"
        note: "Ellipsis on overflow; pair with a v-tooltip or title for the full text."
      - kind: prop
        ref: "MText.lines"
        note: "Line clamp 1-6."
      - kind: directive
        ref: "vTooltip"
        note: "Shows the full value on hover, focus and long press."
    gap: null
tokens:
  - token: display-large
    group: typescale
    use: "One big number or word as the hero of a screen"
    usePl: "Jedna duża liczba lub słowo jako bohater ekranu"
  - token: display-small
    group: typescale
    use: "Large KPI number on a stat card"
    usePl: "Duża liczba wskaźnika na karcie statystyki"
  - token: headline-medium
    group: typescale
    use: "Screen title on a phone"
    usePl: "Tytuł ekranu na telefonie"
  - token: headline-small
    group: typescale
    use: "Section title, dialog title"
    usePl: "Tytuł sekcji, tytuł dialogu"
  - token: title-large
    group: typescale
    use: "Top app bar title, card title with emphasis"
    usePl: "Tytuł górnego paska, wyraźny tytuł karty"
  - token: title-medium
    group: typescale
    use: "List item headline, card title"
    usePl: "Tytuł elementu listy, tytuł karty"
  - token: title-small
    group: typescale
    use: "Small heading inside a component, table group heading"
    usePl: "Mały nagłówek w komponencie, nagłówek grupy w tabeli"
  - token: body-large
    group: typescale
    use: "Default reading text on phones (body default in theme.css)"
    usePl: "Domyślny tekst do czytania na telefonie (domyślny dla body w theme.css)"
  - token: body-medium
    group: typescale
    use: "Supporting text, table cells in a dense panel"
    usePl: "Tekst pomocniczy, komórki tabeli w gęstym panelu"
  - token: body-small
    group: typescale
    use: "Captions, timestamps, helper text under fields"
    usePl: "Podpisy, znaczniki czasu, tekst pomocy pod polem"
  - token: label-large
    group: typescale
    use: "Button and tab labels"
    usePl: "Etykiety przycisków i zakładek"
  - token: label-medium
    group: typescale
    use: "Chip labels, navigation bar labels"
    usePl: "Etykiety chipów i dolnej nawigacji"
  - token: label-small
    group: typescale
    use: "Badges, tiny metadata"
    usePl: "Plakietki, drobne metadane"
  - token: title-medium-emphasized
    group: typescale
    use: "Selected or unread list item headline"
    usePl: "Tytuł wybranego lub nieprzeczytanego elementu listy"
  - token: headline-small-emphasized
    group: typescale
    use: "Editorial headline that must lead the screen"
    usePl: "Nagłówek redakcyjny, który ma prowadzić ekran"
  - token: label-large-emphasized
    group: typescale
    use: "Label of the primary action"
    usePl: "Etykieta głównej akcji"
  - token: display-small-emphasized
    group: typescale
    use: "Hero count that should dominate (e.g. items left to pick)"
    usePl: "Dominująca liczba (np. sztuk do zebrania)"
sources:
  - "https://m3.material.io/styles/typography/applying-type"
  - "https://m3.material.io/styles/typography/type-scale-tokens"
  - "https://github.com/material-components/material-web/blob/875a8b6b8827de2efdd51fc0c387c90b9954404a/tokens/versions/latest/sass/_md-sys-typescale.scss"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "pkg:src/styles/theme.css:11-12"
  - "pkg:src/styles/theme.css:127-223"
  - "pkg:src/styles/theme.css:298-300"
  - "pkg:src/components/MText.vue:9-37"
  - "pkg:src/components/MText.vue:39-74"
  - "pkg:README.md:69-86"
  - "packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:327"
  - "pkg:src/components/MButton.vue"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3 has one type scale with two sets: **15 baseline** styles and **15 emphasized** styles, from Display Large down to
Label Small; emphasized styles came with M3 Expressive, keep the size and raise the weight
(source: https://m3.material.io/styles/typography/type-scale-tokens). M3UI defines all 30 as `--text-*` theme
variables, so `text-title-medium` or `text-title-medium-emphasized` set size, line height and (for emphasized)
weight and tracking in one class (source: pkg:src/styles/theme.css:127-223).

## Principles

### five-roles

Display, headline, title, body and label each have a job (source: https://m3.material.io/styles/typography/applying-type).
`MText` renders the 15 baseline styles with a semantic tag picked from the role (source: pkg:src/components/MText.vue:9-74);
`body` defaults to `text-body-large` (source: pkg:src/styles/theme.css:298-300).

### emphasized-for-emphasis

Use emphasized styles for selection, actions, headlines and editorial treatments, together with baseline styles
(source: https://m3.material.io/styles/typography/type-scale-tokens; https://m3.material.io/blog/building-with-m3-expressive).
M3UI's emphasized tokens carry `--font-weight` 500 (display, headline, title-large, body) or 700 (title-medium/small,
label) and their own letter spacing (source: pkg:src/styles/theme.css:163-223).

### components-default-baseline

Material components do not use emphasized styles by default; you swap the token where it signals importance
(source: https://m3.material.io/styles/typography/type-scale-tokens). In M3UI `MText.variant` only lists the 15 baseline
styles (source: pkg:src/components/MText.vue:9-14), so emphasized type is applied with the utility class.

### limited-styles-per-screen

Hierarchy comes from a few distinct styles plus weight and color (source: https://m3.material.io/styles/typography/applying-type).

### legible-contrast

4.5:1 for small text, 3:1 for large text (source: https://m3.material.io/styles/typography/applying-type).

### brand-and-plain-typefaces

M3 lets display and headline use a **brand** typeface and body and label a **plain** one; Roboto is the default
for both (source: https://m3.material.io/styles/typography/type-scale-tokens). M3UI has
one text font token, `--font-sans`, plus `--font-mono` (source: pkg:src/styles/theme.css:11-12); override it after
importing the theme and load the font yourself (source: pkg:README.md:69-86).

### truncate-with-care

Prefer wrapping; when truncating, keep the full value reachable
(source: https://m3.material.io/styles/typography/applying-type). `MText` has `truncate` and `lines` (1-6).

## In M3UI

- Utilities: `text-{display,headline,title,body,label}-{large,medium,small}` and the same with `-emphasized`.
- Baseline tokens in `theme.css` set size and line height only; weight comes from components (e.g. `MButton` adds
  `font-medium`) or from `MText.weight` (inferred from source: pkg:src/styles/theme.css:127-161).
- `MTitle` (headline sizes, medium weight) and `MSubtitle` (body sizes, `on-surface-variant`) are thin wrappers of `MText`.
- Button sizes pick their label style per tier: xs/sm `label-large`, md `title-medium`, lg `headline-small`,
  xl `headline-large` (source: pkg:src/components/MButton.vue:139-143).

## In Packio

- Packio's spec names DM Sans for text and Manrope for headings (source: packio:docs/PACKIO_WMS_PRODUCT_SPEC.md:327).
  M3UI has one `--font-sans`: set it to DM Sans and apply Manrope only to your own headings with a class of your own
  in `main.css` (there is no heading font token).
- **Warehouse phone**: the number the worker acts on (quantity left, `X z Y`) can be `text-display-small-emphasized`;
  the product name `text-title-medium`; codes (EAN, SKU, location) `text-body-medium` with `font-mono` if they must
  align. Keep body text at `body-large` for reading at arm's length.
- **Admin panel**: `text-body-medium` in tables, `text-title-small` for column groups, `text-headline-small` for page
  titles; emphasized only for unread/urgent rows and the page's primary action label.
- Base status names must be shown exactly as in Base (CLAUDE.md); with `MText truncate` add `v-tooltip` with the full name.

## Pitfalls

- `MText variant="title-medium-emphasized"` is not a valid value (check_template flags it). Adding
  `class="text-title-medium-emphasized"` to an `MText` would compete with its own `text-<variant>` class; use a plain
  element (`<p class="text-title-medium-emphasized">`) instead.
- Emphasized everywhere is just bold text: hierarchy disappears.
- Baseline `title-medium`, `title-small` and `label-*` use weight 500 in M3 (source:
  https://github.com/material-components/material-web/blob/875a8b6b8827de2efdd51fc0c387c90b9954404a/tokens/versions/latest/sass/_md-sys-typescale.scss).
  M3UI's baseline tokens set no weight, so plain `text-label-large` renders at the inherited weight; add `font-medium`
  (inferred from source: pkg:src/styles/theme.css:142-161).
- Roboto is not bundled; without loading it text falls back to `system-ui` (source: pkg:README.md:69).
