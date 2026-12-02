---
id: material-web-badge
kind: spec
group: material-web
title: "Badge: md-badge (labs)"
titlePl: "Plakietka (badge)"
summary: "Labs element: 6dp dot or 16dp large badge with a text value, error colours, corner-full; no ARIA of its own; M3UI MBadge overlays a count (max 99) or dot on a child with colour and position options."
mdElements: [md-badge, md-gb-badge]
mdStatus: labs
m3ui: [MBadge]
m3: { component: "Badges", url: "https://m3.material.io/components/badges", expressive: false }
keywords: [badge, notification, count, dot, indicator, labs, plakietka, licznik, powiadomienie, kropka, wskaźnik]
sources:
  - "material-web@875a8b6:labs/badge/internal/badge.ts:10-24"
  - "material-web@875a8b6:labs/badge/internal/_badge.scss:40-75"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-badge.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/badges"
  - "pkg:dist/api.json"
  - "pkg:src/components/MBadge.vue:1-89"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A badge shows a status dot or a short count on an icon or avatar. In Material Web it lives in `labs/` (experimental) and
has a single `value` property; an Expressive `md-gb-badge` exists in `labs/gb`.

## Material Web spec

- `md-badge` with an empty `value` is a **small** badge: 6px circle (`size` token); with a `value` it becomes **large**:
  16px high, minimum 16px wide, `0 4px` padding, label-small (source:
  material-web@875a8b6:labs/badge/internal/_badge.scss:40-75 and
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-badge.scss).
- Colours `error` background, `on-error` label (large), shape `corner-full`.
- API: `value` only. Position is the author's job (absolute inside a `position: relative` icon wrapper).
- Labs warning: experimental, may break without a major version (source: material-web@875a8b6:labs/README.md:3-6).

## Keyboard and ARIA

Not interactive and has no role or label. A numeric badge must be exposed to assistive technology by the **parent**
(for example `aria-label="Inbox, 3 unread"`).

## M3UI counterpart

- `MBadge`: `count`, `dot`, `color` (`error` default | `primary` | `secondary` | `tertiary`), `max` (default 99),
  `position` (`top-right` default, `top-left`, `bottom-right`, `bottom-left`), `overlap` (`edge` default | `inside` |
  `outside`); default slot is the element the badge overlays (source: pkg:dist/api.json).
- Hidden when `count` is 0 or undefined and `dot` is false; shows `max+` above the limit; dot is `h-1.5 w-1.5` (6px),
  count badge `h-4` (16px) with `min-w-4` and `px-1` for 3+ characters (source: pkg:src/components/MBadge.vue:79-89).
- No `role`, `aria-label` or live region in the template (inferred from source).
- `MNavigationBar` and `MNavigationRail` items take `badge` / `badgeDot` and wrap the icon in `MBadge`.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Content | `value` string | `count` number only (`max+` cap), or `dot` |
| Wrapping | sibling positioned by the author | `MBadge` wraps the target (slot) and positions the badge |
| Position | author CSS | `position` + `overlap` |
| Colour | `error` only (tokens) | `color`: 4 roles |
| Cap | none | `max` (99) |
| ARIA | none | none |

## Practical notes

Use `MBadge` for open-order counts on navigation items; put the count in the parent's accessible name too, because the
badge adds no text for screen readers. Strings such as "Pilne" do not fit `count`; use a `MChip` for text status.
