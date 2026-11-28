---
id: material-web-divider
kind: spec
group: material-web
title: "Divider: md-divider"
titlePl: "Separator (divider)"
summary: "1px outline-variant line, full width, with inset, inset-start and inset-end (16dp) and no ARIA role of its own; M3UI MDivider adds vertical and labelled forms, role=separator, and a 64dp left inset."
mdElements: [md-divider, md-gb-divider]
mdStatus: stable
m3ui: [MDivider, MMenuDivider, MListSubheader]
m3: { component: "Divider", url: "https://m3.material.io/components/divider", expressive: false }
keywords: [divider, separator, hr, inset, outline variant, role separator, linia, rozdzielacz, podział, wcięcie]
sources:
  - "material-web@875a8b6:docs/components/divider.md:1-140"
  - "material-web@875a8b6:divider/internal/divider.ts:10-27"
  - "material-web@875a8b6:divider/internal/_divider.scss:30-55"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-divider.scss"
  - "https://m3.material.io/components/divider"
  - "pkg:dist/api.json"
  - "pkg:src/components/MDivider.vue:1-32"
  - "material-web@875a8b6:labs/gb/components/all.ts"
  - "material-web@875a8b6:docs/components/menu.md"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A divider is a 1px line separating content. `md-divider` is a purely visual element; semantics come from the author.

Labs gb has `md-gb-divider` on the latest tokens (source: material-web@875a8b6:labs/gb/components/all.ts); the stable element is described below.

## Material Web spec

- Thickness 1px, colour `outline-variant`, `display: flex`, `width: 100%` (source:
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-divider.scss and
  material-web@875a8b6:divider/internal/_divider.scss:30-37).
- `inset` pads both ends by 16px, `inset-start` only the leading side, `inset-end` only the trailing side
  (source: material-web@875a8b6:divider/internal/_divider.scss:39-48). Direction aware (logical properties).
- Tokens: `--md-divider-color`, `--md-divider-thickness`. No vertical orientation, no label.

## Keyboard and ARIA

Not focusable and carries no role. Inside an `md-list` use `role="separator"`; inside an `md-menu` it needs
`role="separator"` and `tabindex="-1"`; the dialog uses its own internal dividers
(source: material-web@875a8b6:docs/components/menu.md). Outside lists a decorative divider
can stay unannounced.

## M3UI counterpart

- `MDivider`: `vertical`, `label` (horizontal only, centred between two lines, `label-small`, `on-surface-variant`),
  `inset` (source: pkg:dist/api.json). Horizontal form is a `div` with `role="separator"` made of 1px (`h-px`)
  `bg-outline-variant` lines; vertical form is `w-px self-stretch` with `role="separator"`
  (source: pkg:src/components/MDivider.vue:16-32).
- `inset` adds `ml-16` (64px) on the leading side only, to align with content that has a leading icon.
- `MMenuDivider` (with `gap` for expressive menus) and `MListSubheader` serve the same purpose inside menus and lists.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Role | none | `role="separator"` always |
| Inset | 16px, both or one side | 64px (`ml-16`), leading side only |
| Orientation | horizontal only | `vertical` prop |
| Label | none | `label` prop |
| Colour | `--md-divider-color` | fixed `bg-outline-variant` |
| Thickness | `--md-divider-thickness` (1px) | 1px |
| Direction | logical (RTL aware) | `ml-16` is physical left (not RTL aware, inferred from class) |

## Practical notes

Between order rows prefer `MList` `dividers` over hand-placed dividers. A decorative `MDivider` is announced as a
separator; use it only where the grouping matters for screen readers.
