---
id: color
group: foundations
title: "Color roles"
summary: "Pick colors by role (surface, container, on-color pairs, outline) instead of by hue; M3UI exposes every M3 role as a Tailwind utility and a --color-* variable."
keywords: [color, colour, color roles, surface, container, on-color, primary, secondary, tertiary, outline, error, success]
principles:
  - id: roles-not-hues
    statement: "Assign colors by role, never by raw hue: accents (primary, secondary, tertiary) for emphasis, surfaces for large low-emphasis areas, outline for boundaries, error for problems."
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
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-secondary-container"
        note: "Tonal MButton, selected nav indicators and MAlert use container fills with their on-container text."
    gap: null
  - id: surface-container-ladder
    statement: "Express nesting and depth with the five surface-container tones (lowest, low, default, high, highest) instead of shadows; brighter or dimmer surfaces separate regions."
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
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-primary-fixed"
        note: "primary/secondary/tertiary-fixed, -fixed-dim, on-*-fixed, on-*-fixed-variant; theme.css .dark does not override them."
    gap: null
  - id: inverse-for-contrast-moments
    statement: "Inverse roles (inverse-surface, inverse-on-surface, inverse-primary) create a reversed surface for elements that must stand out from the page, such as snackbars."
    url: "https://m3.material.io/styles/color/roles"
    mechanisms:
      - kind: token
        ref: "bg-inverse-surface"
        note: "Pair with text-inverse-on-surface; an action on it uses text-inverse-primary."
    gap: null
  - id: semantic-status-colors
    statement: "M3 defines only error as a status role; success and warning are app-level custom colors that should be generated with the same tonal logic."
    url: "https://m3.material.io/styles/color/advanced/define-new-colors"
    mechanisms:
      - kind: token
        ref: "bg-success-container"
        note: "M3UI adds success*, and since 1.11.0 warning*, as library extensions; a generated scheme harmonizes both with the seed."
      - kind: token
        ref: "bg-warning-container"
        note: "warning, on-warning, warning-container, on-warning-container; MAlert, MResult, MSnackbar, MChip, MStatCard and MKanban use them."
    gap: null
