---
name: MGanttControls
category: gantt
entry: "@m3ui-vue/m3ui-vue/gantt"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGanttControls }
related: [MGantt, MResourceTimeline, useGantt, useResourceTimeline, MSegmentedButton, MIconButton]
keywords: [gantt controls, timeline toolbar, scale, zoom, fit, today, fold, undo, redo, pasek narzędzi, skala, powiększenie, dzisiaj]
sources:
  - "pkg:src/components/MGanttControls.vue:1-105"
  - "pkg:src/composables/useGantt.ts:72-95"
  - "pkg:src/components/MGantt.vue:1297-1302"
  - "pkg:src/components/MResourceTimeline.vue:852-868"
  - "pkg:src/__tests__/MGantt.test.ts:199-207"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:178-186"
  - "lib@63e26b0:CHANGELOG.md:410"
  - "docs@a6d865f:src/pages/components/gantt/MGanttControls.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MGanttControls` is the shared toolbar for `MGantt` and `MResourceTimeline` (placed in their default slot), offering a task-list visibility toggle (`MGantt`), scale segmented button, zoom in/out, fit-all, scroll-to-today, expand/collapse-all, and undo/redo actions (source: pkg:src/components/MGanttControls.vue:1-105).

## Usage

### When to use

- Placed in the default slot of `MGantt` or `MResourceTimeline` whenever users need quick switching between time scales, zoom/fit controls, jump-to-today, tree/group folding, or undo/redo buttons (source: pkg:src/components/MGanttControls.vue:39-104; docs@a6d865f:src/pages/components/gantt/MGanttControls.vue).
- Customizing the toolbar with extra filters or "Add" buttons in `#default` (start) or `#end` (right-aligned) (source: pkg:src/components/MGanttControls.vue:75; pkg:src/components/MGanttControls.vue:102-103).

### When not to use

- Outside `<MGantt>` or `<MResourceTimeline>`: `MGanttControls` injects `TIMELINE_CONTROLS_KEY` and throws `MGanttControls must be inside <MGantt> or <MResourceTimeline>` if no host provides it (source: pkg:src/components/MGanttControls.vue:39-40).
- Inside `MFlow`: use `MFlowControls`.

## Anatomy and variants

- **Toolbar strip**: `<div role="toolbar">` with `flex-wrap items-center gap-2 border-b border-outline-variant px-3 py-2` (source: pkg:src/components/MGanttControls.vue:67).
- **Controls in order**:
  - `list` toggle (`MIconButton`, shown only when the host provides a collapsible list such as `MGantt` with non-empty columns);
  - `#default` slot;
  - `MSegmentedButton` in compact density for `scales` (default `['day', 'week', 'month', 'quarter']`; pass `[]` to hide);
  - `zoom` out/in buttons, `fit` button, `today` button, `fold` expand/collapse-all button (hidden when `foldable` is false), and `history` undo/redo buttons (hidden when host `readonly` is true);
  - spacer and `#end` slot (source: pkg:src/components/MGanttControls.vue:68-103).

## Behavior

- Automatically adapts to its host (`MGantt` or `MResourceTimeline`) via `TIMELINE_CONTROLS_KEY` (`TimelineControls`): `list` shows only on `MGantt`, `fold` shows only when summaries or resource groups exist, and `history` hides when `readonly` is true (source: pkg:src/components/MGanttControls.vue:62; pkg:src/components/MGanttControls.vue:90-100; pkg:src/components/MGantt.vue:1297-1302; pkg:src/components/MResourceTimeline.vue:852-868).
- Listens to `(pointer: coarse)` via `window.matchMedia` on mount and increases icon button size from `sm` to `48` px on touch devices (source: pkg:src/components/MGanttControls.vue:52-61).
- Clicking `fit` zooms and scrolls the host so all tasks or events fit across the timeline width (source: pkg:src/components/MGanttControls.vue:88; pkg:src/__tests__/MGantt.test.ts:228-234).

## Styling

- Renders as a full-width top bar separated by `border-b border-outline-variant`; uses `MSegmentedButton` and `MIconButton` M3 styling with wrapping (`flex-wrap`) on narrow screens (source: pkg:src/components/MGanttControls.vue:67-104).

## Accessibility

- Uses `role="toolbar"` and passes localized labels from `useLocale()` (`ganttShowList`, `ganttHideList`, `ganttScaleHour`..`ganttScaleYear`, `ganttZoomOut`, `ganttZoomIn`, `ganttFit`, `ganttToday`, `ganttExpandAll`, `ganttCollapseAll`, `ganttUndo`, `ganttRedo`) to every button (source: pkg:src/components/MGanttControls.vue:43-50; pkg:src/components/MGanttControls.vue:67-100).

