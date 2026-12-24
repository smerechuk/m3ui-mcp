---
id: typography
group: foundations
title: "Typography and the type scale"
summary: "Use the 15 baseline type styles (display, headline, title, body, label × large/medium/small) for hierarchy and the 15 emphasized styles for selection, key actions and editorial moments; M3UI ships both as text-* utilities."
keywords: [typography, type scale, font, text style, headline, title, body, label, emphasized]
principles:
  - id: five-roles
    statement: "Map text to its role: display for short hero numbers or words, headline for screen and section titles, title for medium-emphasis headings in components, body for reading text, label for UI text in buttons, chips and tabs."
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
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: token
        ref: "text-title-medium-emphasized"
        note: "All 15 *-emphasized tokens exist with font-weight (500 or 700) and letter-spacing baked into the utility."
      - kind: prop
        ref: "MText.variant"
        note: "Accepts the -emphasized twins since 1.11.0 (variant='title-medium-emphasized')."
    gap: null
  - id: components-default-baseline
    statement: "Material components use baseline styles by default; switch a component's text to emphasized deliberately where it signals importance."
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: class
        ref: "text-label-large-emphasized"
        note: "Other components have no prop for emphasized type; add the utility to slot content (e.g. a list item title slot), or use MText with an -emphasized variant."
    gap: null
  - id: limited-styles-per-screen
    statement: "Use few styles per screen and let size, weight and color build the hierarchy; too many sizes blur it."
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
    url: "https://m3.material.io/styles/typography/applying-type"
    mechanisms:
      - kind: token
        ref: "text-on-surface-variant"
        note: "Role pairs are generated to meet contrast; keep text on its on-role."
    gap: null
  - id: brand-and-plain-typefaces
    statement: "A type scale can use a brand typeface for display and headline styles and a plain typeface for title, body and label."
    url: "https://m3.material.io/styles/typography/type-scale-tokens"
    mechanisms:
      - kind: css-var
        ref: "--font-sans"
        note: "Plain typeface for title, body and label (default Roboto, system-ui fallback); --font-mono for code."
      - kind: css-var
        ref: "--font-brand"
        note: "Brand typeface for display and headline styles since 1.11.0; defaults to var(--font-sans)."
    gap: null
  - id: truncate-with-care
    statement: "Prefer wrapping to truncation for meaningful text; when space forces truncation, keep the full text reachable."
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
  - token: display-small
    group: typescale
    use: "Large KPI number on a stat card"
  - token: headline-medium
    group: typescale
    use: "Screen title on a phone"
  - token: headline-small
    group: typescale
    use: "Section title, dialog title"
  - token: title-large
    group: typescale
    use: "Top app bar title, card title with emphasis, a price or total next to body text (title-large-emphasized to stress it)"
  - token: title-medium
    group: typescale
    use: "List item headline, card title"
  - token: title-small
    group: typescale
    use: "Small heading inside a component, table group heading"
  - token: body-large
    group: typescale
    use: "Default reading text on phones (body default in theme.css)"
  - token: body-medium
    group: typescale
    use: "Supporting text, table cells in a dense panel"
  - token: body-small
    group: typescale
    use: "Captions, timestamps, helper text under fields"
  - token: label-large
    group: typescale
    use: "Button and tab labels"
  - token: label-medium
    group: typescale
    use: "Chip labels, navigation bar labels"
  - token: label-small
    group: typescale
    use: "Badges, tiny metadata"
  - token: title-medium-emphasized
    group: typescale
    use: "Selected or unread list item headline"
  - token: headline-small-emphasized
    group: typescale
    use: "Editorial headline that must lead the screen"
  - token: label-large-emphasized
    group: typescale
    use: "Label of the primary action"
  - token: display-small-emphasized
    group: typescale
    use: "Hero count that should dominate (e.g. items left to pick)"
sources:
  - "https://m3.material.io/styles/typography/applying-type"
  - "https://m3.material.io/styles/typography/type-scale-tokens"
  - "https://github.com/material-components/material-web/blob/875a8b6b8827de2efdd51fc0c387c90b9954404a/tokens/versions/latest/sass/_md-sys-typescale.scss"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "pkg:src/styles/theme.css:17-18"
  - "pkg:src/styles/theme.css:172-300"
  - "pkg:src/styles/theme.css:440-442"
  - "pkg:src/components/MText.vue:10-40"
  - "pkg:src/components/MText.vue:42-93"
  - "pkg:README.md:77-109"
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
weight and tracking in one class (source: pkg:src/styles/theme.css:172-300).

## Principles

### five-roles

