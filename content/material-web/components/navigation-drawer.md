---
id: material-web-navigation-drawer
kind: spec
group: material-web
title: "Navigation drawer: md-navigation-drawer, md-navigation-drawer-modal (labs)"
summary: "Labs drawer, standard (inline, surface) and modal (scrim, level1, Escape closes, role=dialog), 360dp wide, 56dp items with a 336dp pill indicator, pivot start/end; M3UI MNavigationDrawer takes sections of items and adds collapsed, sides, swipe and accordion modes."
mdElements: [md-navigation-drawer, md-navigation-drawer-modal]
mdStatus: labs
m3ui: [MNavigationDrawer, MNavigationRail, MNavigationSuite, MSideSheet]
m3: { component: "Navigation drawer", url: "https://m3.material.io/components/navigation-drawer", expressive: false }
keywords: [navigation drawer, side navigation, modal drawer, standard drawer, scrim, labs]
sources:
  - "material-web@875a8b6:labs/navigationdrawer/internal/navigation-drawer.ts:20-60"
  - "material-web@875a8b6:labs/navigationdrawer/internal/navigation-drawer-modal.ts:20-92"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-navigation-drawer.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/navigation-drawer"
  - "pkg:dist/api.json"
  - "pkg:src/components/MNavigationDrawer.vue:84-100"
  - "pkg:src/components/MNavigationDrawer.vue:292-304"
  - "pkg:src/components/MNavigationDrawer.vue:588-606"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The drawer holds destinations for large or tablet layouts, or slides over the content as a modal on compact screens.
In Material Web labs it is only the container: you slot your own items (for example `md-list`).

## Material Web spec

- Container width 360px, height 100%; modal container `surface-container-low` with elevation `level1`; standard
  container `surface`, `level0`; shape `corner-large-end` (16dp on the far side), bottom variant `corner-large-top`
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-navigation-drawer.scss).
- Active item indicator 336px × 56px, `corner-full`, `secondary-container`; active icon and label
  `on-secondary-container`, inactive `on-surface-variant`, headline `on-surface-variant`.
- Elements: `md-navigation-drawer` (`opened`, `pivot` `start` | `end`) and `md-navigation-drawer-modal` (same plus scrim
  and Escape).
- The item component of the spec (`md-navigation-drawer-item`) is not part of the pinned labs; there is no item
  element.

## Keyboard and ARIA

Both render `role="dialog"` with `aria-expanded`, `aria-hidden`, `aria-label`, `aria-modal`. The modal version closes on
Escape (`event.code === 'Escape'`) and on a scrim click, which toggles `opened`; there is no focus trap and no focus
management in the element (source: material-web@875a8b6:labs/navigationdrawer/internal/navigation-drawer-modal.ts:36-92
and material-web@875a8b6:labs/navigationdrawer/internal/navigation-drawer.ts:34-42).

## M3UI counterpart

- `MNavigationDrawer`: `v-model` (open), `selected`, `sections` (`DrawerSection[]` with grouped, nestable, badge-able
  items), `title`, `modal` (default true), `collapsed`, `collapsedLabels`, `width` (default 22.5rem = 360px), `side`
  (`left` default | `right` | `top` | `bottom`), `swipeEnabled`, `expandSelected`, `accordion`; events
  `update:modelValue`, `select`; slots `header`, `default`, `toggle` (source: pkg:dist/api.json and
  pkg:src/components/MNavigationDrawer.vue:84-100).
- Modal: Teleported, scrim, swipe toward its edge to close, counted scroll lock (source:
  pkg:src/components/MNavigationDrawer.vue:292-304). Collapsed width is 72px.
- The file has no Escape handler. Since 1.11.0 the modal overlay is `role="dialog"` with `aria-modal="true"` (no label)
  and traps focus with return focus on close (source: pkg:src/components/MNavigationDrawer.vue:298; pkg:src/components/MNavigationDrawer.vue:574-579).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Content | any slotted content | `sections` data + `header` slot |
| Variants | standard and modal elements | `modal` prop, `collapsed` rail-like mode, 4 sides |
| Width | 360px | 360px default, `width` prop, collapsed 72px |
| Close with Escape | modal: yes | none found (inferred) |
| Roles | `role="dialog"`, `aria-modal` | modal: `role="dialog"`, `aria-modal` since 1.11.0, no label (source: pkg:src/components/MNavigationDrawer.vue:574-579) |
| Focus management | none | modal: focus trap with return focus since 1.11.0 (source: pkg:src/components/MNavigationDrawer.vue:298) |
| Swipe to close | none | `swipeEnabled` |
| Nested items | author builds | built in, `accordion`, `expandSelected` |
| Status | labs | stable |

## Practical notes

The admin sidebar (`/admin`) is a permanent drawer or rail: use `MNavigationDrawer` with `:modal="false"`. On phones
`modal` drawers need an Escape alternative: the page cannot rely on keyboard dismissal.