tokens:
  - token: primary
    group: color
    use: "Main accent: filled buttons, active states, key icons, links in running text"
  - token: on-primary
    group: color
    use: "Text and icons on primary"
  - token: primary-container
    group: color
    use: "Prominent fill for a key element (FAB, hero card) on a surface"
  - token: on-primary-container
    group: color
    use: "Text and icons on primary-container"
  - token: secondary-container
    group: color
    use: "Tonal buttons, selected navigation indicator, selected chips"
  - token: on-secondary-container
    group: color
    use: "Text and icons on secondary-container"
  - token: tertiary-container
    group: color
    use: "Contrasting accent fill to balance primary/secondary or flag attention"
  - token: error
    group: color
    use: "Error text, icons and destructive actions"
  - token: error-container
    group: color
    use: "Background of an error banner or field message"
  - token: success-container
    group: color
    use: "Background of a success message (M3UI extension)"
  - token: warning-container
    group: color
    use: "Background of a warning banner or message (M3UI extension since 1.11.0)"
  - token: surface
    group: color
    use: "Page background"
  - token: on-surface
    group: color
    use: "Default text and icons"
  - token: on-surface-variant
    group: color
    use: "Supporting, secondary text and inactive icons"
  - token: surface-container-lowest
    group: color
    use: "Lowest-emphasis container, e.g. a field background on a busy page"
  - token: surface-container-low
    group: color
    use: "Card or sheet background on a surface"
  - token: surface-container
    group: color
    use: "Navigation bar, toolbar, scrolled top app bar"
  - token: surface-container-high
    group: color
    use: "Dialogs, menus, raised panels"
  - token: surface-container-highest
    group: color
    use: "Highest container: filled text field, selected rows on a container"
  - token: surface-dim
    group: color
    use: "Dimmed region that should recede (side rail, background area)"
  - token: outline
    group: color
    use: "Important boundaries: text field outline, focusable borders"
  - token: outline-variant
    group: color
    use: "Decorative dividers and card outlines"
  - token: inverse-surface
    group: color
    use: "Reversed surface: snackbar, tooltip, dark hero card on a light page"
  - token: scrim
    group: color
    use: "Dimming layer behind modal dialogs and sheets"
  - token: secondary
    group: color
    use: "Less prominent accent than primary: filter chips, secondary actions"
  - token: on-secondary
    group: color
    use: "Text and icons on secondary"
  - token: tertiary
    group: color
    use: "Contrasting accent that balances primary and secondary or draws attention to one element"
  - token: on-tertiary
    group: color
    use: "Text and icons on tertiary"
  - token: on-tertiary-container
    group: color
    use: "Text and icons on tertiary-container"
  - token: on-error
    group: color
    use: "Text and icons on error (a filled destructive button)"
  - token: on-error-container
    group: color
    use: "Text and icons on error-container (an error banner or field message)"
  - token: success
    group: color
    use: "Success status color (library extension, not an M3 role): a filled confirmation, a positive value"
  - token: on-success
    group: color
    use: "Text and icons on success"
  - token: on-success-container
    group: color
    use: "Text and icons on success-container (a success banner or message)"
  - token: warning
    group: color
    use: "Warning status color (library extension, not an M3 role): an icon or a filled attention mark"
  - token: on-warning
    group: color
    use: "Text and icons on warning"
  - token: on-warning-container
    group: color
    use: "Text and icons on warning-container (a warning banner or message)"
  - token: primary-fixed
    group: color
    use: "Primary fill with the same tone in light and dark themes"
  - token: primary-fixed-dim
    group: color
    use: "Stronger primary-fixed fill, same in both themes"
  - token: on-primary-fixed
    group: color
    use: "Text and icons on primary-fixed or primary-fixed-dim"
  - token: on-primary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on primary-fixed"
  - token: secondary-fixed
    group: color
    use: "Secondary fill with the same tone in light and dark themes"
  - token: secondary-fixed-dim
    group: color
    use: "Stronger secondary-fixed fill, same in both themes"
  - token: on-secondary-fixed
    group: color
    use: "Text and icons on secondary-fixed or secondary-fixed-dim"
  - token: on-secondary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on secondary-fixed"
  - token: tertiary-fixed
    group: color
    use: "Tertiary fill with the same tone in light and dark themes"
  - token: tertiary-fixed-dim
    group: color
    use: "Stronger tertiary-fixed fill, same in both themes"
  - token: on-tertiary-fixed
    group: color
    use: "Text and icons on tertiary-fixed or tertiary-fixed-dim"
  - token: on-tertiary-fixed-variant
    group: color
    use: "Lower-emphasis text and icons on tertiary-fixed"
  - token: background
    group: color
    use: "Older name for the page background kept for compatibility; prefer surface"
  - token: on-background
    group: color
    use: "Text on background; prefer on-surface"
  - token: surface-variant
    group: color
    use: "Older contrasting surface role; prefer a surface-container tone"
  - token: surface-bright
    group: color
    use: "Brightest surface, stays bright in the dark theme: an area that must stand apart"
  - token: shadow
    group: color
    use: "Color of elevation shadows"
  - token: inverse-on-surface
    group: color
    use: "Text and icons on inverse-surface (snackbar, tooltip)"
  - token: inverse-primary
    group: color
    use: "Action color on inverse-surface (the snackbar's action button)"
sources:
  - "https://m3.material.io/styles/color/roles"
  - "https://m3.material.io/styles/color/advanced/define-new-colors"
  - "pkg:src/styles/theme.css:23-100"
  - "pkg:src/styles/theme.css:306-367"
  - "pkg:src/components/MButton.vue:237-268"
  - "pkg:src/components/MAlert.vue:34-55"
  - "pkg:src/components/MSnackbar.vue:56-93"
  - "pkg:src/components/MChip.vue:21-109"
  - "pkg:src/components/MStatCard.vue:36-53"
  - "pkg:src/components/MScheme.vue:5-22"
  - "pkg:src/composables/_themeTransition.ts:13-71"
  - "pkg:src/composables/useThemeTokens.ts:63-67"
  - "pkg:src/components/MCard.vue:100-150"
  - "pkg:src/components/MToolbar.vue:95-96"
  - "pkg:src/composables/dynamicColor.ts:40"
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
(source: pkg:src/styles/theme.css:23-100; pkg:src/styles/theme.css:306-367).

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
(source: pkg:src/components/MButton.vue:237-268).

