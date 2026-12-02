---
id: material-web-switch
kind: spec
group: material-web
title: "Switch: md-switch, md-gb-switch"
titlePl: "Przełącznik"
summary: "52×32dp track with a handle that grows 16→24→28dp (unselected, selected/with icon, pressed); native checkbox with role=switch, form-associated; optional icons."
mdElements: [md-switch, md-gb-switch]
mdStatus: stable
m3ui: [MSwitch]
m3: { component: "Switch", url: "https://m3.material.io/components/switch", expressive: false }
keywords: [switch, toggle, role switch, on off, icons, przełącznik, włącz, wyłącz, ustawienie]
sources:
  - "material-web@875a8b6:docs/components/switch.md:60-130"
  - "material-web@875a8b6:switch/internal/switch.ts:61-238"
  - "material-web@875a8b6:switch/internal/_switch.scss:49"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-switch.scss"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSwitch.vue:126-224"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A switch turns one setting on or off immediately. Material Web renders `<input type="checkbox" role="switch">`;
M3UI renders `<input type="checkbox">` without the switch role.

## Material Web spec

- Track 52×32px, `corner-full`, outline 2px `outline` when unselected; unselected track
  `surface-container-highest`, selected track `primary`
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-switch.scss).
- Handle: 16px unselected, 24px selected or with an icon, 28px pressed; state layer 40px
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-switch.scss).
- Touch target: vertical margin `max(0, (48px − 32px) / 2)` (source: material-web@875a8b6:switch/internal/_switch.scss:49).
- `icons` shows both icons, `show-only-selected-icon` only the check (source: material-web@875a8b6:switch/internal/switch.ts:61-73).
- Forms: `selected`, `name`, `value` (default `'on'`), `required`
  (source: material-web@875a8b6:switch/internal/switch.ts:61-87).

## Keyboard and ARIA

Space toggles; the input has `role="switch"` (source: material-web@875a8b6:switch/internal/switch.ts:128-134), so
screen readers say "switch, on/off". Switches are not labelled by `<label>` and need `aria-label`
(source: material-web@875a8b6:docs/components/switch.md:111-129).

## M3UI counterpart

`MSwitch`: `v-model`, `disabled`, `label`, `color` (`primary | secondary | tertiary | error`), `icon` (check in the
handle while on, default `true`) (source: pkg:dist/api.json). Track `h-8 w-[52px]` with a 2px border
(source: pkg:src/components/MSwitch.vue:202).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Role | `role="switch"` | plain checkbox (no `role`, pkg:src/components/MSwitch.vue:205-210): announced as "checkbox, checked" (inferred from source) |
| Icons | `icons` (both), `show-only-selected-icon` | `icon` boolean: check only; no "off" icon |
| Default icon | none | check icon shown by default (`icon` default `true`) |
| Forms | `name`, `value`, `required` | v-model only |
| Labelling | `aria-label` needed | wrapping `<label>` with `label` text |
| Focus | md-focus-ring | `peer-focus-visible:ring-2 ring-secondary` on a 40px circle around the handle (pkg:src/components/MSwitch.vue:220) |

## Practical notes

Settings such as "Dźwięk po skanie" fit a switch. The internal input cannot be given `role="switch"` from outside
(attributes on `MSwitch` land on the root `<label>`, inferred from source: pkg:src/components/MSwitch.vue:126); keep
the label self-explanatory so the checkbox announcement is still clear.
