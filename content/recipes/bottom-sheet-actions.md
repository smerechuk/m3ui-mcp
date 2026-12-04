---
id: bottom-sheet-actions
title: "Bottom sheet with actions"
devices: [phone, tablet, desktop]
components: [MBottomSheet, MList, MListItem, MButton, MIconButton, MMenu, MMenuItem, MSideSheet]
composables: [useWindowSizeClass, useToast]
guidelines: [layout-adaptive, accessibility, motion]
keywords: [bottom sheet, action sheet, modal sheet, row actions, context menu, side sheet, partial sheet]
sources:
  - "https://m3.material.io/components/bottom-sheets/overview"
  - "https://m3.material.io/components/side-sheets/overview"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/components/MBottomSheet.vue:2-12"
  - "pkg:src/components/MBottomSheet.vue:23-53"
  - "pkg:src/components/MBottomSheet.vue:222-297"
  - "pkg:src/components/MListItem.vue:46-54"
  - "pkg:src/components/MListItem.vue:208-211"
  - "pkg:src/components/MDialog.vue:161-166"
  - "pkg:src/components/MSnackbar.vue:24"
  - "pkg:src/composables/_useFocusTrap.ts"
verified:
  by: "B8"
  at: "2026-11-26"
  method: source-read
---

## When

Use a modal bottom sheet on a phone for a short list of actions on one item (open, print, report a problem, delete), for a secondary choice (sort and filter options), or for a form of a few fields that does not deserve a page. It keeps the context visible behind a scrim and is reachable with a thumb.

On a wide window replace it with a menu (`MMenu`) for actions or a side sheet (`MSideSheet`) for a form. Do not put the primary task of a screen in a sheet, and do not stack a sheet on a sheet.

## Components

- `MBottomSheet`: `v-model`, `title`, `maxHeight` (default 60vh), `partial` (opens a tall sheet partly expanded, then drag up), `v-model:expanded`; slots `default` (scrollable) and `actions` (a bordered footer). It is teleported to the body, capped at 640 px wide with 28 px top corners, closes on scrim click, drag down, Escape and the title's close button (source: pkg:src/components/MBottomSheet.vue:2-12; pkg:src/components/MBottomSheet.vue:23-53; pkg:src/components/MBottomSheet.vue:222-297).
- `MList` and `MListItem`: the action rows; `icon`, `title`, `@click`. An item with `leading="icon-container"` and `iconContainerColor="error"` marks the destructive one (source: pkg:src/components/MListItem.vue:46-54).
- `MMenu` with `MMenuItem` (`danger`): the wide-window equivalent. `MSideSheet`: a panel from the right edge for forms, with `title`, `width`, slots `header`, `default`, `actions`.
- `useWindowSizeClass()` (Nuxt: `useM3WindowSizeClass`): chooses sheet or menu. `useToast`: the result of an action.

## M3 guideline