### containers-are-fills

`*-container` roles are fills for foreground elements (buttons, chips, cards, banners); they are not meant for text
or icons (source: https://m3.material.io/styles/color/roles).

### surface-container-ladder

M3 replaced shadow-based "surface at +1…+5" with tone-based surface containers. Nest regions by stepping up the ladder
(`surface` → `surface-container-low` → `surface-container` → `-high` → `-highest`) and use `surface-dim` /
`surface-bright` to separate large regions (source: https://m3.material.io/styles/color/roles). In M3UI elevated
`MCard` is `bg-surface-container-low` with `shadow-elevation-1` (source: pkg:src/components/MCard.vue:100-150) and a
surface `MToolbar` is `bg-surface-container` (source: pkg:src/components/MToolbar.vue:95-96).

### variant-means-lower-emphasis

`on-surface-variant` is for supporting text and inactive icons; `outline-variant` for decorative dividers and card
outlines, while `outline` marks boundaries that matter, such as a text field (source: https://m3.material.io/styles/color/roles).

### fixed-accents

`primary-fixed`, `primary-fixed-dim`, `on-primary-fixed`, `on-primary-fixed-variant` (and secondary/tertiary) stay the
same in light and dark; `theme.css` does not override them under `.dark` (source: pkg:src/styles/theme.css:39-51;
pkg:src/styles/theme.css:306-367).

### inverse-for-contrast-moments

Inverse roles create a reversed surface (snackbar, plain tooltip, a dark card on a light page)
(source: https://m3.material.io/styles/color/roles).

### semantic-status-colors

M3's scheme has `error` but no success or warning; extra semantic colors are custom colors built with the same tonal
logic (source: https://m3.material.io/styles/color/advanced/define-new-colors). M3UI ships two such families as library
extensions: `success` (green) and, since 1.11.0, `warning` (amber), each as `<name>`, `on-<name>`, `<name>-container`
and `on-<name>-container`, light and dark in `theme.css` (source: pkg:src/styles/theme.css:58-68;
pkg:src/styles/theme.css:329-337). A generated scheme (`generateScheme`, `setSeed`, `MScheme`, `schemeToCss`) adds
both families as M3 custom colors harmonized with the seed, as Android does (source:
pkg:src/composables/dynamicColor.ts:36-39; pkg:src/composables/dynamicColor.ts:86-106). There is no `info` role.

#### Which semantic roles exist (1.11.0)

| Role family | In `theme.css` | From a generated scheme (`setSeed`, `MScheme`, `schemeToCss`) | Ready-made palettes (`data-palette`) |
|---|---|---|---|
| `error*` | yes, light and `.dark` | yes (in `schemeRoles`) | yes |
| `success*` | yes (#2e7d32 base) | yes, harmonized with the seed | no: the `theme.css` green |
| `warning*` | yes (#ffb300 base, tone 40 `#7e5700`) | yes, harmonized with the seed | no: the `theme.css` amber |
| `info*` | no | no | no |

(source: pkg:src/styles/theme.css:58-68; pkg:src/styles/theme.css:329-337; pkg:src/composables/dynamicColor.ts:86-106)

Components paint statuses with these roles: `MAlert` (`warning-container`, `success-container`, `error-container`, and
`primary-container` for `info`), `MResult type="warning"`, `MSnackbar` and `useToast` (success and warning containers;
`info` stays `secondary-container`), `MChip` (`tone` `warning` is a named tone), `MStatCard` and `MKanban` columns
(`color="warning"`) (source: pkg:src/components/MAlert.vue:34-55; pkg:src/components/MSnackbar.vue:56-93;
pkg:src/components/MChip.vue:21; pkg:src/components/MChip.vue:103; pkg:src/components/MStatCard.vue:36;
lib@cdd6293:CHANGELOG.md:703).

```vue
<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex items-start gap-3 rounded-md bg-warning-container p-4 text-on-warning-container" role="status">
    <MIcon name="warning" class="text-warning" />
    <p class="text-body-medium">Stock below minimum: order a delivery.</p>
  </div>
</template>
```

Behaviour of the status roles:

- **Ready-made palettes do not change them.** The `[data-palette='…']` blocks in `palettes.css` set only the M3 roles, so
  `success` and `warning` keep the `theme.css` colors in every ready-made palette; a seed (`setSeed`, `MScheme`) does
  harmonize them (source: pkg:src/composables/dynamicColor.ts:86-106).
- **They fade on a theme switch** like the other roles: the transition list covers the `success` and `warning`
  families (source: pkg:src/composables/_themeTransition.ts:13-20).
- **JavaScript reads them like any role:** `useThemeTokens(['warning'] as const)` returns `colors.value.warning` (source:
  pkg:src/composables/useThemeTokens.ts:63-67).
- **An `info` role** is still missing: add it with your own `@theme` variables (four in light, four in `.dark`), the same
  way the library declares `success` (source: pkg:src/styles/theme.css:16; pkg:src/styles/theme.css:58-68).

## In M3UI

- Tokens: 52 color roles in `api.json theme.colors`, each a `--color-<role>` variable and Tailwind utilities
  (`bg-`, `text-`, `border-`, `ring-`, `fill-`, `stroke-`, `divide-`, opacity modifiers like `bg-on-surface/10`).
- Props that take a role: `MButton.color`, `MIconButton.color`, `MIconButton.contentColor`, `MButton.contentColor`,
  `MChip.tone`, `MProgressBar.color`, `MText.color` (role list), `MToolbar.color`, `MAppBar.color`.
- For values JS needs (canvas, chart datasets, MapLibre paint), read the live role with `useThemeTokens(['primary'])`
  instead of hard-coding a color.
- Scope a different scheme to one subtree with `MScheme` (see dynamic-color-and-palettes).

## Application guide

- **Touch / mobile flows**: never rely on color alone for status feedback. Pair status color with an icon and clear text: success = `bg-success-container text-on-success-container` + `check_circle`; warning = `bg-warning-container text-on-warning-container` + `warning`; error = `bg-error-container text-on-error-container` + `error`. Keep the main CTA on `primary` so it stands out as the single strongest accent.
- **High-emphasis hero cards**: use `bg-inverse-surface text-inverse-on-surface` with `text-inverse-primary` for actions, or wrap a subtree in `MScheme` with a dedicated palette/seed if nested components must recolor.
- **Dense dashboards / admin views**: put tables on `surface`, toolbars and filters on `surface-container`, side panels on `surface-container-low`, and dividers on `outline-variant`. Use `tertiary` sparingly for attention states and `error` only for failures.
- Custom brand colors belong in a palette or `seed` (see dynamic-color-and-palettes), not as ad-hoc hex classes in templates.

## Pitfalls

- Hex values or Tailwind palette classes (`text-red-600`) bypass themes and contrast tokens.
- `success*` and `warning*` keep the `theme.css` colors under a ready-made palette (`data-palette`); only a seed harmonizes them. On a strongly colored palette check their contrast (source: pkg:src/composables/dynamicColor.ts:86-106).
- An app that defined its own `--color-warning*` before 1.11.0 now declares the role twice; the definition that comes later in the CSS wins. Drop the app's block to use the library's role (inferred from source: pkg:src/styles/theme.css:65-68).
- `MAlert type="info"` is `primary-container`, not `secondary-container` like the info toast (source: pkg:src/components/MAlert.vue:35-39; pkg:src/components/MSnackbar.vue:57-66).
- `on-*-container` text on a plain `surface` is not a valid pair; use `on-surface` or the accent role itself.
