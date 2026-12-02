---
id: material-web-list
kind: spec
group: material-web
title: "List: md-list, md-list-item"
titlePl: "Lista"
summary: "Vertical list of 56/72/88dp rows (one to three lines) with overline, headline, supporting text and start/end slots; items are text, button or link; roving tabindex with wrapping arrows, Home/End; M3UI MList/MListItem adds expandable, segmented, selectable (listbox) and trailing controls."
mdElements: [md-list, md-list-item, md-gb-list, md-gb-list-item]
mdStatus: stable
m3ui: [MList, MListItem, MListGroup, MListSubheader]
m3: { component: "Lists", url: "https://m3.material.io/components/lists", expressive: false }
keywords: [list, list item, one-line, two-line, three-line, supporting text, overline, leading, trailing, avatar, divider, roving tabindex, lista, element listy, wiersz, awatar, rozdzielacz, wiersze]
sources:
  - "material-web@875a8b6:docs/components/list.md:1-440"
  - "material-web@875a8b6:list/internal/list.ts:25-70"
  - "material-web@875a8b6:list/internal/list-controller.ts:78-200"
  - "material-web@875a8b6:list/internal/listitem/list-item.ts:120-160"
  - "material-web@875a8b6:list/internal/listitem/list-item.ts:203-205"
  - "material-web@875a8b6:list/internal/listitem/_list-item.scss:116-125"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-list.scss"
  - "https://m3.material.io/components/lists"
  - "pkg:dist/api.json"
  - "pkg:src/components/MList.vue:64-236"
  - "pkg:src/components/MListItem.vue:138-160"
  - "pkg:src/components/MListItem.vue:207-216"
  - "pkg:src/components/MListItem.vue:365-448"
  - "material-web@875a8b6:labs/gb/components/all.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-list` is a `role="list"` container whose `md-list-item` children render as `li`, `a` or `button` depending on
`type` (`text` default, `button`, `link`). It provides rows of one, two or three lines with leading and trailing
content. M3UI covers the same visual ground and adds expandable rows, segmented lists, selectable (listbox) lists and
built-in trailing checkbox/switch.

Labs gb also has `md-gb-list` and `md-gb-list-item` on the latest (Expressive) tokens; they are not detailed here (source: material-web@875a8b6:labs/gb/components/all.ts).

## Material Web spec

- **Row height** (`list-item` tokens): one-line min 56px, two-line 72px, three-line 88px; `top-space` and
  `bottom-space` 12px, `leading-space` and `trailing-space` 16px
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-list.scss and
  material-web@875a8b6:list/internal/listitem/_list-item.scss:116-125).
- **Leading media.** Avatar (`primary-container` / `on-primary-container`, `corner-full`), image 56×56px, video
  100×56px (small) or 100×69px (large), icon `on-surface-variant`.
- **Colours.** Container `surface`, elevation `level0`, label `on-surface`, supporting text and overline
  `on-surface-variant`; hover 8%, focus and pressed 12% state layers (v0_192 values; see `tokens.md`), dragged
  container `level4`; disabled label 30% and icons 38% opacity.
- **Dividers.** `md-divider` between items with `divider-leading-space` and `divider-trailing-space` 16px (use the
  `inset` attribute of `md-divider`).
- **Slots of `md-list-item`:** `start`, `end`, `overline`, `headline` (or default), `supporting-text`,
  `trailing-supporting-text` (source: material-web@875a8b6:list/internal/listitem/list-item.ts:203-205).
- **Attributes.** `type`, `href`, `target`, `disabled`; no selection state (use `md-menu-item type="option"` or build
  with checkboxes in the `start` or `end` slot).

## Keyboard and ARIA

- `md-list` gets `role="list"`; every row gets `role="listitem"` regardless of `type`, "until the browser can announce
  button and link inside list items" (source: material-web@875a8b6:list/internal/listitem/list-item.ts:143 and the
  TODO above it).
