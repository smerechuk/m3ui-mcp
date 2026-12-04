---
name: MGantt
category: gantt
entry: "@m3ui-vue/m3ui-vue/gantt"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MGantt }
related: [MGanttControls, MResourceTimeline, useGantt, scheduleTasks, criticalPath, rollupSummaries, toGanttCsv, toGanttJson, toMsProjectXml]
keywords: [gantt, timeline, project plan, schedule, tasks, dependencies, critical path, milestones, wykres gantta, harmonogram, zadania, zależności, ścieżka krytyczna, kamień milowy]
sources:
  - "pkg:src/components/MGantt.vue:1-134"
  - "pkg:src/components/MGantt.vue:140-378"
  - "pkg:src/components/MGantt.vue:407-618"
  - "pkg:src/components/MGantt.vue:649-945"
  - "pkg:src/components/MGantt.vue:996-1324"
  - "pkg:src/components/MGantt.vue:1326-1704"
  - "pkg:src/components/MResourceTimeline.vue:1-5"
  - "pkg:src/composables/useGantt.ts:1-105"
  - "pkg:src/__tests__/MGantt.test.ts:38-235"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:178-192"
  - "lib@63e26b0:CHANGELOG.md:408"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MGantt` renders an interactive Gantt chart pairing a virtualized hierarchical task tree (`columns`, collapsible summaries, inline rename, drag reorder) with a zoomable timeline of task bars, milestones, summary brackets, dependency arrows, baselines, and critical-path highlighting (source: pkg:src/components/MGantt.vue:1-37; pkg:src/components/MGantt.vue:1326-1678).

## Usage

### When to use

- Project roadmaps, inbound wave schedules, warehouse maintenance plans, or launch timelines where tasks have start/end dates, parent summaries, progress percentages, and finish/start dependencies (source: pkg:src/components/MGantt.vue:7-21; docs@a6d865f:src/pages/components/gantt/MGantt.vue).
- Schedules requiring automatic downstream rescheduling (`schedule="auto"`), working-day calendars (`calendar`), critical-path slack inspection (`criticalPath`), or baseline comparison (`baselines`) (source: pkg:src/components/MGantt.vue:85-92).

### When not to use

- Resource allocation / shift rosters grouped by person, room, dock, or machine with capacity conflict checking: use `MResourceTimeline` (source: pkg:src/components/MResourceTimeline.vue:1-5).
- Node-and-edge workflow graphs without a time axis: use `MFlow`.

## Anatomy and variants

- **Root container**: `<div class="m3-gantt flex flex-col overflow-hidden rounded-md bg-surface text-on-surface">` with `#default` (`{ gantt }`) above the synchronized scrollable grid/timeline viewport (source: pkg:src/components/MGantt.vue:1327-1330).
- **Task tree list**: sticky left `role="treegrid"` column area (`gridWidth`, collapsible via `gridCollapsed` or `columns="[]"`) with a draggable and keyboard-adjustable splitter handle; default columns are `name`, `start` (`hideBelow: 600`), and `duration` (`hideBelow: 600`) (source: pkg:src/components/MGantt.vue:240-262; pkg:src/components/MGantt.vue:1340-1457).
- **Timeline pane**: synchronized time header, weekend/off-time background, SVG dependency links (`FS`, `SS`, `FF`, `SF`), optional baseline strips, and task bars:
  - regular bars with progress fill, sliding label when clipped on the left, resize handles (`start`/`end`), bottom progress triangle, and link dots;
  - summary brackets (`.m3-gantt-summary`) whose dates and progress roll up from children via `rollupSummaries`;
  - diamond milestones (`type: 'milestone'`) with an enlarged coarse-pointer touch hit area (source: pkg:src/components/MGantt.vue:145-146; pkg:src/components/MGantt.vue:1460-1645).
- **Tooltip and slots**: `#bar` (`{ task, selected, critical }`), dynamic `cell-<key>` slots (`{ task, value }`), `#tooltip` (`{ task, slack }`, teleported to `body`), `#empty`, and `#default` (`{ gantt }`) (source: pkg:src/components/MGantt.vue:27-31; pkg:src/components/MGantt.vue:1429-1435; pkg:src/components/MGantt.vue:1648-1675).

## Behavior

