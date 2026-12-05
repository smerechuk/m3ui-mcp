---
id: icons
group: foundations
title: "Icons: Material Symbols, fill and accessible names"
summary: "M3 icons are the Material Symbols variable font (24dp default, fill for the selected state, icon plus label for clarity); M3UI renders them with MIcon (name, size, filled, label) and loads the font from you, not from the package."
keywords: [icon, icons, material symbols, symbols, fill, filled, outlined, font, aria-label, decorative]
principles:
  - id: variable-font-axes
    statement: "Icons are one variable font with four axes (weight, fill, grade, optical size); tune the axes instead of mixing icon sets, so icons match the text weight and stay crisp at every size."
    url: "https://m3.material.io/styles/icons/applying-icons"
    mechanisms:
      - kind: component
        ref: "MIcon"
        note: "Renders the glyph name as a ligature in the material-symbols-outlined class; size, filled (FILL axis) and, since 1.11.0, weight, grade and opticalSize props for the other axes."
      - kind: css-var
        ref: "--font-sans"
        note: "Text typeface token; the icon font itself is the .material-symbols-outlined rule in theme.css, which you can extend with font-variation-settings for app-wide axes."
    gap: null
  - id: default-size-24
    statement: "The standard icon is 24dp; other sizes follow the component that holds it (20 in small buttons, 32 and 40 in the large Expressive buttons)."
    url: "https://m3.material.io/styles/icons/designing-icons"
    mechanisms:
      - kind: prop
        ref: "MIcon.size"
        note: "Pixels, default 24."
      - kind: prop
        ref: "MButton.size"
        note: "Icon size follows the tier: xs/sm 20, md 24, lg 32, xl 40."
    gap: null
  - id: fill-means-selected
    statement: "Show the unselected state with an outlined icon and the selected state with a filled one (navigation destinations, toggle buttons); if a glyph has no filled form, increase its weight instead."
    url: "https://m3.material.io/components/navigation-bar/accessibility"
    mechanisms:
      - kind: prop
        ref: "MIcon.filled"
        note: "Sets font-variation-settings 'FILL' 1."
      - kind: prop
        ref: "MIconButton.checked"
        note: "A toggle icon button draws the icon filled while checked (iconFilled forces it); checkedIcon swaps the glyph."
      - kind: prop
        ref: "MButton.iconFilled"
        note: "Filled glyph inside a button."
    gap: null
  - id: icon-needs-clear-meaning
    statement: "An icon-only control must use a symbol whose meaning is obvious; otherwise add a text label, and on web show a tooltip that names the action."
    url: "https://m3.material.io/components/icon-buttons/overview"
    mechanisms:
      - kind: prop
        ref: "MIconButton.label"
        note: "Becomes the aria-label; it does not show a visible tooltip, wrap the button in MTooltip for one."
      - kind: component
        ref: "MTooltip"
        note: "Hover and keyboard focus label after 600ms (delay)."
      - kind: directive
        ref: "vTooltip"
        note: "Text-only tooltip for any element."
    gap: null
  - id: accessible-name-or-decoration
    statement: "Every icon either carries a content description or is decorative; never leave the glyph name to be read out."
    url: "https://m3.material.io/blog/material-3-compose-1-1"
    mechanisms:
      - kind: prop
        ref: "MIcon.label"
        note: "With label the span is role=img with that aria-label; without it aria-hidden=true, so the ligature text (e.g. arrow_drop_down) is not read."
    gap: null
  - id: icon-target-48
    statement: "A 24dp symbol gets a 48dp interactive target by default (40dp for a 20dp symbol on dense, pointer-first layouts)."
    url: "https://m3.material.io/styles/icons/applying-icons"
    mechanisms:
      - kind: prop
        ref: "MIconButton.size"
        note: "xs 32, sm 40, md 56, lg 96, xl 136, or a pixel number; there is no invisible 48px expansion around the 40px size, so choose md or add padding on touch screens."
    gap: "gaps.md#touch-target-48"
