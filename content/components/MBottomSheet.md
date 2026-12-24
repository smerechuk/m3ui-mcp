---
name: MBottomSheet
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Bottom sheets"
  url: "https://m3.material.io/components/bottom-sheets/overview"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MBottomSheet }
related: [MBottomSheetScaffold, MSideSheet, MDialog, MConfirmDialog, MMenu, MNavigationDrawer]
keywords: [bottom sheet, modal sheet, drawer, action sheet, slide up panel, drag handle, partial expanded, half screen, mobile panel]
sources:
  - "pkg:src/components/_MPortal.vue:1-37"
  - "pkg:src/components/MBottomSheet.vue"
  - "pkg:src/composables/_useSheetMotion.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "nuxt:dist/module.d.mts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/overlays/MBottomSheet.vue"
  - "https://m3.material.io/components/bottom-sheets/overview"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A modal sheet that slides up from the bottom over a scrim, with a drag handle, an optional title row, a scrolling body and an optional actions strip. It can open partially expanded and be dragged to full height (source: pkg:src/components/MBottomSheet.vue:2-16).

## Usage

### When to use

- Secondary content or actions on a phone that should not leave the current screen: a result of a scan, a list of options, filters, a short form.
- Details that start half-open and expand on demand (`partial`), as Compose's `ModalBottomSheet` does (source: pkg:src/components/MBottomSheet.vue:3-6).

### When not to use

- A sheet that stays visible and lets the page behind it work: `MBottomSheetScaffold` (the standard, non-modal sheet).
- A short yes/no decision: `MConfirmDialog` or `MDialog`. A short list of commands anchored to a button: `MMenu`.
- A side panel on a wide window: `MSideSheet`.
- Spec page: https://m3.material.io/components/bottom-sheets/overview (modal bottom sheet guidance).

## Anatomy and variants

- Root: teleported to `<body>`, `fixed inset-0 z-200`, a `bg-scrim/32` scrim and a panel at most 640px wide, centred, `surface-container-low`, elevation 1, top corners 28px (source: pkg:src/components/MBottomSheet.vue:361-382; lib@cdd6293:CHANGELOG.md:1663).
- Parts top to bottom: a 48px handle with a 32 by 4px bar; the header (only with `title`): an `h2` in `text-title-large` and a close button; the content (`flex-1 overflow-y-auto`, `px-6 pb-6`); the actions strip (only with the `#actions` slot) separated by a top border (source: pkg:src/components/MBottomSheet.vue:396-448).
- Height: `maxHeight` is any CSS length. Default `60vh`; with `partial` the default is the whole screen minus the top safe-area inset. The deprecated `fullHeight` means `92vh` (source: pkg:src/components/MBottomSheet.vue:35-39; pkg:src/components/MBottomSheet.vue:142-146).
- `partial`: `true` is half the screen, a number from 0 to 1 is that share (clamped). It only matters when the panel is taller than that share; a shorter sheet has a single anchor and opens fully (source: pkg:src/components/MBottomSheet.vue:143-169).
- `squareCornersWhenFull` squares the top corners while the expanded sheet fills the screen (source: pkg:src/components/MBottomSheet.vue:71-72; pkg:src/components/MBottomSheet.vue:357).

## Behavior

