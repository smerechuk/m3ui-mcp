---
name: MExpansionPanel
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MExpansionPanel }
related: [MListGroup, MTree, MCard, MTabs, MStepper]
keywords: [expansion panel, accordion, collapsible, collapse, expand, disclosure, details, faq, section, panel rozwijany, akordeon, zwijany, rozwijana sekcja, szczegóły, sekcja]
sources:
  - "pkg:src/components/MExpansionPanel.vue"
  - "pkg:dist/api.json"
  - "pkg:src/components/MTooltip.vue"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/feedback/MExpansionPanel.vue"
verified: { by: "c13-feedback", at: "2026-11-26", method: "source-read" }
---

## Summary

A single collapsible section: a header button (icon, title, subtitle, chevron) and a body that opens with a height animation. It works with `v-model` or on its own state when `modelValue` is omitted (source: pkg:src/components/MExpansionPanel.vue:2-9; pkg:src/components/MExpansionPanel.vue:33-43).

## Usage

### When to use

- Secondary detail that most users do not need at first: order notes, event payload, advanced filters, a FAQ answer.
- Grouping settings on a long phone screen so one screen shows section titles only.

### When not to use

- Primary content or steps of a flow: `MStepper` or plain sections.
- Switching between peer views: `MTabs` or `MSegmentedButton`.
- Hierarchical data: `MTree` (and `MListGroup` for a grouped list).
- Material 3 has no expansion-panel component in its component list, so the three variants are the library's own styles, not an M3 spec (inferred from source: pkg:src/components/MExpansionPanel.vue:45-49).

## Anatomy and variants

- Header: a full-width `<button>` with optional leading `icon` (22px), `title` (`text-body-large font-medium`), optional `subtitle` (`text-body-small`) and a trailing `expand_more` chevron that rotates 180 degrees when open (source: pkg:src/components/MExpansionPanel.vue:55-77).
- Body: the default slot inside a `border-t` area with `px-5 py-4`, revealed by animating a grid row from `0fr` to `1fr` in 300 ms `ease-in-out`, so the height always matches the content (source: pkg:src/components/MExpansionPanel.vue:79-107).
- `variant` (source: pkg:src/components/MExpansionPanel.vue:45-49):
  - `outlined` (default): `rounded-md border border-outline-variant`.
  - `filled`: `bg-surface-container-low rounded-md`.
  - `elevated`: filled plus `shadow-elevation-1`.
- There is no group or accordion component: panels are independent and several can be open at once (inferred from source: pkg:dist/api.json).

## Behavior

- Controlled: pass `v-model` (boolean). A click emits `update:modelValue` with the negated value; the panel does not change by itself (source: pkg:src/components/MExpansionPanel.vue:38-43).
- Uncontrolled: omit `modelValue` (its default is `undefined`) and the panel flips an internal ref, initially closed (source: pkg:src/components/MExpansionPanel.vue:29; pkg:src/components/MExpansionPanel.vue:33-36; pkg:src/components/MExpansionPanel.vue:42).
- There is no `open` initial-state prop: to start open uncontrolled you cannot; use `v-model` with `ref(true)` (inferred from source: pkg:dist/api.json).
- `disabled` makes the header a disabled `<button>` and `toggle()` returns early; style is `opacity-[0.38]` with `cursor-not-allowed` (source: pkg:src/components/MExpansionPanel.vue:38-40; pkg:src/components/MExpansionPanel.vue:59-64).
- While open the header gets a `bg-on-surface/4` tint, and a hover tint when enabled (source: pkg:src/components/MExpansionPanel.vue:59-61).
- The body stays in the DOM when closed (no `v-if`), so its content, state and any side effects of child components persist; it is only clipped by `overflow: hidden` (source: pkg:src/components/MExpansionPanel.vue:80-86).
- The 300 ms height transition runs with no `prefers-reduced-motion` handling (searched the file for `prefers-reduced-motion`; none) (inferred from source: pkg:src/components/MExpansionPanel.vue:90-107).

## Styling

- Container classes are role-based (`border-outline-variant`, `bg-surface-container-low`, `shadow-elevation-1`); change tone through `variant`, not overrides (source: pkg:src/components/MExpansionPanel.vue:45-49).
- `class` and other attributes fall through to the root `div` (single root) and the root has `overflow-hidden`, so a child popover that must overflow the panel will be clipped (inferred from source: pkg:src/components/MExpansionPanel.vue:53).
- Stack panels with a gap via your own wrapper (`space-y-2`); the component has no margin (inferred from source).