- **Virtualization and zoom**: renders only rows near the scroll viewport (`OVERSCAN` 6 rows) and zooms across `hour`, `day`, `week`, `month`, `quarter`, and `year` scales via `v-model:scale`, `pxPerDay`, Ctrl + wheel, touch pinch, or `MGanttControls` (source: pkg:src/components/MGantt.vue:280-338).
- **Direct manipulation**: dragging a bar moves it (summaries move their descendants; multi-selected bars move together); dragging `start`/`end` resizes; dragging the progress triangle updates `progress`; dragging link dots onto another bar creates a dependency (`FS`, `SS`, `FF`, `SF` based on which ends are connected) and prevents cycles or family self-links (source: pkg:src/components/MGantt.vue:554-572; pkg:src/components/MGantt.vue:703-934; pkg:src/__tests__/MGantt.test.ts:51-87).
- **Panning and touch**: mouse drag on the timeline background—or on `readonly` / `draggable: false` bars—pans the scroll area while suppressing native browser drag-and-drop; on touch, a short hold (250ms on bars, 350ms on rows) enters drag mode while tapping a bar toggles its tooltip card (source: pkg:src/components/MGantt.vue:649-675; pkg:src/components/MGantt.vue:905-912; pkg:src/__tests__/MGantt.test.ts:132-176).
- **Undo/redo and auto-scheduling**: maintains a 100-step undo/redo stack for moves, resizes, progress changes, links/unlinks, row reorders, renames, and `addTasks`/`removeTasks`; when `schedule="auto"`, `scheduleTasks` pushes dependent tasks respecting `calendar` working days (source: pkg:src/components/MGantt.vue:148-179; pkg:src/components/MGantt.vue:837-839; pkg:src/__tests__/MGantt.test.ts:63-75).
- **Compact responsiveness**: when the chart's own width is under 600px, tree indentation narrows from 20px to 12px and columns with `hideBelow` higher than the chart width hide automatically (source: pkg:src/components/MGantt.vue:305-307; pkg:src/__tests__/MGantt.test.ts:209-213).

## Styling

- Extra `class`/`style`/attrs fall through to the single root (no `inheritAttrs: false`); the default slot is rendered above the scroller inside the root (the place for `MGanttControls`), so the toolbar takes part of the root height (source: pkg:src/components/MGantt.vue:1327-1329).
- Task bar color roles (`primary`, `secondary`, `tertiary`, `error`, `success`, `neutral`) map to M3 container tokens; critical-path tasks and links automatically switch to `error` tokens when `criticalPath` is enabled (source: pkg:src/components/MGantt.vue:1088-1099; pkg:src/__tests__/MGantt.test.ts:114-123).

## Accessibility

- The task list implements `role="treegrid"` with `aria-rowcount`, `aria-multiselectable="true"`, `role="row"` (`aria-level`, `aria-rowindex`, `aria-expanded`, `aria-selected`), `role="columnheader"`, and `role="gridcell"`; the timeline pane is `aria-hidden="true"` and announcements go through a polite `aria-live` region (source: pkg:src/components/MGantt.vue:1344-1400; pkg:src/components/MGantt.vue:1463; pkg:src/components/MGantt.vue:1676).
- Full keyboard support in the treegrid: Up/Down/Home/End move focus and selection, Left/Right collapse/expand or jump to parent/child, Space toggles selection, Enter emits `task-dblclick`, F2 starts inline rename, Delete/Backspace deletes (via `beforeDelete`), Alt + Left/Right moves (`+ Shift` resizes end), Alt + Up/Down reorders, Ctrl/Cmd + `]` / `[` indents/outdents, and Ctrl/Cmd + Z / Y undoes/redoes (source: pkg:src/components/MGantt.vue:1158-1231).
- Clicking a dependency arrow and pressing Delete removes it when not `readonly` (source: pkg:src/components/MGantt.vue:1232-1239).

## SSR / Nuxt

- Marked `ssr: caveats`: renders the grid and timeline DOM without accessing `window` in setup, but initial scroll positioning to `today` (or the first task) and the current-time fallback (`Date.now()` when `today` is omitted) execute client-side on mount, and the tooltip uses `<Teleport to="body">` when active (source: pkg:src/components/MGantt.vue:277; pkg:src/components/MGantt.vue:1304-1314; pkg:src/components/MGantt.vue:1657).
- Auto-imported in Nuxt as `<MGantt>` from `@m3ui-vue/m3ui-vue/gantt` with no external peer dependencies (source: nuxt:dist/module.mjs:56-61).
- No `<ClientOnly>` is required for correctness: the only browser-dependent steps are in `onMounted` (non-passive `touchmove` listener and the initial `scrollLeft` jump to `today`/first task), so the server HTML starts scrolled at 0 and the client jumps after mount. The tooltip is a `<Teleport to="body">` guarded by a `v-if` on the active tooltip task, so nothing is teleported during SSR (source: pkg:src/components/MGantt.vue:1304-1314; pkg:src/components/MGantt.vue:1657-1659).
- The today line and the empty-chart fallback use `Date.now()` unless `today` is passed (`YYYY-MM-DD`), so pass `today` explicitly if server and browser time zones can differ (source: pkg:src/components/MGantt.vue:94; pkg:src/components/MGantt.vue:277).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = ref<GanttTask[]>([
  { id: '1', name: 'Przygotowanie strefy', start: '2026-12-01', end: '2026-12-03', progress: 100 },
  { id: '2', name: 'Rozładunek kontenera', start: '2026-12-04', end: '2026-12-06', dependencies: ['1'] },
])
</script>

