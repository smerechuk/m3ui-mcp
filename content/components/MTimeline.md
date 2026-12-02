---
name: MTimeline
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimeline }
related: [MStepper, MList, MCard, MChip, MAvatar, MIcon, MGantt, MResourceTimeline]
keywords: [timeline, event history, activity log, order tracking, progress steps, milestones, audit trail, vertical timeline, horizontal timeline, grouped by day, oś czasu, historia zdarzeń, historia zamówienia, śledzenie, etapy, kroki postępu, dziennik, log aktywności, grupowanie po dniach]
sources:
  - "pkg:src/components/MTimeline.vue"
  - "pkg:src/components/MIcon.vue"
  - "pkg:src/__tests__/MTimeline.test.ts"
  - "pkg:dist/api.json"
  - "pkg:src/index.ts"
  - "pkg:src/composables/useLocale.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:457"
  - "lib@5999b7c:CHANGELOG.md:472-475"
  - "lib@5999b7c:CHANGELOG.md:480"
  - "docs@b784151:src/pages/components/data-display/MTimeline.vue"
  - "docs@b784151:src/examples/registry.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTimeline` draws a list of dated events or steps as dots joined by a line: a single left-aligned column, an alternating left/right layout around a centre line, or a horizontal strip. With `current` (or per-item `status`) it becomes a progress tracker. It is a library component without an M3 counterpart (source: pkg:src/components/MTimeline.vue:225-413).

## Usage

### When to use

- The history of one record: an order's events, a collection's stages, an audit trail grouped by day (`group`) (source: pkg:src/components/MTimeline.vue:170-182).
- A short tracker of where a process stands: done, current and pending steps (`current` or `status`) (source: pkg:src/__tests__/MTimeline.test.ts:98-110).
- Rich entries: the `#item` slot takes a card, chips or a button under each entry's text, `bare` hands it the whole entry (source: pkg:src/components/MTimeline.vue:263-265).

### When not to use

- A form wizard with step navigation and validation: `MStepper`.
- Scheduling with bars on a time axis: `MGantt`, `MResourceTimeline`.
- Hundreds of entries: every entry in `items` (or up to `limit`) is rendered, with no virtualization (inferred from source: pkg:src/components/MTimeline.vue:123). Page the data or use `limit`.
- Plain rows without a connecting line: `MList`.

## Anatomy and variants

| Piece | What it is | Source |
|---|---|---|
| Dot | 12 px filled circle (14 px in the alternating layout), or a 36 px circle for an entry that has `icon`; when any entry has `icon` or the `#dot` slot is used, every dot sits centred in a 36 px column | pkg:src/components/MTimeline.vue:148-155; pkg:src/components/MTimeline.vue:243-244; pkg:src/components/MTimeline.vue:382 |
| Line | 2 px, tinted 30% in the entry colour; solid in the full colour for a done step; dashed `outline-variant` after the current or a pending step | pkg:src/components/MTimeline.vue:140-145; pkg:src/components/MTimeline.vue:158-162 |
| Content | title (`text-body-large`), optional date, description | pkg:src/components/MTimeline.vue:310-319 |
| Group header | a `title-small` line before each run of entries with the same `group` | pkg:src/components/MTimeline.vue:282-286 |

- Item colours: `primary` (default), `secondary`, `tertiary`, `error`, `success`; `dotColor` takes any CSS colour and wins over `color` (source: pkg:src/components/MTimeline.vue:9-11; pkg:src/components/MTimeline.vue:156).
- Layouts: default single column; `alternating` (centre line, content left and right, `#opposite` on the empty side); `orientation="horizontal"` (entries side by side, each at least `min-w-40`, scrolling sideways) (source: pkg:src/components/MTimeline.vue:226-233; pkg:src/components/MTimeline.vue:338-353).
- `dense` shrinks the gap between entries (`pb-4` instead of `pb-8`) (source: pkg:src/components/MTimeline.vue:310).
- Progress: an item's own `status` wins over `current`; with `current = items.length` every step is done (source: pkg:src/components/MTimeline.vue:62-65; pkg:src/components/MTimeline.vue:136-137).

