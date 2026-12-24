---
id: booking
title: "Booking"
uses: [MSlotPicker, MStepper, MCountdown, MRating, MShape, MChip, MTextField, MConfirmDialog, MDialog, MResult, MNavigationSuite, useConfetti]
components: [MAvatar, MButton, MChip, MConfirmDialog, MCountdown, MDialog, MEmptyState, MIcon, MIconButton, MNavigationSuite, MRating, MResult, MShape, MSlotPicker, MStepper, MSwitch, MTextField, MTooltip]
composables: [useConfetti, useDevice, useTheme, useToast]
patterns: [availability-like-an-api, any-barber, changing-your-mind, nothing-real]
relevance: medium
source:
  path: "src/examples/booking"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/booking"
  site: "https://m3ui.dev/examples/booking"
keywords: [booking, example app, slot picker, stepper, countdown, rating, shape, chip, text field, confirm dialog]
sources:
  - "docs@e5c48b9:src/examples/booking/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:193-199"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Booking

## Summary

Notch, a barbershop's booking app: services with extras, a barber or whoever is free first, a time from each barber's real diary (booked times struck through, loaded like an API), a summary beside the steps, then your visits with a countdown, reschedule, cancel with Undo, ratings and book again. (source: docs@e5c48b9:src/examples/registry.ts:193-199)

## What it shows

- **Availability like an API.** `availability(barber, minutes)` returns a function of the date that resolves after a short wait, so `MSlotPicker` shows its loading state. A slot is booked when the whole service (with extras) would overlap something already taken; your own appointments count too, except the one being moved. (source: docs@e5c48b9:src/examples/booking/README.md:32-34)
- **Any barber.** A time is free when at least one barber is; once picked, `assign()` gives it to the first one free, and the summary shows who. (source: docs@e5c48b9:src/examples/booking/README.md:35-36)
- **Changing your mind.** Changing the service, the extras or the barber clears the picked time (the length or the diary changed). The stepper only lets you go back to steps already done. (source: docs@e5c48b9:src/examples/booking/README.md:37-38)
- **Nothing real.** The shop, barbers and clients are made up and nothing leaves the browser; the calendar file is built in the page. (source: docs@e5c48b9:src/examples/booking/README.md:39-40)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/booking
- Live: https://m3ui.dev/examples/booking
