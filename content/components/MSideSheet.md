---
name: MSideSheet
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Side sheets"
  url: "https://m3.material.io/components/side-sheets/overview"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSideSheet }
related: [MBottomSheet, MNavigationDrawer, MDialog, MSupportingPane, MListDetail]
keywords: [side sheet, slide over, slideover, right panel, detail panel, filter panel, edit panel, modal side sheet]
sources:
  - "pkg:src/components/MSideSheet.vue"
  - "pkg:src/composables/_useSheetMotion.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "nuxt:dist/module.d.mts"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/components/overlays/MSideSheet.vue"
  - "https://m3.material.io/components/side-sheets/overview"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A modal panel that slides in from the end edge over a scrim (the right edge, or the left one on a `dir="rtl"` page), with an optional header, a scrolling body and an optional actions strip. It closes on the scrim, the close button, Escape or a drag from its inner edge (the left one, or the right one on a `dir="rtl"` page) (source: pkg:src/components/MSideSheet.vue:2-12; lib@ed784d6:CHANGELOG.md:128).

## Usage

### When to use

- A detail, edit or filter panel in the admin on a wide window, opened from a list row, where the list should stay visible behind the scrim.
- A short form or settings group that does not deserve its own route.

### When not to use

- A panel that stays open next to the content (not modal): `MSupportingPane`, `MListDetail` or an inline `MNavigationDrawer` (non-modal).
- A phone: use `MBottomSheet`; the default 320px panel is 89% of a 360px screen (the `max-w-[90vw]` cap is 324px), so it takes nearly the whole width.
- A short confirmation: `MDialog` or `MConfirmDialog`.
- It slides only from the end edge (the right, or the left on a `dir="rtl"` page; since 1.9.0): the component has no side option (source: pkg:src/components/MSideSheet.vue:21-28; pkg:src/components/MSideSheet.vue:55). For a left-edge panel use `MNavigationDrawer`.
- Spec page: https://m3.material.io/components/side-sheets/overview (modal side sheet).

## Anatomy and variants

- Root: teleported to `<body>`, `fixed inset-0 z-200`, `justify-end`; a `bg-scrim/32` scrim and an `<aside>` panel: `surface-container-low`, elevation 3, full height (source: pkg:src/components/MSideSheet.vue:53-68).
- `width` is a Tailwind width class, default `w-80` (320px); the panel is also capped by `max-w-[90vw]`. It is a class string, not a CSS length (source: pkg:src/components/MSideSheet.vue:26-28; pkg:src/components/MSideSheet.vue:67).
- Header (only when `title` or the `#header` slot exists): a bordered row with an `h2` in `text-title-large`, or your `#header` content, and the close button. Without both, there is no header and no close button (source: pkg:src/components/MSideSheet.vue:78-94).
- Body: the default slot in `flex-1 overflow-y-auto px-6 py-4`. Actions: the `#actions` slot in a bordered strip at the bottom (source: pkg:src/components/MSideSheet.vue:96-104).
- A 12px-wide invisible strip on the inner edge (`start-0`: the left, or the right on an RTL page) is the drag handle (`cursor-ew-resize`) (source: pkg:src/components/MSideSheet.vue:69-76).

## Behavior

- State: `v-model` is open or closed. The sheet never opens itself; every closing path emits `update:modelValue(false)` (source: pkg:src/components/MSideSheet.vue:30-31; pkg:src/components/MSideSheet.vue:57).
- Escape closes it through the library's Escape stack, so a dialog or menu opened over it takes it first (source: pkg:src/components/MSideSheet.vue:32-33; lib@ed784d6:CHANGELOG.md:530).
- Motion: it slides in as a spring from off-screen, the scrim fades separately, and a drag from the inner edge follows the pointer (the direction is mirrored on an RTL page, where `_useSheetMotion` flips its offset sign). A drag past 100px or faster than 1000 px/s dismisses, otherwise it springs back; with a user preference for reduced motion the animations are skipped (source: pkg:src/composables/_useSheetMotion.ts:1-36; pkg:src/composables/_useSheetMotion.ts:37-38; pkg:src/composables/_useSheetMotion.ts:117-123; lib@ed784d6:CHANGELOG.md:645).
- Clicks on the scrim close it; the panel itself does not stop clicks, but it is a sibling of the scrim, so clicks inside never reach it (source: pkg:src/components/MSideSheet.vue:57-60).
- Page scrolling behind the sheet is not locked (searched for scroll lock in the file) (inferred from source: pkg:src/components/MSideSheet.vue:50-108).

## Styling

- Surface and elevation come from the theme: `bg-surface-container-low`, `shadow-elevation-3`, border `outline-variant`, scrim `bg-scrim/32` (source: pkg:src/components/MSideSheet.vue:57-66; pkg:src/components/MSideSheet.vue:79).
- Set width through `width` (a Tailwind class such as `w-96` or `w-[28rem]`). A literal class must appear in your source for Tailwind to generate it (inferred from source: pkg:src/components/MSideSheet.vue:67).
- The panel's transform is driven by script; do not add your own transform or transition on the panel (source: pkg:src/composables/_useSheetMotion.ts:22-24).

## Accessibility