## Behavior

- **Progress rule.** Without `current` and without any `status` the timeline has the plain look (no `aria-current`, no dashes). With either, index `< current` is `done`, `=== current` is `current`, `> current` is `pending` (source: pkg:src/components/MTimeline.vue:136-137; pkg:src/__tests__/MTimeline.test.ts:122-127).
- **Pending dots** are outlined (`border-outline-variant` on `surface`) and their title uses `on-surface-variant`; a `dotColor` is not applied to a pending dot (source: pkg:src/components/MTimeline.vue:151-156; pkg:src/components/MTimeline.vue:258).
- **Current step** gets a pulsing halo (`motion-safe:animate-ping`, so no pulse with reduced motion) and `aria-current="step"` on its `li` (source: pkg:src/components/MTimeline.vue:232; pkg:src/components/MTimeline.vue:247; pkg:src/__tests__/MTimeline.test.ts:98-110).
- **Keys.** An entry's identity is `item.key ?? index`. Give every item a `key` when entries are added, removed or reordered, otherwise an insertion looks like a change to every later entry (source: pkg:src/components/MTimeline.vue:134; pkg:src/__tests__/MTimeline.test.ts:74-79).
- **Animation (`animate`, default `true`).** Entries added after mount fade and slide in from 12 px back along the line; the others move to their new place on the spring `motionSprings.standard.defaultSpatial` (FLIP). Nothing animates on first render, with `animate` off, or with reduced motion (source: pkg:src/components/MTimeline.vue:184-222; pkg:src/__tests__/MTimeline.test.ts:176-207).
- **`limit`.** Shows the first `limit` entries (group headers do not count) and a text button for the rest. The button label is the locale string `timelineShowMore` (with `{count}` replaced by the hidden count) or `timelineShowLess`, with `aria-expanded`. `expanded` is an optional `v-model:expanded`; without it the timeline keeps its own state. The line ends at the last visible entry; no button appears when everything fits (source: pkg:src/components/MTimeline.vue:119-132; pkg:src/components/MTimeline.vue:272; pkg:src/__tests__/MTimeline.test.ts:209-238).
- **Groups.** A header is rendered before each run of consecutive entries with an equal `group`; the line stops at the end of the run. The `#group` slot receives `{ group, items }` (the run) (source: pkg:src/components/MTimeline.vue:170-182; pkg:src/__tests__/MTimeline.test.ts:145-174).
- **Responsive alternating layout.** With `alternating` and `responsive` (default) the timeline folds into a single column (line on the left, `#opposite` under the content) while its own width is under 32 rem; the check is a container query, so it works in a side panel (source: pkg:src/components/MTimeline.vue:338; pkg:src/components/MTimeline.vue:351-353; pkg:src/__tests__/MTimeline.test.ts:130-143; lib@5999b7c:CHANGELOG.md:480).
- **Slots.** `#item` (under the text; with `bare` the whole content), `#title`, `#dot`, `#opposite`, `#group`; they receive `{ item, index }` with your item type (generic `T extends TimelineItem`). `#item-{index}` wins over `#item` for that entry (source: pkg:src/components/MTimeline.vue:27-41; pkg:src/components/MTimeline.vue:168; pkg:src/__tests__/MTimeline.test.ts:26-36).
- **Date placement.** In the single column the date sits at the end of the title row; in the alternating layout it is under the description, and only when the `#title` slot is not used; in horizontal it follows the title (source: pkg:src/components/MTimeline.vue:313-316; pkg:src/components/MTimeline.vue:367; pkg:src/components/MTimeline.vue:259).
- `TimelineItem` and `TimelineStatus` are exported as types from the main entry (source: pkg:src/index.ts:337; pkg:src/components/MTimeline.vue:2-24). They are absent from `dist/api.json` `types`, so a template checker may not know them.