tokens: []
sources:
  - "https://m3.material.io/styles/icons/applying-icons"
  - "https://m3.material.io/styles/icons/designing-icons"
  - "https://m3.material.io/styles/icons/overview"
  - "https://m3.material.io/components/icon-buttons/overview"
  - "https://m3.material.io/components/navigation-bar/accessibility"
  - "https://m3.material.io/components/buttons/guidelines"
  - "https://m3.material.io/blog/material-3-compose-1-1"
  - "pkg:src/components/MIcon.vue:1-55"
  - "pkg:src/components/MIconButton.vue:38"
  - "pkg:src/components/MIconButton.vue:126-138"
  - "pkg:src/components/MIconButton.vue:256"
  - "pkg:src/components/MTopAppBar.vue:250-255"
  - "pkg:src/components/MButton.vue:152-156"
  - "pkg:src/styles/theme.css:372-386"
  - "pkg:README.md:33-66"
  - "nuxt:README.md:52"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3 icons are **Material Symbols**, a variable font with four axes: weight, fill, grade and optical size (source:
https://m3.material.io/styles/icons/applying-icons). The standard size is 24dp (source:
https://m3.material.io/styles/icons/designing-icons). M3UI draws every icon through `MIcon`, which writes the glyph name
into a span with the `material-symbols-outlined` class (source: pkg:src/components/MIcon.vue:1-55). The package ships
the CSS rule but **not** the font file: you load `Material Symbols Outlined` and Roboto yourself, from the Google Fonts
CDN or self-hosted with the `material-symbols` package (source: pkg:README.md:33-66; pkg:src/styles/theme.css:372-386).
The Nuxt module has the same requirement (source: nuxt:README.md:52).

## Principles

### variable-font-axes

One font, four axes; tune them instead of mixing sets (source: https://m3.material.io/styles/icons/applying-icons).
`MIcon` exposes `size`, `filled` and, since 1.11.0, `weight` (100-700), `grade` and `opticalSize`, written into
`font-variation-settings` on the glyph (source: pkg:src/components/MIcon.vue:25-44). For one setting across the app,
extend the `.material-symbols-outlined` rule instead (inferred from source: pkg:src/styles/theme.css:372-386). The axes
work only if the font file has them: the CDN URL in the README requests all four (source: pkg:README.md:41).

### default-size-24

24 is the baseline (source: https://m3.material.io/styles/icons/designing-icons); `MButton` picks 20/20/24/32/40 for
xs/sm/md/lg/xl (source: pkg:src/components/MButton.vue:152-156).

### fill-means-selected

Outlined when unselected, filled when selected; heavier weight when no filled glyph exists (source:
https://m3.material.io/components/navigation-bar/accessibility; https://m3.material.io/components/buttons/guidelines).
`MIconButton` with `checked` fills the glyph (source: pkg:src/components/MIconButton.vue:268).

### icon-needs-clear-meaning

Icon buttons need a system icon with a clear meaning and, on web, a tooltip (source:
https://m3.material.io/components/icon-buttons/overview). `MIconButton.label` is only the aria-label, no visible hint
(source: pkg:src/components/MIconButton.vue:17; pkg:src/components/MIconButton.vue:256).

### accessible-name-or-decoration

`MIcon` is decorative by default (`aria-hidden="true"`); with `label` it is `role="img"` (source:
pkg:src/components/MIcon.vue:1-10; pkg:src/components/MIcon.vue:56-58). This matches M3's content description rule
(source: https://m3.material.io/blog/material-3-compose-1-1).

### icon-target-48

M3 wants a 48dp target around a 24dp symbol (source: https://m3.material.io/styles/icons/applying-icons). M3UI's own
code says `MIconButton` does not implement that invisible expansion (source: pkg:src/components/MTopAppBar.vue:250-255),
and `sm` is 40px (source: pkg:src/components/MIconButton.vue:126-128).

## In M3UI

- Pass names as strings: `icon="qr_code_scanner"` on `MButton`, `MIconButton`, `MFab`, list items, tabs.
- Selected state: `<MIconButton icon="star" v-model:checked="starred" label="Follow" />`.
- Search names with `search` (kind "icon"); the names come from Google Fonts metadata.
- Load fonts once (README options A or B) and add `font-display: swap`; without the font the ligature text
  ("qr_code_scanner") flashes on screen.

## Application guide

- **Warehouse phone**: icon-only controls (scan, flash, back, clear) use `MIconButton size="md"` (56px) or a larger
  hit area; pair the primary action with text ("Scan"), because gloved hands and glare make glyph-only actions risky.
- Self-host `material-symbols` and Roboto: warehouse Wi-Fi is unreliable and a CDN miss turns every icon into plain
  text on the scan screen.
- **Admin panel**: dense tables may use 40px icon buttons with `MTooltip`; always give a translated `label`.

## Pitfalls

- A page without the loaded font shows icon names as text; check the network tab on a cold start.
- `filled` on `MIcon` is a one-shot switch, not an animated axis; for animated fill use CSS variation settings yourself.
- `label` on `MIconButton` is not a tooltip; sighted mouse users see nothing without `MTooltip`.
- Icon-only buttons in `size="sm"` are 40px: below the 48dp touch guideline.
