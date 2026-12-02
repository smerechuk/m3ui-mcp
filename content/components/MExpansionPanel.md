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
  - "pkg:src/components/MCollapse.vue"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/feedback/MExpansionPanel.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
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

- Header: a full-width `<button type="button">` (`flex w-full items-center gap-4 px-5 py-4 text-start`) with an optional leading `icon` (22 px) or `#leading` slot, a `min-w-0 flex-1` text column with `title` / `#title` (`text-body-large font-medium`) and optional `subtitle` / `#subtitle` (`text-body-small`), then a `#trailing` slot and an `expand_more` chevron that rotates 180 degrees when open (source: pkg:src/components/MExpansionPanel.vue:71-99).
- `expandable="false"` turns the header into a plain `div` (no button, no chevron, no `aria-expanded`, not dimmed) and renders no body at all: the default slot is never rendered (source: pkg:src/components/MExpansionPanel.vue:50-52; pkg:src/components/MExpansionPanel.vue:71-82; pkg:src/components/MExpansionPanel.vue:101-102).
- Body: the default slot is rendered inside `MCollapse` and a `border-t border-outline-variant/60` wrapper with `px-5 py-4`; `flush` drops the padding (the divider stays) for edge-to-edge content such as a list (source: pkg:src/components/MExpansionPanel.vue:101-113). `MCollapse` animates `grid-template-rows` from `0fr` to `1fr` over 300 ms (source: pkg:src/components/MCollapse.vue:23; pkg:src/components/MCollapse.vue:71-85).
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
- By default the body stays mounted while closed, so its content, state and child side effects persist. It is clipped with `overflow: hidden` and made `inert`. `unmountOnClose` removes the slot content once the close animation finished and mounts it again on open (state is lost) (source: pkg:src/components/MCollapse.vue:28; pkg:src/components/MCollapse.vue:33-41; pkg:src/components/MCollapse.vue:65-67).
- Reduced motion: when `prefers-reduced-motion: reduce` matches, `MCollapse` switches at once and `after-open` / `after-close` fire immediately (source: pkg:src/components/MCollapse.vue:31; pkg:src/components/MCollapse.vue:43-49).
- Events: `after-open` and `after-close` re-emit the collapse's events after the animation (or a `duration + 50` ms fallback timer) (source: pkg:src/components/MExpansionPanel.vue:106-107; pkg:src/components/MCollapse.vue:46-48).
- Clicking a disabled or non-`expandable` header does nothing: `toggle()` returns early (source: pkg:src/components/MExpansionPanel.vue:54-59).
- Controlled and uncontrolled mode is decided per click by `modelValue !== undefined`; with `false` passed and no listener, nothing opens (source: pkg:src/components/MExpansionPanel.vue:50-59).

## Styling

- Container classes are role-based (`border-outline-variant`, `bg-surface-container-low`, `shadow-elevation-1`); change tone through `variant`, not overrides (source: pkg:src/components/MExpansionPanel.vue:45-49).
- `class` and other attributes fall through to the root `div` (single root) and the root has `overflow-hidden`, so a child popover that must overflow the panel will be clipped (inferred from source: pkg:src/components/MExpansionPanel.vue:53).
- Stack panels with a gap via your own wrapper (`space-y-2`); the component has no margin (inferred from source).

## Accessibility

- The header is a real `<button type="button">` with `aria-expanded` bound to the open state, so Space and Enter toggle it and screen readers announce expanded or collapsed (source: pkg:src/components/MExpansionPanel.vue:55-64).
- The header has `aria-controls` pointing at a `useId()` id that is set on the `MCollapse` root; there is no `role="region"` on the body (source: pkg:src/components/MExpansionPanel.vue:48; pkg:src/components/MExpansionPanel.vue:79-80; pkg:src/components/MExpansionPanel.vue:103).
- While closed, the collapse body carries `inert`, so focusable children are out of the tab order and hidden from assistive technology even though they stay mounted (source: pkg:src/components/MCollapse.vue:65).
- Header height is at least `py-4` around a 24px line (about 56px), above the 48px touch-target minimum (inferred from source: pkg:src/components/MExpansionPanel.vue:57).
- Disabled uses the native `disabled` attribute (skipped by Tab) (source: pkg:src/components/MExpansionPanel.vue:63).

## SSR / Nuxt

- No browser API at setup or render: renders the same on the server and the client. A panel whose `modelValue` is `true` is open in the server HTML. `useId()` ids (`aria-controls` and the collapse `id`) are stable across SSR hydration in Vue 3.5 and later (source: pkg:src/components/MExpansionPanel.vue:48-52). `MCollapse` touches `window.matchMedia` only inside its open watcher, guarded by `typeof window` (source: pkg:src/components/MCollapse.vue:31; pkg:src/components/MCollapse.vue:43-49).
- The header's `:is` is a plain string (`'button'` / `'div'`), not a function or VNode, so it is hydration-safe (source: pkg:src/components/MExpansionPanel.vue:72).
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
- Closed content stays mounted (state kept, `onMounted` side effects of children already ran) but is `inert`; use `unmountOnClose` when children must be created fresh or must not run while closed (source: pkg:src/components/MCollapse.vue:28; pkg:src/components/MCollapse.vue:65).
- The root clips overflow (`overflow-hidden`) and so does the collapse body, so menus or tooltips positioned inside the body can be cut off unless they teleport (`MTooltip` teleports to `body`) (source: pkg:src/components/MExpansionPanel.vue:69; pkg:src/components/MCollapse.vue:82-85; pkg:src/components/MTooltip.vue:79-120).
- No built-in group behavior and no `role="region"`; implement accordion logic yourself.
- `expandable="false"` hides the whole body, it does not just remove the chevron (source: pkg:src/components/MExpansionPanel.vue:101-102).
- Height animation is on `grid-template-rows`, which needs a browser that can animate it; older engines show the change without animation (inferred from source: pkg:src/components/MExpansionPanel.vue:95-99).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/feedback/MExpansionPanel.vue; site: https://m3ui.dev/components/feedback/mexpansionpanel.
- Example apps that use it: `forge` (https://m3ui.dev/examples).