## Styling

- Colours come from semantic roles through literal classes (`bg-primary text-on-primary`, `bg-error/30`...), so a theme change recolours dots and lines with no extra work (source: pkg:src/components/MTimeline.vue:100-115).
- Use `color` for meaning (`success` done, `error` failed) and `dotColor` only for a brand colour that has no role; a raw colour does not follow dark mode (inferred from source: pkg:src/components/MTimeline.vue:156; pkg:src/components/MTimeline.vue:163-166).
- Put richer content in `#item` (an outlined `MCard`, an `MChip`) rather than overriding the text classes (source: pkg:src/components/MTimeline.vue:263-265).
- Before 1.2.0 the line for `secondary`, `tertiary`, `error` and `success` entries was invisible; this is fixed in the installed version (source: lib@5999b7c:CHANGELOG.md:489).

## Accessibility

- Root is an `<ol role="list">`, each entry a `li` (source: pkg:src/components/MTimeline.vue:226; pkg:src/components/MTimeline.vue:279; pkg:src/__tests__/MTimeline.test.ts:13-17). The list has no accessible name of its own: pass `aria-label`, which falls through to the `ol` (inferred from source: pkg:src/components/MTimeline.vue:225-338).
- Only the `current` step is announced (`aria-current="step"`). Done and pending are shown by fill and dash only; if that matters, add text such as "done" in `#title` or `#item` (inferred from source: pkg:src/components/MTimeline.vue:232; pkg:src/components/MTimeline.vue:289).
- Dot icons are `MIcon`, hidden from assistive technology; a dot-only meaning (error vs success) must also appear in the text (source: pkg:src/components/MIcon.vue:11-38).
- The `limit` button is a real `button` with `aria-expanded` and a localised label (source: pkg:src/components/MTimeline.vue:272; pkg:src/composables/useLocale.ts:874-875).

## SSR / Nuxt

- Renders on the server as a plain `ol`; the FLIP animation hooks run only in client lifecycle hooks (`onMounted`, `onBeforeUpdate`, `onUpdated`) (inferred from source: pkg:src/components/MTimeline.vue:194-222).
- The responsive fold is CSS (a container query), so it needs no client script (source: pkg:src/components/MTimeline.vue:338).
- Auto-imported as `<MTimeline>`; no composable (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTimeline } from '@m3ui-vue/m3ui-vue'

const events = [
  { title: 'Zamówienie utworzone', date: '08:12' },
  { title: 'Zbieranie rozpoczęte', date: '08:40' },
  { title: 'Zamówienie spakowane', date: '09:05', color: 'success' as const },
]
</script>

<template>
  <MTimeline :items="events" aria-label="Historia zamówienia" />
</template>
```

### Typical: progress tracker with icons

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimeline, MButton } from '@m3ui-vue/m3ui-vue'

const steps = [
  { title: 'Przyjęte', icon: 'inbox' },
  { title: 'Zbieranie', icon: 'shopping_basket' },
  { title: 'Pakowanie', icon: 'package_2' },
  { title: 'Wysłane', icon: 'local_shipping' },
]
const current = ref(1)
</script>

<template>
  <div>
    <MTimeline :items="steps" :current="current" orientation="horizontal" aria-label="Etapy zamówienia" />
    <MButton variant="tonal" :disabled="current >= steps.length" @click="current++">Następny etap</MButton>
  </div>
</template>
```

### Advanced: grouped history with rich entries and a limit

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimeline, MChip } from '@m3ui-vue/m3ui-vue'

interface Entry {
  key: number
  group: string
  title: string
  description?: string
  date: string
  icon: string
  color?: 'primary' | 'success' | 'error'
  user: string
}