Display, headline, title, body and label each have a job (source: https://m3.material.io/styles/typography/applying-type).
`MText` renders the 15 baseline styles, and since 1.11.0 their 15 `-emphasized` twins, with a semantic tag picked from the role (source: pkg:src/components/MText.vue:10-93);
`body` defaults to `text-body-large` (source: pkg:src/styles/theme.css:440-442).

### emphasized-for-emphasis

Use emphasized styles for selection, actions, headlines and editorial treatments, together with baseline styles
(source: https://m3.material.io/styles/typography/type-scale-tokens; https://m3.material.io/blog/building-with-m3-expressive).
M3UI's emphasized tokens carry `--font-weight` 500 (display, headline, title-large, body) or 700 (title-medium/small,
label) and their own letter spacing (source: pkg:src/styles/theme.css:240-300).

### components-default-baseline

Material components do not use emphasized styles by default; you swap the token where it signals importance
(source: https://m3.material.io/styles/typography/type-scale-tokens). In M3UI `MText.variant` accepts the 15 baseline
styles and, since 1.11.0, their `-emphasized` twins (source: pkg:src/components/MText.vue:16-21); other components take
emphasized type through the utility class on slot content.

### limited-styles-per-screen

Hierarchy comes from a few distinct styles plus weight and color (source: https://m3.material.io/styles/typography/applying-type).

### legible-contrast

4.5:1 for small text, 3:1 for large text (source: https://m3.material.io/styles/typography/applying-type).

### brand-and-plain-typefaces

M3 lets display and headline use a **brand** typeface and body and label a **plain** one; Roboto is the default
for both (source: https://m3.material.io/styles/typography/type-scale-tokens). M3UI has `--font-sans` (plain),
`--font-mono` and, since 1.11.0, `--font-brand`, which the display and headline utilities (baseline and emphasized) use
and which defaults to `--font-sans` (source: pkg:src/styles/theme.css:17-21; pkg:src/styles/theme.css:463-493). The rule
is in the components layer, so a `font-sans` or `font-mono` utility on the same element still wins. Override the tokens
after importing the theme and load the fonts yourself (source: pkg:README.md:94-109).

### truncate-with-care

Prefer wrapping; when truncating, keep the full value reachable
(source: https://m3.material.io/styles/typography/applying-type). `MText` has `truncate` and `lines` (1-6).

## In M3UI

- Utilities: `text-{display,headline,title,body,label}-{large,medium,small}` and the same with `-emphasized`.
- Baseline tokens in `theme.css` set size and line height only; weight comes from components (e.g. `MButton` adds
  `font-medium`) or from `MText.weight` (inferred from source: pkg:src/styles/theme.css:172-236).
- `MTitle` (headline sizes, medium weight) and `MSubtitle` (body sizes, `on-surface-variant`) are thin wrappers of `MText`.
- Button sizes pick their label style per tier: xs/sm `label-large`, md `title-medium`, lg `headline-small`,
  xl `headline-large` (source: pkg:src/components/MButton.vue:218-222).

## Application guide

- Custom brand & heading fonts: set `--font-sans` to the body typeface and `--font-brand` to the heading typeface in CSS (after the theme import); display and headline styles pick up the brand one.
- **Mobile / focused workflows**: make the primary metric or active figure `text-display-small-emphasized`, item titles `text-title-medium`, and codes/SKUs/identifiers `text-body-medium font-mono`. Keep body text at `body-large` for comfortable scanning.
- **Dense dashboards / admin views**: `text-body-medium` in tables, `text-title-small` for column groups, `text-headline-small` for page titles; reserve emphasized styles for unread/urgent items and key totals.
- Keep canonical identifiers/statuses untruncated where possible; when `MText truncate` is used, pair it with `v-tooltip` showing the full string.

## Pitfalls

- Adding `class="text-title-medium-emphasized"` to an `MText` competes with its own `text-<variant>` class; use
  `variant="title-medium-emphasized"` (1.11.0) instead.
- Emphasized everywhere is just bold text: hierarchy disappears.
- Baseline `title-medium`, `title-small` and `label-*` use weight 500 in M3 (source:
  https://github.com/material-components/material-web/blob/875a8b6b8827de2efdd51fc0c387c90b9954404a/tokens/versions/latest/sass/_md-sys-typescale.scss).
  M3UI's baseline tokens set no weight, so plain `text-label-large` renders at the inherited weight; add `font-medium`
  (inferred from source: pkg:src/styles/theme.css:201-236).
- Roboto is not bundled; without loading it text falls back to `system-ui` (source: pkg:README.md:77).