- The close button has `aria-label` from the `close` locale key; it is 36px, below a 48px touch target (source: pkg:src/components/MSideSheet.vue:85-93).
- The panel is an `<aside role="dialog" aria-modal="true">` since 1.11.0, labelled by the title or `#header` (`aria-labelledby`). It traps focus like `MDialog`: focus moves to an `[autofocus]` element or the first control (the close button is skipped) on open, Tab stays inside, and focus returns to the opener on close (source: pkg:src/components/MSideSheet.vue:42-46; pkg:src/components/MSideSheet.vue:60-65; pkg:src/composables/_useFocusTrap.ts:3-12).
- Provide a `title` so the panel has a visible heading and the close button; with no header there is no keyboard-reachable close apart from Escape (source: pkg:src/components/MSideSheet.vue:79).

## SSR / Nuxt

- Auto-imported as `<MSideSheet>`. Teleported to `<body>`; with `modelValue` true on first render the server emits it into Vue's teleport buffer, so open it after mount (inferred from source: pkg:src/components/MSideSheet.vue:53-55).
- The `close` label comes from `useLocale`; it is English unless a locale is installed; since 1.11.0 `locale: 'pl'` in the Nuxt module (or `plLocale` in `createM3UI`) gives the Polish preset (see the `polish-locale` recipe) (source: pkg:src/components/MSideSheet.vue:16-20; nuxt:dist/module.d.mts:4-23).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSideSheet, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Szczegóły</MButton>
  <MSideSheet v-model="open" title="Szczegóły zamówienia">
    <p class="text-body-large text-on-surface">Treść panelu.</p>
  </MSideSheet>
</template>
```

### Typical: edit form with actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSideSheet, MButton, MTextField } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const name = ref('')

function save() {
  // call your composable here
  open.value = false
}
</script>

<template>
  <MButton variant="tonal" @click="open = true">Edytuj</MButton>
  <MSideSheet v-model="open" title="Edycja lokalizacji" width="w-96">
    <MTextField v-model="name" label="Nazwa lokalizacji" />
    <template #actions>
      <div class="flex justify-end gap-2">
        <MButton variant="text" @click="open = false">Anuluj</MButton>
        <MButton :disabled="!name" @click="save">Zapisz</MButton>
      </div>
    </template>
  </MSideSheet>
</template>
```

### Advanced: custom header, selected row from a list

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSideSheet, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

const rows = [
  { id: 'A-12', status: 'Nowe' },
  { id: 'B-07', status: 'Pilne' },
]
const selectedId = ref<string | null>(null)
const selected = computed(() => rows.find((r) => r.id === selectedId.value))
const open = computed({
  get: () => selectedId.value !== null,
  set: (v) => { if (!v) selectedId.value = null },
})
</script>

<template>
  <ul>
    <li v-for="r in rows" :key="r.id">
      <button type="button" class="py-3 text-body-large" @click="selectedId = r.id">{{ r.id }}</button>
    </li>
  </ul>
  <MSideSheet v-model="open" width="w-[28rem]">
    <template #header>
      <div class="flex items-center gap-2">
        <MIcon name="receipt_long" />
        <h2 class="text-title-large">{{ selected?.id }}</h2>
      </div>
    </template>
    <p class="text-body-large">Status: {{ selected?.status }}</p>
    <template #actions><MButton @click="selectedId = null">Gotowe</MButton></template>
  </MSideSheet>
</template>
```

### Scenario: filters in the admin order list

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSideSheet, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const emit = defineEmits<{ apply: []; reset: [] }>()
</script>

<template>
  <MButton variant="outlined" icon="filter_list" @click="open = true">Filtry</MButton>
  <MSideSheet v-model="open" title="Filtry">
    <slot />
    <template #actions>
      <div class="flex justify-between">
        <MButton variant="text" @click="emit('reset')">Wyczyść</MButton>
        <MButton @click="emit('apply'); open = false">Zastosuj</MButton>
      </div>
    </template>
  </MSideSheet>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Panel</MButton>
  <MSideSheet v-model="open" title="Panel">Treść</MSideSheet>
</template>
```

## Pitfalls

- No `title` and no `#header` slot means no close button at all (and no header). Add one of them, or give the body your own close control (source: pkg:src/components/MSideSheet.vue:79-94).
- Without `v-model` the sheet cannot close, since each closing path only emits `update:modelValue(false)` (source: pkg:src/components/MSideSheet.vue:30-31).
- `width` is a Tailwind class, not a CSS length; `width="480px"` is not valid and produces no width (source: pkg:src/components/MSideSheet.vue:26-28).
- The `#header` slot replaces the title text only; the close button stays (source: pkg:src/components/MSideSheet.vue:7; pkg:src/components/MSideSheet.vue:80-93).
- The 12px drag strip on the inner edge can swallow clicks on content that starts at the very inner edge of the panel (inferred from source: pkg:src/components/MSideSheet.vue:69-76).
- The sheet is modal and always on the end edge (right, or left in RTL); on the phone choose `MBottomSheet`, or switch by window size with `useWindowSizeClass` (see `content/recipes/list-detail-adaptive.md` when present).
- The only root is `<Teleport to="body">`, so `class`, `style` and attrs on `<MSideSheet>` have no element to land on and never reach the panel. The header row, which holds the close button, renders only when `title` or the `#header` slot is passed: without either there is no close button and the sheet closes by scrim click, Escape or drag only. A custom `#header` replaces the `<h2>` but the close button stays (source: pkg:src/components/MSideSheet.vue:53-55; pkg:src/components/MSideSheet.vue:79-94).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/overlays/MSideSheet.vue; site: https://m3ui.dev/components/overlays/msidesheet.
- Example apps that use it: `automations`, `circuits`, `files`, `maxflow`, `org`, `roadmap`, `sketchbook`, `store` (https://m3ui.dev/examples).