- State: `v-model` is open or closed. The sheet never opens itself; it emits `update:modelValue(false)` on a scrim click, on the close button, on Escape and on a drag-dismiss (source: pkg:src/components/MBottomSheet.vue:117-121; pkg:src/components/MBottomSheet.vue:372).
- Escape goes through the library's Escape stack, so a dialog or menu opened over the sheet takes it first (source: pkg:src/components/MBottomSheet.vue:120-121; lib@cdd6293:CHANGELOG.md:1173).
- Motion: enter is a spring from fully off-screen, exit a fast spring, the scrim fades with its own spring; they play as Web Animations on the compositor. A drag release carries its velocity; a drag past 100px or faster than 1000 px/s leaves the current anchor, and the last anchor dismisses (source: pkg:src/composables/_useSheetMotion.ts:1-40; pkg:src/composables/_useSheetMotion.ts:59-61; pkg:src/composables/_useSheetMotion.ts:28-40).
- With `partial`, `v-model:expanded` mirrors full (true) or partial (false); set it to move the sheet. It is emitted only when `partial` is on (source: pkg:src/components/MBottomSheet.vue:207-220).
- With `partial` the body also drags the sheet: dragging up expands before the content scrolls; dragging down with the content scrolled to its top collapses or dismisses; a mouse wheel scrolling down on a partial sheet expands it first (source: pkg:src/components/MBottomSheet.vue:281-342).
- Tapping the handle toggles partial and full when a partial state exists (with `partial` only); without `partial` the handle only drags (source: pkg:src/components/MBottomSheet.vue:260-279).
- The sheet re-anchors on content or window resize through a `ResizeObserver` and the `resize` event (source: pkg:src/components/MBottomSheet.vue:226-249).

## Styling

- Surface and shape come from roles and tokens: `bg-surface-container-low`, `shadow-elevation-1`, `rounded-t-[28px]`, the scrim `bg-scrim/32`. The handle bar is `bg-on-surface-variant` (source: pkg:src/components/MBottomSheet.vue:372-415).
- Change the height with `maxHeight`, not with a class on the panel: the panel's `max-height` is an inline style. The 640px width is fixed in the panel's classes (source: pkg:src/components/MBottomSheet.vue:381-383).
- Do not bind your own `transform` on the panel: motion writes it directly (source: pkg:src/composables/_useSheetMotion.ts:22-24).

## Accessibility

- Without `partial` the handle is not focusable and has no role. With a partial state it becomes `role="button"`, `tabindex="0"`, `aria-expanded` and an `aria-label` from `M3Locale` (`sheetExpand` or `sheetCollapse`); Enter and Space toggle (source: pkg:src/components/MBottomSheet.vue:398-414).
- The close button (only with `title`) is labelled by the `close` locale key and is 36px, below the 48px touch target (source: pkg:src/components/MBottomSheet.vue:423-431).
- Since 1.11.0 the panel is `role="dialog"` with `aria-modal="true"`, labelled by the title when there is one (`aria-labelledby`); without a title it has no name, so pass `title` or a heading. It traps focus: on open focus goes to an `[autofocus]`/`[data-autofocus]` element or the first control (the handle and the close button are skipped), Tab stays inside, and focus returns to the opener on close unless the user moved it elsewhere (source: pkg:src/components/MBottomSheet.vue:181-185; pkg:src/components/MBottomSheet.vue:374-380; pkg:src/composables/_useFocusTrap.ts:3-12).
- The title is an `h2`; do not repeat a heading with the same level inside the body without need (source: pkg:src/components/MBottomSheet.vue:422).

## SSR / Nuxt

- Auto-imported as `<MBottomSheet>`. It is Teleported to `<body>` and uses `window`, `ResizeObserver` and Web Animations only in hooks or handlers; with `modelValue` initially true the server emits it into Vue's teleport buffer, so open it after mount (in an event handler) (inferred from source: pkg:src/components/MBottomSheet.vue:245-249; pkg:src/components/MBottomSheet.vue:361-363).
- Locale strings (`close`, `sheetExpand`, `sheetCollapse`) come from `useLocale`; they are English unless a locale is installed; a preset code in the Nuxt module (or a preset in `createM3UI`) gives the translated strings (see the `app-locale` recipe) (source: nuxt:dist/module.d.mts:4-23).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Details</MButton>
  <MBottomSheet v-model="open" title="Item details">
    <p class="text-body-large text-on-surface">Sheet content.</p>
  </MBottomSheet>
