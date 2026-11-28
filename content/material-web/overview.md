---
id: material-web-overview
kind: spec
group: material-web
title: "Material Web as an M3 reference: status, layers and how to use it"
titlePl: "Material Web jako wzorzec M3: stan, warstwy i jak z niego korzystać"
summary: "Google's Lit implementation of Material 3, in maintenance mode: stable md-* components follow pre-Expressive tokens (v0_192), labs/gb follows the latest Expressive tokens; use it for M3 facts, never for M3UI API."
keywords: [material web, mwc, "@material/web", reference implementation, m3, expressive, maintenance mode, lit, web components, labs, wzorzec, implementacja referencyjna, specyfikacja, tryb utrzymania]
sources:
  - "material-web@875a8b6:README.md:21"
  - "material-web@875a8b6:docs/roadmap.md:25-80"
  - "material-web@875a8b6:labs/README.md:3"
  - "material-web@875a8b6:CHANGELOG.md:1-60"
  - "material-web@875a8b6:package.json"
  - "material-web@875a8b6:all.ts"
  - "material-web@875a8b6:labs/gb/components/all.ts"
  - "material-web@875a8b6:tokens/_md-sys-color.scss:12"
  - "material-web@875a8b6:tokens/versions/README.md:6"
  - "material-web@875a8b6:tokens/versions/latest/sass/_index.scss:11"
  - "material-web@875a8b6:docs/theming/README.md:70-117"
  - "material-web@875a8b6:docs/support.md:31-36"
  - "material-web@875a8b6:labs/gb/styles/tailwind.scss:9-250"
  - "material-web@875a8b6:LICENSE"
  - "https://github.com/material-components/material-web/discussions/5642"
  - "pkg:dist/api.json"
  - "material-web@875a8b6:docs/theming/README.md"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Material Web (MWC, npm `@material/web` 2.5.0) is Google's open-source implementation of Material 3 as Lit web
components (`<md-filled-button>`, `<md-outlined-text-field>`…). In this knowledge base it is a **P3 source**: it tells
you what M3 specifies (token names and values, sizes, states, keyboard and ARIA behaviour), written as code. It is
**not** a source for the M3UI API: M3UI is a separate Vue library with its own props and behaviour, and a Material Web
attribute never implies an M3UI prop (P1 rule in `docs/prompts/m3ui-mcp-biblioteka.md`).

## Project status

- **Maintenance mode.** The README states that MWC is in maintenance mode pending new maintainers
  (source: material-web@875a8b6:README.md:21). The roadmap says no new features or components are planned and bug
  fixes are accepted case by case (source: material-web@875a8b6:docs/roadmap.md:25-30).
- **Never built** (listed as "future" in the roadmap, now frozen): autocomplete, badge, banner, bottom app bar,
  bottom sheet, card, data table, date picker, navigation bar, navigation drawer, navigation rail, search, segmented
  button, snackbar, time picker, top app bar, tooltip (source: material-web@875a8b6:docs/roadmap.md:42-58). Some of
  these exist only as experiments in `labs/`.
- **Labs are still active.** The pinned commit (2026-11-25) changes `labs/gb`, and release 2.5.0 (2026-07-14) added
  many "expressive" utility-class components, an Expressive split button, Expressive system stylesheets and a
  "Material for Tailwind" theme, all under `labs` (source: material-web@875a8b6:CHANGELOG.md:3-40). `labs/README.md`
  warns that labs are experimental, not recommended for production, and may break without a major version bump
  (source: material-web@875a8b6:labs/README.md:3-6).
- Browser support target: latest two majors (Chrome/Edge 120+, Firefox 119+, Safari 16.4+)
  (source: material-web@875a8b6:docs/support.md:31-36).

## Three layers, three levels of trust

