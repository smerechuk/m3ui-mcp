---
name: MTabs
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Tabs"
  url: "https://m3.material.io/components/tabs/overview"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MTabs }
related: [MSegmentedButton, MNavigationBar, MNavigationRail, MChip, MStepper]
keywords: [tabs, tab bar, tab row, primary tabs, secondary tabs, indicator, scrollable tabs]
sources:
  - "pkg:src/components/MTabs.vue"
  - "pkg:src/__tests__/MTabs.test.ts"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/components/navigation/MTabs.vue"
  - "https://m3.material.io/components/tabs/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A row of tab buttons that switches between sibling views, with an indicator that slides under the active tab on two independent springs. It only renders the row: there is no panel component or panel slot, so show the content of each tab yourself with `v-if` or `v-show` on the v-model value (source: pkg:src/components/MTabs.vue:254-322).

## Usage

### When to use

- Two to five peer views of the same content on one screen (an order panel with "Items / History / Notes"). Fixed mode shares the width equally and is meant for 2-5 tabs (source: pkg:src/components/MTabs.vue:30).
- Many sections with `scrollable`: tabs keep their natural width and the row scrolls, always keeping the active tab in view (source: pkg:src/components/MTabs.vue:30; pkg:src/components/MTabs.vue:105-122).
- The component ports Compose Material 3's TabRow and ScrollableTabRow (source: pkg:src/components/MTabs.vue:30; pkg:src/components/MTabs.vue:56-64); spec page https://m3.material.io/components/tabs/overview. Treat tabs as views of one screen, not as app destinations (inferred from the `MNavigationBar` family existing for that role).

### When not to use

- App-level destinations: `MNavigationBar` (phone), `MNavigationRail` or `MNavigationDrawer` (wide windows).
- A pill-shaped choice of a filter or mode: `MSegmentedButton` or `MChip` (`MTabs` has no pill variant).
- A linear process: `MStepper`.

## Anatomy and variants

- `variant="primary"` (default): a 3px rounded indicator shorter than the tab (inset `min(20% of the tab width, 16px)` on both sides). `variant="secondary"`: a full-width 3px underline, text-first (source: pkg:src/components/MTabs.vue:129-138; pkg:src/components/MTabs.vue:282-285; pkg:src/components/MTabs.vue:316-319).
- Tab item: `{ value, label, icon?, disabled? }`; `value` is a string or number (source: pkg:src/components/MTabs.vue:13-18).
- Icon position: `iconPosition="top"` stacks the icon over the label in a 64px tab (default for primary), `"leading"` puts it beside the label in a 48px tab (default for secondary). Tabs without an icon are 48px (source: pkg:src/components/MTabs.vue:40; pkg:src/components/MTabs.vue:269; pkg:src/__tests__/MTabs.test.ts:14-32).
- `scrollable=false` (default) is M3's fixed `TabRow`, `true` is `ScrollableTabRow` (source: pkg:src/components/MTabs.vue:30; lib@ed784d6:CHANGELOG.md:1028).
- The type `Tab` is declared inside the component and is not exported (source: pkg:src/components/MTabs.vue:13).

## Behavior

- `v-model` holds the active tab's `value`; the active tab is the one whose `value` is strictly equal (`===`) to it (source: pkg:src/components/MTabs.vue:270).
- Clicking a non-disabled tab emits `update:modelValue` with its `value`; a disabled tab is a disabled `<button>` and emits nothing (source: pkg:src/components/MTabs.vue:249-251; pkg:src/components/MTabs.vue:276; pkg:src/__tests__/MTabs.test.ts:34-38).
- The indicator's offset and width are two separate spring simulations (damping 0.9, stiffness 700, the M3 DefaultSpatial token) stepped on animation frames, so switching tabs quickly retargets with the velocity carried over. This is not a CSS transition (source: pkg:src/components/MTabs.vue:56-103).
- On mount the indicator is placed without animation; later changes of `modelValue` animate (source: pkg:src/components/MTabs.vue:221-224; pkg:src/components/MTabs.vue:240).
- It re-measures without animation when the row or a tab resizes, and again when `document.fonts` is ready, because a Material Symbols icon is as wide as its ligature name until the font loads (source: pkg:src/components/MTabs.vue:163-229; lib@ed784d6:CHANGELOG.md:266).
- `scrollable`: on mount the row jumps to the active tab; when `modelValue` changes it scrolls smoothly (instantly with `prefers-reduced-motion`) so the tab is centred and clamped to the row's ends. Only the row scrolls, never the page. If the user scrolled the row by hand (wheel, touch, arrow/Home/End/PageUp/PageDown keys) it is not pulled back on a later resize, but the indicator still follows (source: pkg:src/components/MTabs.vue:105-122; pkg:src/components/MTabs.vue:168-182; pkg:src/__tests__/MTabs.test.ts:85-197).
- A new `tabs` array reference (an inline literal re-created on every parent render) re-runs the animated update, which is a no-op when nothing moved. Hoisting the array is still cleaner (source: pkg:src/components/MTabs.vue:241-246; docs@a6729cf:src/pages/components/navigation/MTabs.vue).

## Styling