## SSR / Nuxt

- Renders cleanly on SSR inside `<MGantt>` or `<MResourceTimeline>`; `window.matchMedia` is checked only inside the mount hook, defaulting button size to `sm` on the server (source: pkg:src/components/MGanttControls.vue:52-61).
- Auto-imported in Nuxt as `<MGanttControls>` from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, MGanttControls, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([
  { id: '1', name: 'Przyjęcie dostawy', start: '2026-12-01', end: '2026-12-03' },
])
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-72 border border-outline-variant">
    <MGanttControls />
  </MGantt>
</template>
```

### Typical: resource timeline toolbar with hour/day scales and custom action

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGanttControls, MResourceTimeline, type TimelineEvent, type TimelineResource } from '@m3ui-vue/m3ui-vue/gantt'

const resources = ref<TimelineResource[]>([
  { id: 'd1', name: 'Rampa 1', group: 'Przyjęcia' },
  { id: 'd2', name: 'Rampa 2', group: 'Przyjęcia' },
])
const events = ref<TimelineEvent[]>([
  { id: 'e1', resourceId: 'd1', start: '2026-12-01T08:00', end: '2026-12-01T11:00', title: 'Transport A' },
])

function addBooking() {
  events.value = [
    ...events.value,
    { id: `e${events.value.length + 1}`, resourceId: 'd2', start: '2026-12-01T12:00', end: '2026-12-01T14:00', title: 'Nowa awizacja' },
  ]
}
</script>

<template>
  <MResourceTimeline v-model:events="events" :resources="resources" start="2026-12-01T06:00" class="h-80 border border-outline-variant">
    <MGanttControls :scales="['hour', 'day', 'week']">
      <template #end>
        <MButton variant="tonal" size="sm" icon="add" @click="addBooking">Dodaj awizację</MButton>
      </template>
    </MGanttControls>
  </MResourceTimeline>
</template>
```

### Advanced: Compact read-only controls in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const tasks = ref([
  { id: 'p1', name: 'Inwentaryzacja roczna', start: '2026-12-10', end: '2026-12-14' },
  { id: 't1', parentId: 'p1', name: 'Sektor A', start: '2026-12-10', end: '2026-12-12' },
  { id: 't2', parentId: 'p1', name: 'Sektor B', start: '2026-12-12', end: '2026-12-14' },
])
</script>

<template>
  <MGantt v-model:tasks="tasks" readonly today="2026-12-11" class="h-72 border border-outline-variant">
    <MGanttControls :scales="['day', 'week']" :zoom="false" :history="false" />
  </MGantt>
</template>
```

## Pitfalls

- **Touch sizing is applied after mount**: the server renders `sm` buttons; on `(pointer: coarse)` devices they switch to 48px in `onMounted`, so the bar grows once after hydration (no mismatch, but a small layout shift) (source: pkg:src/components/MGanttControls.vue:51-61).
- **Layout**: root is `div.flex.flex-wrap.items-center.gap-2.border-b.px-3.py-2`; the default slot goes before the scale selector, `#end` after a `flex-1` spacer. `class` falls through to the root. Unlike `MFlowControls` it is a normal-flow bar, not an overlay: place it in the host's default slot and it takes its own row (source: pkg:src/components/MGanttControls.vue:66-104).
- **Buttons disappear by state, not only by prop**: the fold button needs `gantt.foldable`, undo/redo are hidden when the host is `readonly`, and the list button needs the host's `hasList`; a prop set to `true` does not force them (source: pkg:src/components/MGanttControls.vue:62; pkg:src/components/MGanttControls.vue:90-97).
- Rendering `MGanttControls` outside `<MGantt>` or `<MResourceTimeline>` throws immediately during setup (source: pkg:src/components/MGanttControls.vue:39-40).
- On `MResourceTimeline`, the `list` button never renders even when `:list="true"` because `MResourceTimeline` does not expose `hasList` or `setGridCollapsed` on `TIMELINE_CONTROLS_KEY` (source: pkg:src/components/MGanttControls.vue:62; pkg:src/components/MResourceTimeline.vue:852-868).
- Pass `:scales="[]"` rather than omitting `scales` when you want to hide the scale segmented control (source: pkg:src/components/MGanttControls.vue:30; pkg:src/components/MGanttControls.vue:77).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGanttControls.vue; site: https://m3ui.dev/components/gantt/mganttcontrols.
- Example apps that use it: `roadmap`, `shifts` (https://m3ui.dev/examples).