A modal bottom sheet is a surface anchored to the bottom edge that holds secondary content or actions and blocks the screen behind it; it must be dismissible by drag, scrim and a back gesture or key, and the content below it stays the context (source: https://m3.material.io/components/bottom-sheets/overview). On larger windows M3 moves such content to a side sheet or a menu (source: https://m3.material.io/components/side-sheets/overview; https://m3.material.io/components/menus/overview). M3UI implements the drag handle, the partial state and Escape. It does not mark the sheet as a dialog for assistive technology (no `role="dialog"` or `aria-modal` in the template, inferred from source: pkg:src/components/MBottomSheet.vue:222-297), so give the first element in the sheet a clear heading.

## Code

### Row actions: sheet on a phone, menu on a wide window (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// app/components/OrderActions.vue
const props = defineProps<{ orderId: string, orderNumber: string }>()
const emit = defineEmits<{ open: [], remove: [] }>()

const toast = useM3Toast()
const { widthClass } = useM3WindowSizeClass()
const asSheet = computed(() => widthClass.value === 'compact')
const sheetOpen = ref(false)

async function print() {
  sheetOpen.value = false
  await $fetch(`/api/orders/${props.orderId}/label`, { method: 'POST' })
  toast.success(`Wysłano etykietę ${props.orderNumber} do druku`)
}

function remove() {
  // Close the sheet first: the confirmation dialog (z-50) renders under the sheet (z-200).
  sheetOpen.value = false
  emit('remove')
}
</script>

<template>
  <template v-if="asSheet">
    <MIconButton icon="more_vert" label="Akcje zamówienia" @click="sheetOpen = true" />
    <MBottomSheet v-model="sheetOpen" :title="`Zamówienie ${orderNumber}`">
      <MList>
        <MListItem icon="open_in_new" title="Otwórz" @click="sheetOpen = false; emit('open')" />
        <MListItem icon="print" title="Drukuj etykietę" @click="print" />
        <MListItem
          leading="icon-container"
          icon="delete"
          icon-container-color="error"
          title="Usuń zamówienie"
          @click="remove"
        />
      </MList>
    </MBottomSheet>
  </template>

  <MMenu v-else>
    <template #trigger>
      <MIconButton icon="more_vert" label="Akcje zamówienia" />
    </template>
    <MMenuItem icon="open_in_new" @click="emit('open')">Otwórz</MMenuItem>
    <MMenuItem icon="print" @click="print">Drukuj etykietę</MMenuItem>
    <MMenuItem icon="delete" danger @click="remove">Usuń zamówienie</MMenuItem>
  </MMenu>
</template>
```

### Sheet with a small form and a footer of actions (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const props = defineProps<{ orderNumber: string }>()
const emit = defineEmits<{ report: [reason: string] }>()

const reasons = ['Brak towaru', 'Uszkodzony towar', 'Błędny adres']
const reason = ref<string | null>(null)
watch(open, (value) => {
  if (value) reason.value = null
})

function submit() {
  if (!reason.value) return
  emit('report', reason.value)
  open.value = false
}
</script>

<template>
  <MBottomSheet v-model="open" :title="`Zgłoś problem: ${props.orderNumber}`">
    <MList :selectable="true" :selected="reason" @update:selected="reason = String($event)">
      <MListItem v-for="item in reasons" :key="item" :value="item" :title="item" />
    </MList>
    <template #actions>
      <div class="flex justify-end gap-2">
        <MButton variant="text" @click="open = false">Anuluj</MButton>
        <MButton :disabled="!reason" @click="submit">Zgłoś</MButton>
      </div>
    </template>
  </MBottomSheet>
</template>
```

### A form in a side sheet on a wide window (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const note = ref('')
</script>

<template>
  <MSideSheet v-model="open" title="Notatka do zamówienia" width="w-96">
    <MTextField v-model="note" label="Notatka" multiline :rows="4" />
    <template #actions>
      <MButton variant="text" @click="open = false">Anuluj</MButton>
      <MButton @click="open = false">Zapisz</MButton>
    </template>
  </MSideSheet>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton variant="tonal" @click="open = true">Sortuj</MButton>
  <MBottomSheet v-model="open" title="Sortuj według">
    <MList>
      <MListItem title="Najnowsze" icon="schedule" @click="open = false" />
      <MListItem title="Priorytet" icon="priority_high" @click="open = false" />
    </MList>
  </MBottomSheet>
</template>
```

## Phone

The sheet is as wide as the screen up to 640 px, rows are 56 px high with one line (source: pkg:src/components/MListItem.vue:208-211), and the drag handle area is 48 px high at the top (source: pkg:src/components/MBottomSheet.vue:222-297). Put the most frequent action first and the destructive one last, with the error color. Keep the list to about five rows; for longer content set `partial` so it opens half-high and drags up. Close the sheet before starting the action: a confirmation dialog opened while the sheet is still open appears under it.

## Wide window

Use `MMenu` for a list of actions on a row and `MSideSheet` (`w-80` by default, `w-96` for forms) for a form or details that should stay next to the content. A sheet on a wide window, even though it is limited to 640 px and centered, reads as a phone UI and blocks the whole page with a scrim (source: pkg:src/components/MBottomSheet.vue:222-297). On tablets of 600 to 839 px use the menu too.

## Pitfalls

- Layering: dialogs are `z-50`, side sheets and bottom sheets `z-200`, toasts `z-300` (source: pkg:src/components/MDialog.vue:161-166; pkg:src/components/MBottomSheet.vue:222-297; pkg:src/components/MSnackbar.vue:24). A `MConfirmDialog` opened from inside an open sheet renders under it. Close the sheet first, or open the dialog from the parent after `update:modelValue` becomes false.
- Since 1.11.0 the sheet is a modal dialog that moves focus to its first control on open and gives it back on close (source: pkg:src/components/MBottomSheet.vue:76-80; pkg:src/composables/_useFocusTrap.ts:3-12). A hardware scanner therefore types into that first control (often a button, where the reader's Enter activates it) instead of the field behind; pause scanner listeners while a sheet is open, or put an `autofocus` field in the sheet when it should take scans.
- The content area has 24 px bottom padding and no `env(safe-area-inset-bottom)`; on a phone with a home indicator add `pb-[env(safe-area-inset-bottom)]` to the content or the `actions` row. Set `viewport-fit=cover` for the inset to be non-zero.
- `maxHeight` defaults to 60vh (the full screen with `partial`); a long list scrolls inside the content area, but the page behind is locked.
- Rows with `@click` become buttons (`hasClickListener`), but the sheet closes only when you set `v-model` to false; a row that does not close it leaves the user in a sheet with a finished action.
- Do not nest a `MMenu` or a second sheet in the sheet: Escape closes the top-most overlay only, and nested overlays on a phone are hard to dismiss.
- `MBottomSheetScaffold` (a non-modal sheet over the content, with `peekHeight`) is a different component for map-and-list screens; do not use it for an action list.
