---
id: material-web-focus-ring
kind: spec
group: material-web
title: "Focus ring: md-focus-ring"
titlePl: "Pierścień fokusu"
summary: "Animated 3dp keyboard-focus indicator in secondary colour, attached to a control by parent, for= or attach(); shown only on :focus-visible, hidden on pointerdown and aria-hidden; M3UI exposes it as the v-focus-ring directive (3dp outline, 2dp offset, no animation)."
mdElements: [md-focus-ring]
mdStatus: stable
m3ui: [vFocusRing]
m3: { component: "Focus indicators (accessibility)", url: "https://m3.material.io/foundations/designing/focus-indicators", expressive: false }
keywords: [focus ring, focus indicator, focus-visible, keyboard focus, outline, accessibility, a11y, pierścień fokusu, wskaźnik fokusu, fokus klawiatury, dostępność, v-focus-ring]
sources:
  - "material-web@875a8b6:docs/components/focus-ring.md:1-174"
  - "material-web@875a8b6:focus/internal/focus-ring.ts:20-110"
  - "material-web@875a8b6:focus/internal/_focus-ring.scss:30-110"
  - "material-web@875a8b6:tokens/_md-comp-focus-ring.scss:20-55"
  - "https://m3.material.io/foundations/designing/focus-indicators"
  - "pkg:dist/api.json"
  - "pkg:src/directives/vFocusRing.ts:1-50"
  - "pkg:src/styles/theme.css:445-451"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The focus ring is the visible marker of keyboard focus. Material Web ships it as a small element placed inside a
`position: relative` control; M3UI applies the same visual with a directive and a CSS outline.

## Material Web spec

- **Attachment** (source: material-web@875a8b6:docs/components/focus-ring.md:20-60): as a child of the control
  (`<button style="position: relative"><md-focus-ring></md-focus-ring></button>`), with `for="control-id"`, or
  imperatively with `ring.attach(control)` / `detach()`.
- **Visibility.** The ring listens for `focusin`, `focusout` and `pointerdown` on the control: it is `visible` after
  `focusin` only when the control matches `:focus-visible`, and hides on `focusout` and `pointerdown` (source:
  material-web@875a8b6:focus/internal/focus-ring.ts:70-92). So it never shows for mouse or touch focus.
- **Tokens** (source: material-web@875a8b6:tokens/_md-comp-focus-ring.scss:40-55): `--md-focus-ring-color`
  (`secondary`), `--md-focus-ring-width` 3px, `--md-focus-ring-active-width` 8px (peak of the animation),
  `--md-focus-ring-outward-offset` 2px, `--md-focus-ring-inward-offset` 0px, `--md-focus-ring-shape` (default
  `corner-full`; match it to the control's radius), `--md-focus-ring-duration` 600ms (`duration-long4`). Set the
  duration to `0s` to disable the animation.
- `inward` makes the ring animate inwards (useful for list items); the ring outline uses
  `outline-offset` and an outward or inward grow-then-shrink animation.
- `prefers-reduced-motion` turns the animation off (source: material-web@875a8b6:focus/internal/_focus-ring.scss:108).

## Keyboard and ARIA

Purely visual. The host is `aria-hidden="true"` so VoiceOver does not create a group around it
(source: material-web@875a8b6:focus/internal/focus-ring.ts:66-68). Never remove the ring without an equal
alternative: WCAG 2.4.7 requires a visible focus.

## M3UI counterpart

- `vFocusRing` directive, registered globally as `v-focus-ring` by `createM3UI()` (or imported): `v-focus-ring`,
  `v-focus-ring="false"`, `v-focus-ring="'#e91e63'"`, or `{ disabled, color, inset, within }` (source:
  pkg:src/directives/vFocusRing.ts:1-50).
- Visual: a `3px solid` outline in `secondary` (`--m3-focus-ring-color`) with a 2px offset, on `:focus-visible` only;
  `inset` moves the ring to `-3px` for elements clipped by a parent; `within` also shows while a descendant has
  keyboard focus. It wins over an `outline-none` utility on the same element
  (source: pkg:src/styles/theme.css:445-451).
- Many components draw their own ring instead (for example `peer-focus-visible:ring-2 ring-secondary` on `MSwitch`,
  `focus-visible:ring-2 ring-inset ring-secondary` on `MMenuItem`).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Form | element `md-focus-ring` | directive / outline |
| Width | 3px (animates via 8px) | 3px, static |
| Offset | outward 2px, inward 0 (`inward` attribute) | 2px outward; `inset` = −3px |
| Animation | 600ms grow-shrink | none |
| Shape | `--md-focus-ring-shape` (default full) | follows element's `border-radius` (outline) |
| Trigger | `:focus-visible` (via script) | `:focus-visible` (CSS) |
| Descendant focus | `for` / `attach` to another control | `within` option |
| Colour | `--md-focus-ring-color` | `--m3-focus-ring-color` or directive colour |
| In-component rings | uniform | component-specific ring classes (`ring-2 ring-secondary`) |

## Practical notes

Put `v-focus-ring` on any custom clickable `div` (scanner buttons, order cards) that has a `tabindex`; native
buttons from M3UI already have a ring. Keep `outline-none` off the element: the directive overrides it, but a class like
`focus:outline-none` on a parent does not help for children.