</template>
```

### Typical: content with an actions strip

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const reason = ref('')
</script>

<template>
  <MButton variant="tonal" @click="open = true">Report missing</MButton>
  <MBottomSheet v-model="open" title="Report missing stock" max-height="70dvh">
    <label class="block text-label-large text-on-surface-variant" for="reason">Reason</label>
    <textarea id="reason" v-model="reason" class="mt-2 w-full rounded-lg border border-outline bg-surface p-3 text-body-large" rows="3" />
    <template #actions>
      <div class="flex justify-end gap-2">
        <MButton variant="text" @click="open = false">Cancel</MButton>
        <MButton :disabled="!reason" @click="open = false">Report</MButton>
      </div>
    </template>
  </MBottomSheet>
</template>
```

### Advanced: partially expanded sheet with a long list

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
const expanded = ref(false)
const lines = Array.from({ length: 30 }, (_, i) => ({ id: i, name: `Item ${i + 1}` }))
</script>

<template>
  <MBottomSheet v-model="open" v-model:expanded="expanded" title="To pick" :partial="0.4" square-corners-when-full>
    <MList>
      <MListItem v-for="line in lines" :key="line.id" :title="line.name" />
    </MList>
  </MBottomSheet>
</template>
```

### Scenario: scan result on the picker's phone

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const scanned = ref<{ sku: string; name: string; qty: number } | null>(null)

function onScan(sku: string) {
  scanned.value = { sku, name: '', qty: 1 }
  open.value = true
}
defineExpose({ onScan })
</script>

<template>
  <MBottomSheet v-model="open" title="Scanned" max-height="50dvh">
    <p class="text-headline-small text-on-surface">{{ scanned?.sku }}</p>
    <template #actions>
      <div class="flex gap-3">
        <MButton class="flex-1" size="lg" @click="open = false">Pick</MButton>
        <MButton class="flex-1" size="lg" variant="outlined" @click="open = false">Skip</MButton>
      </div>
    </template>
  </MBottomSheet>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Filters</MButton>
  <MBottomSheet v-model="open" title="Filters" partial>
    <MChip type="filter" v-for="s in ['New', 'Urgent']" :key="s">{{ s }}</MChip>
  </MBottomSheet>
</template>
```

## Pitfalls

- Forgetting `v-model`: without it the sheet cannot close, since all closing paths only emit `update:modelValue(false)` (source: pkg:src/components/MBottomSheet.vue:117-119).
- `partial` is ignored for a sheet shorter than the partial share, and `update:expanded` only fires when `partial` is set (source: pkg:src/components/MBottomSheet.vue:163-169; pkg:src/components/MBottomSheet.vue:210).
- With `partial` the panel gets `touch-none` and the body `overscroll-y-contain`: nested horizontally scrolling content works (`pan-x`), but your own vertical drag gestures inside the body compete with the sheet (source: pkg:src/components/MBottomSheet.vue:288-295; pkg:src/components/MBottomSheet.vue:382).
- `fullHeight` is deprecated; use `max-height="92vh"` (source: pkg:src/components/MBottomSheet.vue:39; lib@cdd6293:CHANGELOG.md:1287).
- Use `dvh` units in `maxHeight` on phones, so the browser address bar does not hide the bottom of the sheet (the default `60vh` uses `vh`) (inferred from source: pkg:src/components/MBottomSheet.vue:146).
- Opening several sheets at once stacks them at the same `z-200`; open one at a time (inferred from source: pkg:src/components/MBottomSheet.vue:363).
- The component follows Compose's `BottomSheet` motion and shape rather than the web spec; behaviour such as the Escape key and the partial state are library choices, not M3 web rules.
- The only root node is the library's portal to `<body>`, which takes no attributes: `class`, `style` and other attributes on `<MBottomSheet>` are dropped without a warning and never style the panel. The panel is `relative mx-auto w-full max-w-[640px]`, the content box is `flex-1 overflow-y-auto px-6 pb-6`, and the header row appears only with `title` (source: pkg:src/components/MBottomSheet.vue:361-381; pkg:src/components/MBottomSheet.vue:421-437; pkg:src/components/_MPortal.vue:12-15).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/overlays/MBottomSheet.vue; site: https://m3ui.dev/components/overlays/mbottomsheet.
- Example apps that use it: `automations`, `flick`, `floor`, `music`, `photo`, `recipes`, `shifts` (https://m3ui.dev/examples).