- Roving tabindex: only the active interactive item has `tabindex=0`; text rows and disabled rows have `-1`
  (source: material-web@875a8b6:list/internal/list.ts:37-58).
- **ArrowDown / ArrowRight** next, **ArrowUp / ArrowLeft** previous (swapped in RTL), **Home** first, **End** last,
  wrapping at the ends by default (source: material-web@875a8b6:list/internal/list-controller.ts:160-200 and
  material-web@875a8b6:list/internal/list-controller.ts:112). Only non-disabled, non-`text` items are reachable.

## M3UI counterpart

- `MList`: `dense`, `dividers` (`boolean | 'inset'`), `nav`, `segmented`, `selectable`, `selected` (model),
  `lines` (1 | 2 | 3) (source: pkg:dist/api.json). `selectable` turns the list into a `listbox`
  (`role="listbox"`) with options, one Tab stop (selected or first), ArrowUp/Down, Home, End and Enter/Space
  (source: pkg:src/components/MList.vue:64-236). Otherwise `role="list"`.
- `MListItem`: `title`, `overline`, `subtitle`, `description`, `lines`, `icon`, `leading`, `avatarName`, `image`,
  `iconContainerColor`, `trailingIcon`, `trailingText`, `trailing`, `trailingValue` (model), `value`, `active`,
  `disabled`, `clickable`, `href`, `to`, `expandable`, `expanded` (model), `indent`; events `click`,
  `update:expanded`, `update:trailingValue`; slots `leading`, `overline`, `default`, `trailing`, `children`
  (source: pkg:dist/api.json). Min heights `min-h-14` (56dp), `min-h-18` (72dp), `min-h-22` (88dp)
  (source: pkg:src/components/MListItem.vue:207).
- Row semantics: option (inside a selectable list with `value`), `button` (clickable or with a click listener),
  link (`href`/`to`, rendered as a link), otherwise `listitem`; expandable rows are `role="button"` with
  `aria-expanded` and `aria-controls` (source: pkg:src/components/MListItem.vue:138-160 and
  pkg:src/components/MListItem.vue:365-376). Enter and Space activate buttons and options.
- `MListGroup` and `MListSubheader` group rows; in a `segmented` list each group is a rounded run with a 2dp gap.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Row heights | 56 / 72 / 88px | `min-h-14` / `min-h-18` / `min-h-22` (same dp), `dense` shrinks |
| Row element | `li`, `button` or `a`, all `role="listitem"` | `li`, `div role=button`, link, `role=option` as needed |
| Arrow navigation | arrows Left/Right and Up/Down, Home/End, wrap, all interactive items | only in `selectable` lists (Up/Down, Home/End, no wrap); other lists use plain Tab |
| Selection | none | `selectable` + `selected` v-model, `active` |
| Expansion | none | `expandable` / `expanded` / `children` slot, `indent` |
| Trailing controls | any element in `end` | `trailing` = `icon | text | switch | checkbox` (switch and checkbox bind `trailingValue`) |
| Leading media | slot `start` (avatar, image, video) | `leading` = `icon | avatar | checkbox | radio | image | icon-container` (`avatarName`, `image` 56×56 `rounded-md`, `iconContainerColor`) |
| Dividers | separate `md-divider` | `dividers` prop (`inset` variant) |
| Segmented groups | no (not in v0_192) | `segmented`, `MListGroup` |
| Subheaders | none | `MListSubheader` |
| Text slots | `headline`, `supporting-text`, `trailing-supporting-text`, `overline` | `title`, `subtitle`, `description`, `overline`, `trailingText` |

## Practical notes

Order and basket lists are `MList` with `lines="2"`; mark a row interactive with `clickable` or a `click` listener so it
gets `role="button"` and a Tab stop. For a "pick one" list prefer `selectable` (real listbox keyboard) over rows with
radio buttons. Do not copy Material Web `type="button"` or `slot="headline"`: they do not exist in M3UI.
