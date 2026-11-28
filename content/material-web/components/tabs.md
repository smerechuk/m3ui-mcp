---
id: material-web-tabs
kind: spec
group: material-web
title: "Tabs: md-tabs, md-primary-tab, md-secondary-tab"
titlePl: "Karty (zakładki)"
summary: "Tab bar with role=tablist/tab, roving tabindex, ArrowLeft/Right wrap, Home/End and optional auto-activate; primary tabs 48/64dp with a 3dp rounded indicator, secondary tabs 48dp with a 2dp indicator; M3UI MTabs is a row of plain buttons with a spring indicator and no tab roles or arrow keys."
mdElements: [md-tabs, md-primary-tab, md-secondary-tab, md-gb-tabs, md-gb-tab]
mdStatus: stable
m3ui: [MTabs]
m3: { component: "Tabs", url: "https://m3.material.io/components/tabs", expressive: false }
keywords: [tabs, tab bar, primary tabs, secondary tabs, tablist, tabpanel, indicator, auto activate, scrollable, aria-controls, zakładki, karty, pasek kart, wskaźnik, panel zakładki]
sources:
  - "material-web@875a8b6:docs/components/tabs.md:1-440"
  - "material-web@875a8b6:tabs/internal/tabs.ts:104"
  - "material-web@875a8b6:tabs/internal/tabs.ts:120-121"
  - "material-web@875a8b6:tabs/internal/tabs.ts:225-300"
  - "material-web@875a8b6:tabs/internal/tab.ts:84-130"
  - "material-web@875a8b6:tabs/internal/_tab.scss:15-40"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-primary-navigation-tab.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-secondary-navigation-tab.scss"
  - "https://m3.material.io/components/tabs"
  - "pkg:dist/api.json"
  - "pkg:src/components/MTabs.vue:11-40"
  - "pkg:src/components/MTabs.vue:160-170"
  - "pkg:src/components/MTabs.vue:250-319"
  - "material-web@875a8b6:labs/gb/components/all.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-tabs` is a `tablist` of `md-primary-tab` or `md-secondary-tab` elements. It owns selection, the moving indicator,
scrolling of an overflowing bar and keyboard navigation. Tab panels are plain elements you wire with `aria-controls`.
M3UI's `MTabs` renders the same two looks from a `tabs` array but as plain buttons.

Labs gb has `md-gb-tabs` and `md-gb-tab` on the latest tokens (source: material-web@875a8b6:labs/gb/components/all.ts); the stable elements are described below.

## Material Web spec

- **Primary tab**: container height 48px, 64px when icon and label are stacked (`with-icon-and-label-text-container-height`);
  active indicator 3px tall with `3px 3px 0 0` radius in `primary`; active label and icon `primary`, inactive
  `on-surface-variant`; container `surface`, elevation `level0`
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-primary-navigation-tab.scss). `inline-icon` puts the icon
  next to the label.
- **Secondary tab**: height 48px, indicator 2px `primary` across the tab, active label `on-surface`, inactive
  `on-surface-variant` (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-secondary-navigation-tab.scss).
- **Tab padding** `0 16px`, title-small label type, ripple hover 8% and pressed 12% (v0_192) (source:
  material-web@875a8b6:tabs/internal/_tab.scss:15-40). A bar that overflows scrolls horizontally with smooth
  scrolling and a hidden scrollbar; the active tab is scrolled into view.
- **API.** `md-tabs`: `active-tab-index`, `activeTab`, `tabs`, `auto-activate`, `scrollToTab(tab)`, event `change`
  (bubbles). Tab: `active`, `selected`, `inline-icon` (primary), `has-icon`, `icon-only` (SSR hints), slot `icon`.

## Keyboard and ARIA

- `md-tabs` has `role="tablist"`, each tab `role="tab"` (`aria-selected` set from `active`, tab.ts:117) (source:
  material-web@875a8b6:tabs/internal/tabs.ts:120 and material-web@875a8b6:tabs/internal/tab.ts:84).
- **ArrowLeft / ArrowRight** move focus (swapped in RTL) and **wrap**; **Home / End** go to the first and last tab. By
  default focus moves without selecting; **Enter / Space** select. With `auto-activate` selecting follows focus
  (source: material-web@875a8b6:tabs/internal/tabs.ts:229-290).
- Only the active tab is in the tab order (roving tabindex); when focus leaves the bar it returns to the selected tab
  (source: material-web@875a8b6:tabs/internal/tabs.ts:289).
- Author duties: `aria-label` on `md-tabs` and on icon-only tabs; each tab references a `role="tabpanel"` with
  `aria-controls`, and the panel is labelled with `aria-labelledby` pointing at the tab; inactive panels `hidden`
  (source: material-web@875a8b6:docs/components/tabs.md).

## M3UI counterpart

- `MTabs`: `v-model`, `tabs` (`{ value, label, icon?, disabled? }[]`), `variant` (`primary` | `secondary`, default
  `primary`), `scrollable`, `iconPosition` (`top` | `leading`) (source: pkg:dist/api.json). Default icon position is
  `top` for primary and `leading` for secondary (source: pkg:src/components/MTabs.vue:38).
- Template: a row of `<button type="button">` elements, 48dp (64dp with a stacked icon), `title-small` text, `px-4`
  (leading icon) or `px-6` (stacked), indicator `h-[3px] bg-primary` that follows the active tab on two independent
  springs (offset and width); the primary indicator has rounded top corners, the secondary does not
  (source: pkg:src/components/MTabs.vue:250-319).
- Scrollable bars re-centre the active tab and stop doing so once the user scrolls the row by hand
  (source: pkg:src/components/MTabs.vue:160-170).
- The template has **no** `role="tablist"`, `role="tab"`, `aria-selected` or `aria-controls`, and no arrow-key handler
  (the only key handling marks the row as manually scrolled) (inferred from source).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Roles | `tablist` / `tab`, `aria-selected` | none: buttons in a `div` |
| Tab stops | one (roving) | every enabled tab is a Tab stop |
| Arrow keys, Home/End | yes, wrap | none |
| `auto-activate` | optional | not applicable: Enter/Space/click activate (buttons) |
| Panels | author wires `aria-controls` / `tabpanel` | not provided; you render the content for `v-model` |
| Secondary indicator | 2px | 3px (`h-[3px]`) |
| Tab padding | 16px each side | 16px (leading icon) or 24px (stacked) |
| Icon slot | `slot="icon"` (any element) | `icon` = Material Symbol name |
| Indicator motion | CSS animation | springs (offset and width) |
| Scrolling | smooth, hidden scrollbar | `scrollable`, re-centres active tab |
| Disabled | `disabled` on tab | `tab.disabled`, label at 38% opacity |
| Focus ring | md-focus-ring | `focus-visible:outline-none` on buttons; no ring class in the template (inferred) |

## Practical notes

Use `MTabs` for station views (Zbieranie, Pakowanie). Because it does not expose tab roles, wrap the panel region with
your own `role="tabpanel"` and `aria-label` if screen readers matter, and do not rely on arrow keys on desktop. On
touch, `scrollable` keeps labels at full width instead of truncating them.
