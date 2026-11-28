---
id: store
title: "Store"
uses: [MStepper, MTextField, MMaskField, MSelect, MRadioGroup, MSimpleCarousel, MSupportingPane, MSideSheet, MLightbox, MRating, MResult]
components: [MAvatar, MBadge, MButton, MCheckbox, MChip, MIcon, MIconButton, MLightbox, MLoadingIndicator, MMaskField, MNumberField, MRadioGroup, MRating, MResult, MSearchField, MSegmentedButton, MSelect, MSideSheet, MSimpleCarousel, MSlider, MStepper, MSupportingPane, MSwitch, MTextField, MTooltip]
composables: [useToast]
patterns: [multi-step-checkout, step-validation, filters-pane-or-sheet, supporting-pane, mask-field, gallery-lightbox, result-screen]
packioRelevance: high
source:
  path: "src/examples/store"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/store"
  site: "https://m3ui.dev/examples/store"
keywords: [store, shop, checkout, stepper, supporting pane, filters, validation, mask field, sklep, koszyk, kreator, filtry, walidacja formularza, zamówienie]
sources:
  - "docs@51b7fdc:src/examples/store/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:102-110"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Store

## Summary

A home-goods shop from browsing to checkout: a hero carousel, filters beside the grid (in a sheet on phones), product pages with a gallery and reviews, a cart with coupons and a four-step checkout with validated forms. (source: docs@51b7fdc:src/examples/store/README.md:23-32; docs@51b7fdc:src/examples/registry.ts:102-110)

## What it shows

- Filters from one `MSupportingPane` with `single-pane="sheet"`: a pane beside the grid on wide windows, a bottom sheet on phones. (source: docs@51b7fdc:src/examples/store/README.md:23-32)
- A four-step checkout in `MStepper`: each step is validated when Continue is pressed, errors show on the fields and on the step, and completed steps can be revisited from the stepper or from the review's Edit buttons. (source: docs@51b7fdc:src/examples/store/README.md:23-32)
- Forms from `MTextField`, `MMaskField`, `MSelect`, `MRadioGroup` and `MNumberField`; the finish is an `MResult` screen. (source: docs@51b7fdc:src/examples/registry.ts:102-110)
- Product pictures generated per product and color, three views in `MLightbox`, a cart with coupon codes and a shipping threshold. (source: docs@51b7fdc:src/examples/store/README.md:23-32)

## Patterns worth reusing

- Validate a step on Continue, not on every keystroke, and mark the failed step in the stepper. (source: docs@51b7fdc:src/examples/store/README.md:23-32)
- One component that is a side pane or a sheet by window size, instead of two implementations. (source: docs@51b7fdc:src/examples/store/README.md:23-32)
- A "fill with test data" shortcut for demos; do not carry it into production screens. (source: docs@51b7fdc:src/examples/store/README.md:23-32)

## Relevance for Packio

High. The wizard with per-step validation is the model for any multi-step flow, and the filter pane that becomes a sheet on phones is the pattern for the order list filters. `MMaskField` fits formatted codes and numbers.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/store (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/store
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/store/README.md
