---
id: material-web-progress
kind: spec
group: material-web
title: "Progress: md-linear-progress, md-circular-progress"
titlePl: "Wskaźnik postępu"
summary: "Linear (4dp track and indicator) and circular (48dp, 4dp stroke) progress with value/max (0–1 default), indeterminate and four-color modes, role=progressbar with aria-valuemin/max/now; M3UI MProgressBar and MCircleProgressBar use a 0–100 value, add wavy variants, and take label as visible text."
mdElements: [md-linear-progress, md-circular-progress]
mdStatus: stable
m3ui: [MProgressBar, MCircleProgressBar, MLoadingIndicator, MPageProgress]
m3: { component: "Progress indicators", url: "https://m3.material.io/components/progress-indicators", expressive: true }
keywords: [progress, progress bar, linear, circular, spinner, indeterminate, determinate, four color, progressbar role, buffer, wskaźnik postępu, pasek postępu, koło, ładowanie, nieokreślony, wartość]
sources:
  - "material-web@875a8b6:docs/components/progress.md:1-410"
  - "material-web@875a8b6:progress/internal/progress.ts:20-65"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-linear-progress-indicator.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-circular-progress-indicator.scss"
  - "https://m3.material.io/components/progress-indicators"
  - "pkg:dist/api.json"
  - "pkg:src/components/MProgressBar.vue:9-31"
  - "pkg:src/components/MProgressBar.vue:362-407"
  - "pkg:src/components/MCircleProgressBar.vue:12-45"
  - "pkg:src/components/MCircleProgressBar.vue:306-316"
  - "pkg:src/components/MLoadingIndicator.vue:185-195"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Both Material Web indicators share one base class with `value`, `max`, `indeterminate` and `four-color`, and render
`role="progressbar"`. Stable Material Web only has the classic flat indicators; the Expressive wavy forms and the
shape-morphing loading indicator exist only in M3UI.

## Material Web spec

- **Linear**: active indicator and track both 4px high, `corner-none`; indicator `primary`, track
  `surface-container-highest` (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-linear-progress-indicator.scss).
- **Circular**: 48px, 4px stroke, indicator `primary`, no track (source:
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-circular-progress-indicator.scss).
- **Four-colour** indeterminate cycles `primary`, `primary-container`, `tertiary`, `tertiary-container`.
- **API.** `value` (0 to `max`), `max` (default 1), `indeterminate`, `four-color`. Value is a fraction of `max`, not a
  percentage (source: material-web@875a8b6:progress/internal/progress.ts:22-40).
- Colours and size are set with `--md-linear-progress-*` and `--md-circular-progress-*` tokens.

## Keyboard and ARIA

Not focusable. The inner element has `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax=max`,
`aria-valuenow=value` (omitted when indeterminate), and forwards `aria-label` / `aria-description` set on the host
(source: material-web@875a8b6:progress/internal/progress.ts:44-55). Always give an `aria-label`
describing what is loading; announcements of value changes depend on the screen reader.

## M3UI counterpart

- `MProgressBar`: `value` (0–100; omit for indeterminate), `indeterminate`, `color` (`primary`, `secondary`,
  `tertiary`, `error`, or a colour), `trackColor`, `variant` (`linear` default | `wavy`), `label`, `thickness`
  (default 4) (source: pkg:src/components/MProgressBar.vue:9-31). The value is clamped to 0–100 and
  eased on animation frames; the track starts a 4dp gap after the active bar.
- `MCircleProgressBar`: `value`, `indeterminate`, `color`, `trackColor`, `variant` (`wavy` default | `circle`),
  `label`, `size` (default 48 wavy, 40 circle), `thickness` (default 4); default slot centres content (otherwise a
  percentage label) (source: pkg:src/components/MCircleProgressBar.vue:12-45).
- Both carry `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow` (omitted when
  indeterminate) (source: pkg:src/components/MProgressBar.vue:372-375 and
  pkg:src/components/MCircleProgressBar.vue:312-314). `label` is rendered as visible `label-small` text above the bar
  and is **not** wired as `aria-label` on the progressbar element (inferred from source).
- `MLoadingIndicator` is the Expressive morphing-shape spinner with `role="status"` and `aria-label` (default
  locale "loading") (source: pkg:src/components/MLoadingIndicator.vue:192-193).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Value range | `value` / `max` (fraction, default `max` 1) | 0–100, no `max` |
| Indeterminate | `indeterminate` only | `indeterminate` or omit `value` |
| Four-colour | `four-color` | none |
| Wavy (Expressive) | not in stable | `variant="wavy"` (default for the circle) |
| Colour | CSS tokens only | `color` prop (4 roles or a colour), `trackColor` |
| Linear track | flat, flush with the indicator | 4dp gap between bar and track |
| Circular size | 48px | 48 (wavy) or 40 (circle), `size` prop |
| Thickness | 4px token | `thickness` prop (default 4) |
| Name for assistive tech | `aria-label` on the element | `label` shows text only; add `aria-label` via attrs (the root is a `div`, so check where it lands) |
| Loading shape | none | `MLoadingIndicator` (`role="status"`) |

## Practical notes

For synchronisation and scan upload use `MProgressBar` with a real `value`; for "waiting for Base" use the indeterminate
form. Pair either with a text status line ("Wysyłanie…") because the progressbar name is not set from `label`.
Prefer `variant="linear"` in dense tables and the wavy forms in empty states.