- Colours come from role classes: active primary label `text-primary`, active secondary label `text-on-surface`, others `text-on-surface-variant`, disabled `text-on-surface/38`; the row has a `border-outline-variant` bottom border and the indicator is `bg-primary` (source: pkg:src/components/MTabs.vue:256-285; pkg:src/components/MTabs.vue:291-319).
- Label type is `title-small` in both variants (source: pkg:src/components/MTabs.vue:265; lib@ed784d6:CHANGELOG.md:998).
- Pass `class` for layout (width, margin); it falls through to the root `<div>` because each variant has a single root and the component does not disable attribute inheritance (inferred from source: pkg:src/components/MTabs.vue:254-322). Do not restyle the indicator with `!important` rules: its `left` and `width` are written inline from the spring.

## Accessibility

- The template has no `role="tablist"`, `role="tab"`, `aria-selected` or `aria-controls`, and the tabs are ordinary `<button>`s in the tab order with no arrow-key handling beyond what the browser gives buttons. A screen reader announces buttons, not tabs (searched `role=` and `aria-` in the file) (inferred from source: pkg:src/components/MTabs.vue:254-322).
- Material Web's reference tabs have roving tabindex, arrow keys, Home/End and tab roles (see `content/material-web/components/tabs.md`). The gap is real: for switching views on a scanner screen it is acceptable, for a strict WAI-ARIA tabs pattern wrap your panels yourself and consider `MSegmentedButton`.
- Disabled tabs use the native `disabled` attribute, so they are skipped by Tab (source: pkg:src/components/MTabs.vue:276).
- Tab height is 48px (64px with a stacked icon), meeting the 48px touch-target minimum (source: pkg:src/components/MTabs.vue:269).

## SSR / Nuxt

- Auto-imported as `<MTabs>` in Nuxt (the module registers every component under its own name).
- The indicator's position is measured after mount, so the server HTML has an indicator of width 0 and it appears after hydration. No hydration mismatch is expected because the state starts at 0 on both sides (inferred from source: pkg:src/components/MTabs.vue:47-48; pkg:src/components/MTabs.vue:221-229). Do not wrap in `<ClientOnly>` just for this.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('items')
const tabs = [
  { value: 'items', label: 'Pozycje' },
  { value: 'history', label: 'Historia' },
]
</script>

<template>
  <MTabs v-model="active" :tabs="tabs" />
</template>
```

### Typical: secondary tabs with panels

`MTabs` renders no panels, so switch the content yourself. `v-show` keeps the state of each panel, `v-if` resets it.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTabs, MCard } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('active')
const tabs = [
  { value: 'active', label: 'Aktywne' },
  { value: 'done', label: 'Zakończone' },
  { value: 'archived', label: 'Archiwum', disabled: true },
]
</script>

<template>
  <MTabs v-model="active" :tabs="tabs" variant="secondary" />
  <MCard v-show="active === 'active'">Lista aktywnych zadań</MCard>
  <MCard v-show="active === 'done'">Lista zakończonych zadań</MCard>
</template>
```

### Advanced: scrollable row with leading icons and a computed list

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const sections = ['Przyjęcia', 'Zbieranie', 'Pakowanie', 'Wysyłka', 'Zwroty', 'Inwentaryzacja']
const icons = ['move_to_inbox', 'shopping_basket', 'inventory_2', 'local_shipping', 'assignment_return', 'fact_check']
const active = ref<string | number>('Zbieranie')

// A computed array keeps a stable reference until `sections` changes
const tabs = computed(() => sections.map((label, i) => ({ value: label, label, icon: icons[i] })))
</script>

<template>
  <MTabs v-model="active" :tabs="tabs" scrollable icon-position="leading" />
</template>
```

### Scenario: order panel on a phone, tab kept in the URL

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const tabs = [
  { value: 'items', label: 'Pozycje', icon: 'list_alt' },
  { value: 'history', label: 'Historia', icon: 'history' },
  { value: 'notes', label: 'Notatki', icon: 'sticky_note_2' },
]

const active = computed<string | number>({
  get: () => (typeof route.query.tab === 'string' ? route.query.tab : 'items'),
  set: (tab) => router.replace({ query: { ...route.query, tab: String(tab) } }),
})
</script>

<template>
  <MTabs v-model="active" :tabs="tabs" />
  <PackingItems v-if="active === 'items'" />
</template>
```

## Pitfalls

- `value`s must be unique: they are the `:key` and the match for `modelValue` (source: pkg:src/components/MTabs.vue:262; pkg:src/components/MTabs.vue:270).
- A `modelValue` that matches no tab leaves the indicator where it was, because the target rectangle is `null` (inferred from source: pkg:src/components/MTabs.vue:129-132).
- Fixed mode squeezes every tab into `flex-1 min-w-0`: with long Polish labels and more than 4-5 tabs use `scrollable` (source: pkg:src/components/MTabs.vue:267).
- There is no keyboard arrow navigation and no tab roles (see Accessibility); do not promise them in a spec.
- The `tabs` prop is watched deeply; mutating one tab in place re-runs the indicator update for the active tab, which is a no-op when nothing moved (source: pkg:src/components/MTabs.vue:129-161; pkg:src/components/MTabs.vue:246).
- In fixed mode (`scrollable` off) each tab is `flex-1 min-w-0` and its label `<span>` has no `truncate`/`whitespace-nowrap`, so a long label wraps inside the fixed 48px (64px with icon) tab and the overflow is clipped by the row (`overflow-hidden`); with `scrollable` tabs are `shrink-0` and the strip is `w-max min-w-full` (source: pkg:src/components/MTabs.vue:259-267; pkg:src/components/MTabs.vue:280).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MTabs.vue; site: https://m3ui.dev/components/navigation/mtabs.
- Example apps that use it: `feed`, `flick`, `forge`, `photo` (https://m3ui.dev/examples).
