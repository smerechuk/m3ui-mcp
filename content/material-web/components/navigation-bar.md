---
id: material-web-navigation-bar
kind: spec
group: material-web
title: "Navigation bar: md-navigation-bar, md-navigation-tab (labs)"
titlePl: "Dolny pasek nawigacji"
summary: "Labs bottom navigation: 80dp bar, 64×32dp pill indicator, tab icons and labels with optional badge, role=tablist/tab, roving tabindex with arrows and End, active-index; M3UI MNavigationBar and MShortNavigationBar are buttons in a nav with no roles."
mdElements: [md-navigation-bar, md-navigation-tab, md-gb-nav-bar, md-gb-nav-bar-item]
mdStatus: labs
m3ui: [MNavigationBar, MShortNavigationBar, MNavigationRail, MNavigationSuite]
m3: { component: "Navigation bar", url: "https://m3.material.io/components/navigation-bar", expressive: true }
keywords: [navigation bar, bottom navigation, bottom bar, tab, tablist, pill indicator, badge, labs, pasek nawigacji, dolna nawigacja, zakładka nawigacji, wskaźnik, plakietka]
sources:
  - "material-web@875a8b6:labs/navigationbar/internal/navigation-bar.ts:23-160"
  - "material-web@875a8b6:labs/navigationtab/internal/navigation-tab.ts:29-130"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-navigation-bar.scss"
  - "material-web@875a8b6:labs/gb/components/all.ts"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/navigation-bar"
  - "pkg:dist/api.json"
  - "pkg:src/components/MNavigationBar.vue:1-64"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The navigation bar switches between 3 to 5 top-level destinations on compact screens. Material Web has a labs version
(`md-navigation-bar` with `md-navigation-tab` children) and an Expressive one in `labs/gb` (`md-gb-nav-bar`).

## Material Web spec

- Container height 80px, colour `surface-container`, elevation `level2`; active indicator 64×32px, `corner-full`,
  `secondary-container`; active icon `on-secondary-container`, active label `on-surface`, inactive icon and label
  `on-surface-variant` (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-navigation-bar.scss).
- `md-navigation-bar`: `active-index` (default 0), `hide-inactive-labels`; event `navigation-bar-activated`
  (detail `tab`, `activeIndex`) (source: material-web@875a8b6:labs/navigationbar/internal/navigation-bar.ts:33-65).
- `md-navigation-tab`: `label`, `active`, `disabled`, `hide-inactive-label`, `badge-value`, `show-badge`; slots
  `active-icon`, `inactive-icon`; events `navigation-tab-interaction` and `navigation-tab-rendered` (source:
  material-web@875a8b6:labs/navigationtab/internal/navigation-tab.ts:36-130).
- The Expressive gb components (`md-gb-nav-bar`, `md-gb-nav-bar-item`) follow the latest tokens (labs/gb).

## Keyboard and ARIA

The bar renders `role="tablist"` (+ `aria-label`), each tab `role="tab"` with `aria-selected` and `tabindex` 0 on the
active tab only; ArrowRight and ArrowLeft move focus (swapped in RTL) with wrap, End goes to the last tab (source:
material-web@875a8b6:labs/navigationbar/internal/navigation-bar.ts:48-51 and :125-160;
material-web@875a8b6:labs/navigationtab/internal/navigation-tab.ts:51-55). M3 says navigation destinations are links
rather than tabs; treat the tablist role as a workaround of the labs version.

## M3UI counterpart

- `MNavigationBar`: `v-model`, `items` (`{ value, label, icon, badge?, badgeDot? }`) (source: pkg:dist/api.json).
  Root `<nav class="flex h-20 ...">` (80dp, `bg-surface-container`, `shadow-elevation-2`), one `<button type="button">`
  per item with a pill of `h-8` that is `w-16` and `bg-secondary-container` when active and grows on hover; label
  `label-medium` (source: pkg:src/components/MNavigationBar.vue:28-50).
- No `aria-label`, `aria-current` or roles, no arrow handling, no `focus-visible` ring class beyond
  `focus-visible:outline-none` (inferred from source).
- `MShortNavigationBar` is the Expressive 64dp bar (`arrangement`, `iconPosition`); `MNavigationRail` and
  `MNavigationSuite` cover larger widths.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Structure | `md-navigation-bar` + `md-navigation-tab` children | `items` array |
| Selection | `active-index` | `v-model` by value |
| Roles | `tablist` / `tab`, `aria-selected` | `nav` landmark + buttons; the active item is not marked for AT (no `aria-current`) |
| Keyboard | roving tabindex, arrows, End | every item is a Tab stop |
| Inactive labels | `hide-inactive-labels` | always shown |
| Disabled item | `disabled` | none |
| Badge | `badge-value`, `show-badge` | `badge` count / `badgeDot` |
| Active label colour | `on-surface` | `text-secondary` (a differing colour for the active label) |
| Status | labs | stable |

## Practical notes

For the warehouse's main sections on phones use `MNavigationBar`; add `aria-label="Główna nawigacja"` on the `nav` via
attrs (they land on the root `nav`) and, if possible, mirror the active item in the page title since `aria-current` is
missing.