<template>
  <MGantt v-model:tasks="tasks" class="h-80 border border-outline-variant" />
</template>
```

### Typical: toolbar, auto-scheduling, critical path, and baselines

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, MGanttControls, type GanttScale, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const scale = ref<GanttScale>('day')
const tasks = ref<GanttTask[]>([
  { id: 'p1', name: 'Fala poranna', start: '2026-12-01', end: '2026-12-05' },
  {
    id: 't1',
    parentId: 'p1',
    name: 'Kompletacja palet',
    start: '2026-12-01',
    end: '2026-12-03',
    baselineStart: '2026-12-01',
    baselineEnd: '2026-12-02',
    progress: 75,
  },
  { id: 't2', parentId: 'p1', name: 'Foliowanie i etykiety', start: '2026-12-04', end: '2026-12-05', dependencies: ['t1'] },
  { id: 'm1', name: 'Odjazd kuriera', start: '2026-12-06', type: 'milestone', dependencies: ['t2'] },
])
</script>

<template>
  <MGantt
    v-model:tasks="tasks"
    v-model:scale="scale"
    schedule="auto"
    critical-path
    baselines
    today="2026-12-02"
    class="h-96 border border-outline-variant"
  >
    <MGanttControls />
  </MGantt>
</template>
```

### Advanced: Wave plan with custom column slot and Nuxt auto-import

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

const gridCollapsed = ref(false)
const tasks = ref<GanttTask[]>([
  { id: 'w1', name: 'Fala #104', start: '2026-12-02T08:00', end: '2026-12-02T12:00', progress: 60, data: { dock: 'Rampa 2' } },
  { id: 'w2', name: 'Fala #105', start: '2026-12-02T12:30', end: '2026-12-02T16:00', dependencies: ['w1'], color: 'tertiary', data: { dock: 'Rampa 4' } },
])
const columns = [
  { key: 'name', label: 'Zadanie' },
  { key: 'dock', label: 'Rampa', width: 96, hideBelow: 600 },
  { key: 'progress', label: 'Postęp', width: 72, align: 'end' as const },
]
</script>

<template>
  <MGantt
    v-model:tasks="tasks"
    v-model:grid-collapsed="gridCollapsed"
    :columns="columns"
    scale="hour"
    :row-height="44"
    today="2026-12-02T10:00"
    class="h-[420px] border border-outline-variant"
  >
    <MGanttControls :scales="['hour', 'day', 'week']" />
    <template #['cell-dock']="{ value }">
      <span class="text-label-medium text-primary">{{ value }}</span>
    </template>
  </MGantt>
</template>
```

## Pitfalls

- **Height contract**: the root is `m3-gantt flex flex-col overflow-hidden rounded-md` and the scroller is `min-h-0 flex-1 overflow-auto`, whose inner box has an explicit pixel height (`headerHeight` 56 + `max(rows x rowHeight, viewport height)`). Without a height on the root it does not collapse: it grows to show every row and never scrolls vertically (row virtualization only trims DOM when the scroller is shorter than the content). Give the root a bounded height (`h-[480px]`, or `flex-1 min-h-0` in a sized flex parent) for an internal vertical scroll with the sticky header (source: pkg:src/components/MGantt.vue:238; pkg:src/components/MGantt.vue:335-338; pkg:src/components/MGantt.vue:1327-1337).
- Date-only tasks (`YYYY-MM-DD`) treat `end` as inclusive and always snap to whole days (`1440` minutes), ignoring custom `snap` values (source: pkg:src/components/MGantt.vue:782-784).
- Summary tasks (tasks referenced by children via `parentId`) have their `start`, `end`, and `progress` automatically rolled up from their children and cannot be independently resized or given manual progress handles (source: pkg:src/components/MGantt.vue:145-146; pkg:src/components/MGantt.vue:1590; pkg:src/components/MGantt.vue:1612).
- Providing a custom `cell-name` slot overrides the default double-click-to-rename `<span>` in the `name` column unless you wire rename or `task-dblclick` yourself (source: pkg:src/components/MGantt.vue:1429-1431).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue; site: https://m3ui.dev/components/gantt/mgantt.
- Example apps that use it: `roadmap` (https://m3ui.dev/examples).