const entries: Entry[] = [
  { key: 1, group: 'Dzisiaj', title: 'Zmiana statusu', description: 'Zebrane → Do pakowania', date: '10:02', icon: 'swap_horiz', user: 'Zmiana A' },
  { key: 2, group: 'Dzisiaj', title: 'Zbiórka zakończona', date: '09:41', icon: 'check_circle', color: 'success', user: 'Zmiana A' },
  { key: 3, group: 'Wczoraj', title: 'Brak towaru na lokalizacji', date: '16:20', icon: 'error', color: 'error', user: 'Zmiana B' },
  { key: 4, group: 'Wczoraj', title: 'Zamówienie utworzone', date: '15:58', icon: 'add_circle', user: 'System' },
]
const expanded = ref(false)
</script>

<template>
  <MTimeline v-model:expanded="expanded" :items="entries" :limit="3" aria-label="Historia zamówienia">
    <template #item="{ item }">
      <MChip icon="person">{{ item.user }}</MChip>
    </template>
  </MTimeline>
</template>
```

### Scenario: order history on the manager's detail page (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
type HistoryRow = { id: string; label: string; at: string; failed?: boolean }

const props = defineProps<{ rows: HistoryRow[] }>()

const items = computed(() =>
  props.rows.map((row) => ({
    key: row.id,
    title: row.label,
    date: row.at,
    color: row.failed ? ('error' as const) : ('primary' as const),
    icon: row.failed ? 'error' : 'check_circle',
  })),
)
</script>

<template>
  <MTimeline :items="items" :limit="5" dense aria-label="Historia zamówienia" />
</template>
```

Pass pre-formatted display strings in `title` and `date`; a long `title` wraps (it renders as a `p` without truncation), so no tooltip is needed (inferred from source: pkg:src/components/MTimeline.vue:314).

## Pitfalls

- Without `key`, adding an entry at the top animates every row as changed (source: pkg:src/components/MTimeline.vue:73-74; pkg:src/__tests__/MTimeline.test.ts:74-79).
- `date` is a plain string: the component does not format or localise it (source: pkg:src/components/MTimeline.vue:7).
- In the alternating layout `#opposite` is the only place for content on the empty side; folded below 32 rem it moves under the content, so do not rely on its side (source: pkg:src/components/MTimeline.vue:392-403).
- `#opposite` is rendered in the single-column and alternating layouts only; the horizontal template has no such slot (source: pkg:src/components/MTimeline.vue:295; pkg:src/components/MTimeline.vue:402).
- `current` outside `0..items.length` just marks everything pending (negative) or done (`items.length`) (inferred from source: pkg:src/components/MTimeline.vue:137).
- There is no `warning` colour: `color` is limited to `primary`, `secondary`, `tertiary`, `error` and `success`, and the dot and line classes are looked up in fixed maps, so any other value (`"warning"`, a hex) yields no dot background and no line colour (an invisible dot with `on-*` text missing). For an amber step use `dotColor: 'var(--color-warning)'` after defining that role yourself (see the `color` foundation card); `dotColor` colours the dot and its line (the line at 30 % unless the step is done), and it follows dark mode only if the variable does (source: pkg:src/components/MTimeline.vue:9-11; pkg:src/components/MTimeline.vue:102-115; pkg:src/components/MTimeline.vue:151-166).
- `dotColor` does not paint a pending dot, which stays outlined (source: pkg:src/components/MTimeline.vue:156).
- `limit` counts entries, not groups; group headers of hidden entries are not shown (inferred from source: pkg:src/components/MTimeline.vue:123; pkg:src/components/MTimeline.vue:170-173).
- Horizontal layout scrolls sideways when entries do not fit, which is awkward on a phone: prefer the vertical layout on narrow screens (source: pkg:src/components/MTimeline.vue:226; pkg:src/components/MTimeline.vue:233).
- The changelog says the halo stays "with reduced motion"; the source pulses only under `motion-safe`, so the source wins (source: lib@5999b7c:CHANGELOG.md:472; pkg:src/components/MTimeline.vue:247).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MTimeline.vue; site: https://m3ui.dev/components/data-display/mtimeline.
- Example application using it: forge (source: docs@b784151:src/examples/registry.ts).
