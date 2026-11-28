---
id: material-web-menu
kind: spec
group: material-web
title: "Menu: md-menu, md-menu-item, md-sub-menu"
titlePl: "Menu"
summary: "Anchored popup with role=menu, items with roving tabindex, wrap-around arrows, typeahead, Escape and focus-out closing, restore-focus and cascading sub-menus (ArrowRight/Left, 400ms hover delay); 112dp min width, extra-small corners, level2; M3UI MMenu has arrows and Escape but no role, typeahead, Home/End or focus return."
mdElements: [md-menu, md-menu-item, md-sub-menu, md-gb-menu, md-gb-menu-group, md-gb-menu-item]
mdStatus: stable
m3ui: [MMenu, MMenuItem, MMenuDivider, MContextMenu]
m3: { component: "Menus", url: "https://m3.material.io/components/menus", expressive: false }
keywords: [menu, dropdown, menu item, sub menu, cascading, typeahead, roving tabindex, anchor, positioning, popover, role menu, menuitem, menu rozwijane, podmenu, element menu, kotwica, nawigacja klawiaturą]
sources:
  - "material-web@875a8b6:docs/components/menu.md:1-640"
  - "material-web@875a8b6:menu/internal/menu.ts:273-322"
  - "material-web@875a8b6:menu/internal/menu.ts:366"
  - "material-web@875a8b6:menu/internal/menu.ts:545-625"
  - "material-web@875a8b6:menu/internal/_menu.scss:44"
  - "material-web@875a8b6:menu/internal/menuitem/menu-item.ts:162-170"
  - "material-web@875a8b6:menu/internal/menuitem/_menu-item.scss:84-114"
  - "material-web@875a8b6:menu/internal/controllers/menuItemController.ts:186"
  - "material-web@875a8b6:menu/internal/controllers/typeaheadController.ts:22"
  - "material-web@875a8b6:menu/internal/submenu/sub-menu.ts:56"
  - "material-web@875a8b6:menu/internal/submenu/sub-menu.ts:386-408"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-menu.scss"
  - "material-web@875a8b6:tokens/_md-comp-menu-item.scss:75-97"
  - "https://m3.material.io/components/menus"
  - "pkg:dist/api.json"
  - "pkg:src/components/MMenu.vue:285-375"
  - "pkg:src/components/MMenuItem.vue:215-245"
  - "pkg:src/composables/_useMenuNav.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "material-web@875a8b6:labs/gb/components/all.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-menu` is a popup surface positioned against an anchor element. It is a real ARIA `menu`: items are in a roving
tabindex, arrow keys wrap, typing jumps to a matching item, Escape and focus leaving close it, and focus returns to the
element that had it before opening. `md-sub-menu` nests menus. M3UI's `MMenu` covers positioning, submenus and Escape,
but has less keyboard and ARIA machinery.

Labs gb adds `md-gb-menu`, `md-gb-menu-group` and `md-gb-menu-item` (the Expressive menu, comparable to M3UI's `variant="expressive"`); they are not detailed here (source: material-web@875a8b6:labs/gb/components/all.ts).

## Material Web spec

- **Surface.** `container-color` `surface-container`, elevation `level2`, shape `corner-extra-small` (4dp), min-width
  112px (source: material-web@875a8b6:menu/internal/_menu.scss:44 and
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-menu.scss).
- **Items.** `md-menu-item` takes its tokens from list-item: min-height 56px one-line (72px two-line), 12px top and
  bottom padding, 16px leading and trailing space, 16px gap, label body-large (source:
  material-web@875a8b6:menu/internal/menuitem/_menu-item.scss:84-114 and
  material-web@875a8b6:tokens/_md-comp-menu-item.scss:75-97). Slots: `headline`, `supporting-text`,
  `trailing-supporting-text`, `start`, `end`. Selected item (`selected`, shown while a submenu is open) uses
  `secondary-container` / `on-secondary-container`.
- **Attributes (menu).** `anchor` (id) or `anchorElement`, `positioning` (`absolute` default, `fixed`, `document`,
  `popover`), `anchor-corner` (default `end-start`), `menu-corner` (default `start-start`), `x-offset`, `y-offset`,
  `no-horizontal-flip`, `no-vertical-flip`, `quick`, `open`, `has-overflow`, `typeahead-delay` (200ms),
  `stay-open-on-outside-click`, `stay-open-on-focusout`, `skip-restore-focus`, `default-focus`
  (`first-item` default, `last-item`, `list-root`, `none`), `no-navigation-wrap`. Events: `opening`, `opened`, `closing`, `closed`.
- **Attributes (item).** `type` (`menuitem` default, `option`, `button`, `link`), `href`, `target`, `disabled`,
  `keep-open`, `selected`, `typeahead-text`. Event `close-menu` bubbles and composes.
- **Sub-menu.** `md-sub-menu` wraps an `md-menu-item slot="item"` and an `md-menu slot="menu"`; `hover-open-delay`
  and `hover-close-delay` default to 400ms; `anchor-corner` `start-end`
  (source: material-web@875a8b6:menu/internal/submenu/sub-menu.ts:56).

## Keyboard and ARIA

- Host gets `role="menu"`; items get `role="menuitem"` (or `option` with `type="option"`)
  (source: material-web@875a8b6:menu/internal/menu.ts:366 and
  material-web@875a8b6:menu/internal/controllers/menuItemController.ts:186). Closed menus are `aria-hidden`.
  Non-item children must be `role="none"`; dividers need `role="separator"` and `tabindex="-1"`.
- **Arrow Up/Down** move between enabled items and **wrap** (`no-navigation-wrap` turns wrapping off); **Home/End** go to
  the first or last item (source: material-web@875a8b6:menu/internal/menu.ts:273-322). **Typeahead** matches the item
  text, `Space` is part of the query once typing started.
- **Enter / Space** activate and close unless `keep-open`; **Escape** closes (one level for submenus).
- **Sub-menus:** ArrowRight (ArrowLeft in RTL) opens and focuses the first item, ArrowLeft (ArrowRight in RTL) closes
  and returns to the parent item (source: material-web@875a8b6:menu/internal/submenu/sub-menu.ts:386-408).
- **Focus-out** closes the menu unless focus moved inside it or the anchor was clicked
  (source: material-web@875a8b6:menu/internal/menu.ts:545-580). On close, focus **returns** to the previously focused
  element (source: material-web@875a8b6:menu/internal/menu.ts:604). The trigger button is not managed: authors add
  `aria-haspopup`, `aria-expanded` and the click or keyboard handler.

## M3UI counterpart

- `MMenu`: `align` (`right` | `left`), `submenuMode` (`flyout` default | `push`), `variant` (`standard` |
  `expressive`); slots `trigger` (slot prop `open`) and `default` (source: pkg:dist/api.json). The panel is Teleported
  to `body` and positioned by the component.
- `MMenuItem`: `icon`, `shortcut`, `to`, `disabled`, `danger`, `keepOpen`, `selected`, `checked` (model),
  `selectedIcon`; events `click`, `update:checked`; slots `icon`, `default`, `children` (a submenu).
  `MMenuDivider` has `gap`. `MContextMenu` is the same at the cursor (source: pkg:dist/api.json).
- Keyboard: opening focuses the first item; document-level ArrowDown and ArrowUp move focus with wrap; Escape through
  the stack (a pushed submenu steps back first); outside `mousedown` and scrolling outside close
  (source: pkg:src/components/MMenu.vue:285-375).
- ARIA: `role` only on selectable items (`menuitemradio`, or `menuitemcheckbox` when `checked`), `aria-checked`,
  `aria-haspopup="menu"` and `aria-expanded` on items with children
  (source: pkg:src/components/MMenuItem.vue:223-240). The panel and plain items have **no** `role="menu"` /
  `menuitem` in the template (inferred from source).
- Push mode: submenus replace the panel content with a shared-axis slide and swipe-back on touch
  (source: pkg:src/composables/_useMenuNav.ts).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Roles | `menu` + `menuitem`/`option`, closed menu `aria-hidden` | none on the panel or plain items; `menuitemradio/checkbox` only for selectable items |
| Tab stop | roving tabindex (`tabindex` 0 on the active item) | ordinary buttons, first item focused on open |
| Arrows | Up/Down wrap, Home/End | Up/Down wrap; no Home/End |
| Typeahead | yes (`typeahead-delay`) | none (`typeahead` appears in no component) |
| Focus return | to previous element (`skip-restore-focus` opts out) | not handled by the menu (inferred from source) |
| Focus-out | closes unless focus stays inside | closes on outside `mousedown` and scroll, not on Tab |
| Submenu keys | ArrowRight/Left, hover delay 400ms | click or hover (flyout), back header (push); no arrow-key opening found |
| Anchoring | `anchor`, 4 `positioning` modes, corners, offsets, flip | trigger slot, `align`; Teleport to body, flips above when needed |
| Variant | one | `standard` and `expressive` (16dp corners, `MMenuDivider gap`) |
| Selected item | `secondary-container` | `tertiary-container` / `on-tertiary-container` |
| Link items | `href` / `target` | `to` (router link) |
| Disabled | `disabled` | `disabled` + 38% opacity |

## Practical notes

Warehouse actions menus (sorting, "Więcej") can use `MMenu` with plain `MMenuItem`s; touch is the main input, so
missing typeahead and Home/End matter little. For keyboard users add `aria-haspopup="menu"` and `aria-expanded` on the
trigger button yourself, because the trigger is a bare `div` wrapper with a click handler. Choose `submenuMode="push"`
on phones so nested menus do not overflow the viewport.
