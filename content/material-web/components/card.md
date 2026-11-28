---
id: material-web-card
kind: spec
group: material-web
title: "Card: md-elevated-card, md-filled-card, md-outlined-card (labs)"
titlePl: "Karta"
summary: "Labs containers with three variants (elevated level1, filled highest, outlined 1px), 12dp corners, no built-in interactivity, header/media/actions layout left to the author; M3UI MCard adds title/subtitle/image slots, clickable role=button and disabled."
mdElements: [md-elevated-card, md-filled-card, md-outlined-card, md-gb-card]
mdStatus: labs
m3ui: [MCard, MStatCard]
m3: { component: "Cards", url: "https://m3.material.io/components/cards", expressive: false }
keywords: [card, elevated, filled, outlined, container, surface, labs, karta, kontener, powierzchnia, elementy karty, klikalna karta]
sources:
  - "material-web@875a8b6:labs/card/elevated-card.ts"
  - "material-web@875a8b6:labs/card/internal/card.ts"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-elevated-card.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-card.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-card.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/cards"
  - "pkg:dist/api.json"
  - "pkg:src/components/MCard.vue:80-145"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Cards group related content on one surface. Material Web provides only the surface, in three variants, as labs
elements; M3UI's `MCard` is a richer component with an optional interactive mode.

## Material Web spec

| Variant | Container colour | Elevation | Outline |
|---|---|---|---|
| elevated | `surface-container-low` | level1 | none |
| filled | `surface-container-highest` | level0 | none |
| outlined | `surface` | level0 | 1px `outline-variant` |

All three: shape `corner-medium` (12dp), shadow colour `shadow`, icon colour `primary` (source:
material-web@875a8b6:tokens/versions/v0_192/_md-comp-elevated-card.scss, `-filled-card.scss`, `-outlined-card.scss`).
Cards have a default slot only; padding, media and actions are the author's CSS. Hover, focus and pressed layers exist
as tokens (the element is not interactive by itself). `md-gb-card` is the Expressive version in `labs/gb`.

## Keyboard and ARIA

A card is a plain container with no role. If the whole card is a control, make it a real `<a>` or `<button>` (or add
`role`, `tabindex`, key handling) yourself. Labs warning: experimental (source: material-web@875a8b6:labs/README.md:3-6).

## M3UI counterpart

- `MCard`: `variant` (`elevated` default | `filled` | `outlined`), `clickable`, `elevated`, `disabled`, `image`,
  `imageAlt`, `imageHeight`, `title`, `subtitle`; slots `media`, `header`, `default`, `actions` (source:
  pkg:dist/api.json).
- Elevated: `bg-surface-container-low shadow-elevation-1`, hover `shadow-elevation-2` (source:
  pkg:src/components/MCard.vue:84,101).
- `clickable` makes the root `role="button"` with `tabindex`, Enter/Space handling and `aria-disabled` (source:
  pkg:src/components/MCard.vue:117-143); focus ring `ring-2 ring-secondary`.
- `MStatCard` is the dashboard card (value, delta).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Structure | default slot only | `media`, `header`, `default`, `actions`, or `title`/`subtitle`/`image` props |
| Interactive card | author builds it | `clickable` (`role="button"`, keys) |
| Disabled | none | `disabled` |
| Corner radius | 12dp (`corner-medium`) | 12dp (`rounded-md`, pkg:src/components/MCard.vue:133) |
| Status | labs, experimental | stable |

## Practical notes

Order cards on the list screen: `MCard variant="outlined" clickable` gives a real keyboard target. Do not put another
interactive control (button, switch) inside a clickable card without checking event bubbling.
