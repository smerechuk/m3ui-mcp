---
id: material-web-app-bar
kind: spec
group: material-web
title: "App bar: md-gb-app-bar (labs gb, Expressive)"
titlePl: "Górny pasek aplikacji"
summary: "Labs gb top app bar with size sm/md/lg (64dp one row; 112/120dp flexible two-row, 136/152dp with subtitle) and a 56dp search variant; slots leading, trailing, subtitle, search; no ARIA role of its own; M3UI MTopAppBar offers center/small/medium/large, scroll behaviours and a navigation event."
mdElements: [md-gb-app-bar]
mdStatus: labs-gb
m3ui: [MTopAppBar, MAppBar, MAppBarWithSearch, MBottomAppBar, MSearchBar]
m3: { component: "App bars", url: "https://m3.material.io/components/app-bars", expressive: true }
keywords: [app bar, top app bar, toolbar, title, subtitle, search app bar, scrolled, flexible, expressive, labs gb, pasek aplikacji, górny pasek, tytuł, podtytuł, wyszukiwanie, przewijanie]
sources:
  - "material-web@875a8b6:labs/gb/components/appbar/app-bar-element.ts:60-140"
  - "material-web@875a8b6:labs/gb/components/appbar/app-bar.ts:12-50"
  - "material-web@875a8b6:labs/gb/components/appbar/_app-bar-tokens.scss:15-110"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/app-bars"
  - "pkg:dist/api.json"
  - "pkg:src/components/MTopAppBar.vue:60-120"
  - "pkg:src/components/MTopAppBar.vue:230-260"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The top app bar carries the page title, a navigation icon and actions. Stable Material Web never shipped one (it is on
the frozen roadmap); `labs/gb` has an Expressive `md-gb-app-bar` built from the latest tokens.

## Material Web spec

- `size`: `sm` (default, one row, container 64px), `md` ("medium flexible", 112px, 136px with a subtitle), `lg` ("large
  flexible", 120px, 152px with a subtitle). `variant`: `standard` | `search` (56px, a search field in the
  `search` slot). `scrolled` (boolean) switches the container to its scrolled styling (source:
  material-web@875a8b6:labs/gb/components/appbar/_app-bar-tokens.scss:21-108 and
  material-web@875a8b6:labs/gb/components/appbar/app-bar-element.ts:70-72).
- Colour `surface`, elevation level 0, shape `corner-none`; `scrolled` adds the `app-bar-scrolled` class, which restyles the container (values in `app-bar.scss`).
- Slots: `leading` (navigation icon), default (title), `subtitle` (only in `md`/`lg`), `trailing` (actions), `search`.
  `md`/`lg` render two rows: icons on top, title below.
- Scroll behaviour (collapse on scroll) is **not** implemented: the author toggles `scrolled`.

## Keyboard and ARIA

The element renders a plain `div` (`part="app-bar"`) with no `role="banner"`, no heading semantics; wrap the title in
a heading element (`<h1>`) and place the bar in a `<header>`. Icon buttons in `leading` / `trailing` need
`aria-label`. Labs: experimental (source: material-web@875a8b6:labs/README.md:3-6).

## M3UI counterpart

- `MTopAppBar`: `title`, `subtitle`, `variant` (`center` | `small` default | `medium` | `large`), `flexible`,
  `titleAlignment`, `navigationIcon`, `navigationLabel`, `elevated`, `bordered`, `scrollBehavior` (`pinned` |
  `enter-always` | `exit-until-collapsed`), `scrollTarget`; event `navigation`; slots `navigation`, `title`,
  `subtitle`, `actions` (source: pkg:dist/api.json).
- Root is a `<header>`; the one-row bar is `h-16` (64dp); medium and large use two rows whose heights follow the spring
  collapse state (`TopAppBarState`, source: pkg:src/components/MTopAppBar.vue:68-120 and :230-260). The big title row is
  `aria-hidden` while collapsed.
- `MAppBar` is the generic slot bar; `MAppBarWithSearch` and `MSearchBar` cover the search variant; `MBottomAppBar` the
  bottom one.

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Sizes | `sm` / `md` / `lg` | `center`, `small`, `medium`, `large` (+ `flexible`) |
| Subtitle | `md`/`lg` only | `subtitle` prop/slot |
| Scroll collapse | none; `scrolled` flag | built in (`scrollBehavior`, `scrollTarget`) |
| Navigation icon | `leading` slot | `navigationIcon` + `navigationLabel` + `navigation` event |
| Search | `variant="search"` slot | `MAppBarWithSearch` / `MSearchBar` components |
| Element | `div` | `<header>` |
| Status | labs, experimental | stable |

## Practical notes

Use `MTopAppBar` per page with `definePageMeta` titles; set `navigationLabel` so the back button has a name. Check that
the page has one `<h1>`: the bar does not guarantee it.
