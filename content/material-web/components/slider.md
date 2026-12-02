---
id: material-web-slider
kind: spec
group: material-web
title: "Slider: md-slider, md-gb-slider"
titlePl: "Suwak"
summary: "Stable md-slider is the pre-Expressive slider (4dp track, 20dp round handle) built on native range inputs; Expressive tokens use a 4×44dp bar handle and track heights 16/24/40/56/96dp for sizes xs–xl."
mdElements: [md-slider, md-gb-slider]
mdStatus: stable
m3ui: [MSlider, MSeekBar]
m3: { component: "Sliders", url: "https://m3.material.io/components/sliders", expressive: true }
keywords: [slider, range slider, value label, ticks, step, continuous, discrete, centered slider, suwak, zakres, wartość, krok, przedział]
sources:
  - "material-web@875a8b6:docs/components/slider.md:62-112"
  - "material-web@875a8b6:docs/components/slider.md:161-219"
  - "material-web@875a8b6:slider/internal/slider.ts:468"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-slider.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-xsmall.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-small.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-medium.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-large.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-xlarge.scss"
  - "material-web@875a8b6:labs/gb/components/slider/slider-element.ts:110-149"
  - "material-web@875a8b6:labs/gb/components/slider/slider.ts:13-16"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSlider.vue:184-189"
  - "pkg:src/components/MSlider.vue:323-345"
  - "pkg:src/components/MSlider.vue:576-583"
  - "pkg:src/components/MSlider.vue:749-758"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-*.scss"
  - "pkg:src/components/MSlider.vue"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A slider picks a value or a range from a continuous or stepped scale. Stable Material Web still ships the
pre-Expressive look; its labs `md-gb-slider` and the latest tokens follow M3 Expressive, which M3UI's `MSlider` also
implements (bar thumb, thick rounded track with a gap, sizes xs–xl).

## Material Web spec

**Stable `md-slider`** (v0_192 tokens): active and inactive track 4px, round handle 20×20px, state layer 40px, value
label container 28px (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-slider.scss). Attributes: `min`
(0), `max` (100), `value`, `range` with `value-start`/`value-end`, `step` (1), `ticks`, `labeled`, `value-label`
(`-start`, `-end`), `aria-label-start/-end`, `aria-valuetext-start/-end`, `name-start/-end`
(source: material-web@875a8b6:docs/components/slider.md:161-219). Built on native `<input type="range">`
(source: material-web@875a8b6:slider/internal/slider.ts:468), so keyboard behaviour (arrows, Page Up/Down, Home/End)
and form participation come from the platform.

**Expressive** (tokens latest): handle 4×44px bar (`corner-full`), track heights per size:

| Size | Track | Track outer corner | Handle height |
|---|---|---|---|
| xsmall | 16px | 8px | 44px |
| small | 24px | 8px | 44px |
| medium | 40px | 12px | 44px |
| large | 56px | 16px | 68px |
| xlarge | 96px | 28px | 108px |

(source: material-web@875a8b6:tokens/versions/latest/sass/_md-comp-slider-*.scss). `md-gb-slider` adds `size`
(`xs…xl`, default `xs`), `orientation` (`horizontal | vertical`), `range`, `centered`, `ticks`, `labeled`
(source: material-web@875a8b6:labs/gb/components/slider/slider-element.ts:110-149;
material-web@875a8b6:labs/gb/components/slider/slider.ts:13-16).

## M3UI counterpart

`MSlider`: `v-model` (number or `[number, number]` for range), `min`, `max`, `step`, `variant`
(`standard | range | centered`), `orientation`, `size` (`xs…xl`, default `xs`), `stops`, `showValue`, `showTooltip`,
`label`, `icon`, `thumbIcon`, `color`, `fillColor`, `thumbColor`, `disabled` (source: pkg:dist/api.json). It is a
custom `role="slider"` element with `aria-valuenow/min/max` (range: `role="group"` with two slider thumbs named by the
locale `sliderRangeStart`/`sliderRangeEnd`) (source: pkg:src/components/MSlider.vue:576-583,739-746).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Implementation | native range input(s) | custom element with ARIA slider role |
| Keyboard | native: arrows, Page Up/Down, Home/End | Arrows ±`step`, Home/End (pkg:src/components/MSlider.vue:323-345); no Page Up/Down (inferred from source) |
| Size tokens | latest: track 16/24/40/56/96, handle 44/44/44/68/108 | track 16/28/54/72/96, thumb 44/40/62/78/98 (pkg:src/components/MSlider.vue:184-189): only xs and xl tracks match MW latest |
| Range naming | `aria-label-start/-end`, `aria-valuetext-*` | locale strings for the two thumbs; no value-text props (api.json) |
| Value label | `labeled` + `value-label` | `showTooltip` (while dragging), `showValue` (beside the label) |
| Forms | `name` / `name-start` / `name-end` | v-model only |
| Centered variant | gb `centered` | `variant="centered"` |
| Icons | — | `icon` (inset, hides as the fill reaches it), `thumbIcon` |

The size-table mismatch is recorded as a source disagreement: Material Web latest tokens (design system 34.0.21) and
M3UI's per-size table give different track and thumb dimensions for sm, md and lg.

## Practical notes

Sliders are rare in a warehouse flow; quantities should be typed or stepped (`MNumberField`), not dragged.