## Accessibility

- The header is a real `<button type="button">` with `aria-expanded` bound to the open state, so Space and Enter toggle it and screen readers announce expanded or collapsed (source: pkg:src/components/MExpansionPanel.vue:55-64).
- No `aria-controls`, no `id` pairing and no `role="region"` on the body (searched the file; none) (inferred from source: pkg:src/components/MExpansionPanel.vue:80-86).
- Because the closed body is only clipped, not hidden with `display: none`, `visibility: hidden` or `inert`, focusable children inside a closed panel stay in the tab order and are readable by assistive technology (inferred from source: pkg:src/components/MExpansionPanel.vue:80-107). Do not put inputs in a panel that may be closed; render them with `v-if` on the parent's open state.
- Header height is at least `py-4` around a 24px line (about 56px), above the 48px touch-target minimum (inferred from source: pkg:src/components/MExpansionPanel.vue:57).
- Disabled uses the native `disabled` attribute (skipped by Tab) (source: pkg:src/components/MExpansionPanel.vue:63).

## SSR / Nuxt

- Pure template and CSS, no browser API: renders the same on the server. A panel whose `modelValue` is `true` is open in the server HTML (source: pkg:src/components/MExpansionPanel.vue:34-36; pkg:src/components/MExpansionPanel.vue:80).
- Auto-imported as `<MExpansionPanel>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MExpansionPanel title="Uwagi do zamówienia">
    Klient prosi o dodatkowe zabezpieczenie szkła.
  </MExpansionPanel>
</template>
```

### Typical: controlled panels with icon and subtitle

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'

const general = ref(true)
const notifications = ref(false)
</script>

<template>
  <div class="flex flex-col gap-2">
    <MExpansionPanel v-model="general" title="Ogólne" subtitle="Język i jednostki" icon="settings">
      Ustawienia aplikacji.
    </MExpansionPanel>
    <MExpansionPanel v-model="notifications" title="Powiadomienia" icon="notifications" variant="filled">
      Wybierz, o czym chcesz być informowany.
    </MExpansionPanel>
  </div>
</template>
```

### Advanced: accordion behavior (one open at a time)

The library has no accordion, but one `ref` holding the open id gives it.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'

const sections = [
  { id: 'items', title: 'Pozycje', icon: 'list' },
  { id: 'shipping', title: 'Przesyłka', icon: 'local_shipping' },
  { id: 'notes', title: 'Notatki', icon: 'notes' },
]
const openId = ref<string | null>('items')

function setOpen(id: string, value: boolean) {
  openId.value = value ? id : openId.value === id ? null : openId.value
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <MExpansionPanel
      v-for="s in sections"
      :key="s.id"
      :model-value="openId === s.id"
      :title="s.title"
      :icon="s.icon"
      variant="elevated"
      @update:model-value="setOpen(s.id, $event)"
    >
      Zawartość sekcji „{{ s.title }}”.
    </MExpansionPanel>
  </div>
</template>
```

### Scenario: manager order panel, details collapsed by default

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ notes: string }>()
</script>

<template>
  <MExpansionPanel title="Notatki" subtitle="Widoczne dla zespołu" icon="notes">
    <p class="text-body-medium">{{ notes || 'Brak notatek.' }}</p>
  </MExpansionPanel>
</template>
```

## Pitfalls

- Omitting `v-model` makes it uncontrolled; passing `:model-value="undefined"` also means uncontrolled, but `false` makes it controlled and a click will emit without changing anything unless you handle `update:modelValue` (source: pkg:src/components/MExpansionPanel.vue:33-43).
- Closed content is still in the DOM and tab order (see Accessibility); autofocus or form controls inside collapsed panels are reachable by keyboard.
- The root clips overflow, so menus or tooltips positioned inside the body can be cut off unless they teleport (`MTooltip` teleports to `body`) (source: pkg:src/components/MExpansionPanel.vue:53; pkg:src/components/MTooltip.vue:79-120).
- No built-in group behavior and no `aria-controls`; you must implement accordion logic and region semantics yourself.
- Height animation is on `grid-template-rows`, which needs a browser that can animate it; older engines show the change without animation (inferred from source: pkg:src/components/MExpansionPanel.vue:95-99).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/feedback/MExpansionPanel.vue; site: https://m3ui.dev/components/feedback/mexpansionpanel.
- Example apps that use it: `forge` (https://m3ui.dev/examples).
