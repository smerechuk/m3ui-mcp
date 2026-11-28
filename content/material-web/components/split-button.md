---
id: material-web-split-button
kind: spec
group: material-web
title: "Split button: md-gb-split-button (labs gb, Expressive)"
titlePl: "Przycisk dzielony"
summary: "Labs gb split button: a leading main-action button and a trailing menu button (popovertarget) 2dp apart, colours filled/elevated/tonal/outlined, sizes xs–xl, selected while the popover is open; M3UI MSplitButton takes label, icon and items, with aria-haspopup menu on the toggle."
mdElements: [md-gb-split-button]
mdStatus: labs-gb
m3ui: [MSplitButton, MButtonGroup, MMenu]
m3: { component: "Split button", url: "https://m3.material.io/components/split-button", expressive: true }
keywords: [split button, menu button, popover, popovertarget, main action, dropdown, expressive, labs gb, przycisk dzielony, akcja główna, menu rozwijane, strzałka]
sources:
  - "material-web@875a8b6:labs/gb/components/splitbutton/split-button-element.ts:22-132"
  - "material-web@875a8b6:labs/gb/components/splitbutton/split-button.ts:11-14"
  - "material-web@875a8b6:labs/gb/components/splitbutton/_split-button-tokens.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/split-button"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSplitButton.vue:15-30"
  - "pkg:src/components/MSplitButton.vue:195-230"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A split button pairs a primary action with a menu of alternatives. The labs gb element only lays out and styles two
buttons you provide; the menu is a native popover.

## Material Web spec

- `color`: `filled` (default) | `elevated` | `tonal` | `outlined`; `size`: `xs` | `sm` (default) | `md` | `lg` | `xl`;
  `selected` is set automatically while the trailing button's popover is open (the arrow rotates) (source:
  material-web@875a8b6:labs/gb/components/splitbutton/split-button-element.ts:77-79 and :124-130).
- Slots: `leading` (a `<button>` for the main action), `trailing` (a `<button>` for the menu, with `popovertarget`),
  default (the popover menu, for example `md-gb-menu`). CSS parts `split-btn`, `leading-btn`, `trailing-btn`.
- Geometry: 2px between the buttons (`--between-space`), outer corners fully round (container height / 2), inner corner
  size per button size (`corner-xs`, `-sm`, `-md`); leading and trailing paddings per size
  (for example 12/10px, 13/13px, 16/12px) (source: material-web@875a8b6:labs/gb/components/splitbutton/_split-button-tokens.scss).

## Keyboard and ARIA

Both buttons are native and so are Tab stops; the popover API handles open, Escape (light dismiss) and focus return.
Give the leading button a text label and the trailing one `aria-label="More options"`; the element does not add either
(source: material-web@875a8b6:labs/gb/components/splitbutton/split-button-element.ts:22-40).

## M3UI counterpart

- `MSplitButton`: `label`, `icon`, `variant` (`elevated` | `filled` | `outlined` | `tonal` default), `color`, `size` (xs–xl,
  `sm` default), `disabled`, `items` (`SplitButtonItem[]`), `rippleColor`; event `click` (main action); slot `menu`
  (source: pkg:dist/api.json).
- The toggle button has `aria-label` from the locale ("menu"), `aria-haspopup="menu"` and `aria-expanded`
  (source: pkg:src/components/MSplitButton.vue:208). Shapes use asymmetric radii (outer `r`, inner `ri`) per size.

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Authoring | two slotted native buttons + popover | `label` / `icon` + `items` (or `menu` slot) |
| Default colour | `filled` | `tonal` |
| Menu | native popover (`popovertarget`) | M3UI menu opened by the toggle |
| Toggle ARIA | author supplies | `aria-label`, `aria-haspopup="menu"`, `aria-expanded` built in |
| Selected arrow | automatic from popover `toggle` | follows `open` |
| Status | labs | stable |

## Practical notes

`MSplitButton` fits "Spakuj" + alternatives ("Spakuj i drukuj"). Pass the main action as `@click` and the others in
`items`; the toggle already announces a menu to screen readers.