| Layer | Where | Element names | Tokens it follows | Use it for |
|---|---|---|---|---|
| Stable components | `button/`, `checkbox/`, `chips/`, `dialog/`, `field/`, `menu/`, `list/`, `select/`, `tabs/`, `textfield/`… (`all.ts`) | `md-*` (43 elements, one per import in `all.ts`) | `tokens/versions/v0_192` (pre-Expressive M3 baseline): the `tokens/_md-*.scss` files `@use` `versions/v0_192/…` (directly, or through the `_md-sys-*` files for elevation, focus-ring and ripple) (source: material-web@875a8b6:tokens/_md-sys-color.scss:12) | Keyboard, ARIA, focus, form behaviour; baseline (pre-Expressive) dimensions |
| Labs (classic) | `labs/badge`, `labs/card`, `labs/navigationbar`, `labs/navigationtab`, `labs/navigationdrawer`, `labs/segmentedbutton(set)`, `labs/item` | `md-*` | v0_192 | Rough reference only (experimental, partial) |
| Labs "gb" (Expressive) | `labs/gb/components/*`, `labs/gb/styles/*` (`labs/gb/components/all.ts`) | `md-gb-*` + CSS class contract (`.btn`, `.tabs`…) | `tokens/versions/latest/sass` ("Google Material 3", design system version 34.0.21, source: material-web@875a8b6:tokens/versions/latest/sass/_index.scss:11) | **M3 Expressive** values: button sizes XS–XL, shape morph, button groups, split button, toolbar, nav rail, snackbar, emphasized type, spring tokens |

Consequences:

1. For **M3 Expressive** facts (sizes, shapes, springs, new components) read `tokens/versions/latest` and `labs/gb`.
   The stable `md-*` components still use the pre-Expressive v0_192 values (for example `on-primary-container` = primary tone 10 instead
   of tone 30, focus/pressed state layer 12% instead of 10%; see `tokens.md`).
2. For **keyboard, focus and ARIA patterns** the stable components are the most complete and tested part of the
   repository (roving tabindex in lists, menus, tabs, chip sets; native `<dialog>` focus trap; form association
   through `ElementInternals`). See `a11y-patterns.md`.
3. `tokens/versions/` is auto-generated and "may introduce breaking changes at any point across minor and patch
   updates" (source: material-web@875a8b6:tokens/versions/README.md:6-8): quote values with the pinned SHA.
4. Stable MWC does not support `--md-ref-palette` or `--md-sys-motion` custom properties
   (source: material-web@875a8b6:docs/theming/README.md:70,117); motion values exist only as Sass tokens and in
   `labs/gb/styles/motion`.

## What is current relative to M3 / M3 Expressive

| Topic | Stable `md-*` | Labs gb / tokens latest |
|---|---|---|
| Color roles | Baseline roles incl. fixed and surface-container roles; light `on-*-container` at tone 10 | Same roles; light `on-*-container` at tone 30; medium/high contrast schemes |
| Typography | Baseline typescale (Roboto) | Baseline + emphasized typescale |
| Shape | none … extra-large, full | + large-increased (20), extra-large-increased (32), extra-extra-large (48) |
| Motion | Durations and easings (Sass only) | + spring tokens (fast/default/slow × spatial/effects), standard scheme only |
| Buttons | 5 variants, one size (40 dp) | Sizes xs–xl, round/square, toggle, shape morph on press |
| Icon button | 4 variants, 40 dp | Sizes xs–xl, widths narrow/wide, square |
| FAB | surface/primary/secondary/tertiary, small/medium/large | primary(-container)/secondary(-container)/tertiary(-container), default/md/lg |
| Not in stable | — | app bar, button group, split button, toolbar, nav bar, nav rail, snackbar, badge, card |

## How to use it in this knowledge base

- Quote an M3 fact using the `material-web@875a8b6:<file>:<lines>` source format, say whether it comes from stable (v0_192) or
  labs gb (latest), and then state what M3UI does, with a `pkg:` reference.
- Do not carry Material Web attribute names into M3UI templates: `soft-disabled`, `trailing-icon`, `has-icon`,
  `href` on buttons, `positioning`, `anchor`, `quick`, `no-focus-trap` … do not exist in M3UI (`pkg:dist/api.json`).
  `mapping.json` lists the counterpart and the differences per component.
- The Tailwind theme in `labs/gb/styles/tailwind.scss` uses a **different radius scale** from M3UI (`rounded-xl` is
  20 px there, 28 px in M3UI; see `tokens.md`): never copy class names from it.

## Licence

Apache-2.0, Copyright Google LLC (source: material-web@875a8b6:LICENSE). This folder contains summaries and
re-tabulated token values; short fragments are attributed in place. See `SOURCE.md` for the notice text.
