---
name: parseGanttJson
kind: function
entry: "@m3ui-vue/m3ui-vue/gantt"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toGanttJson, parseGanttCsv, parseMsProjectXml, scheduleTasks, MGantt]
keywords: [import, json, parse, load plan, restore, validate tasks, syntax error, bare array, envelope, wczytaj plan, import json, odczyt, przywrócenie planu, walidacja zadań, błąd składni]
sources:
  - "pkg:src/composables/ganttFormats.ts"
  - "pkg:src/__tests__/ganttFormats.test.ts"
  - "pkg:src/composables/ganttSchedule.ts"
  - "pkg:src/composables/_ganttTime.ts"
  - "pkg:src/gantt.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:412"
  - "docs@a6d865f:src/pages/components/gantt/MGantt.vue"
  - "docs@a6d865f:src/examples/roadmap/RoadmapExample.vue"
  - "https://m3ui.dev/components/gantt/mgantt.md"
verified: { by: "v06-gantt", at: "2026-11-28", method: "test-read" }
---

## Summary

Reads tasks from JSON text: what `toGanttJson` writes, a bare array of tasks, or an object with a `tasks` array; every task needs a valid `start`, ids and names are filled in when missing, and anything else throws a `SyntaxError` (source: pkg:src/composables/ganttFormats.ts:162-176).

## Usage

- Use it for plans saved by `toGanttJson`, for a server response, or a pasted file. Wrap the call in `try`/`catch`: invalid JSON text and shape errors both throw `SyntaxError` (source: pkg:src/composables/ganttFormats.ts:167-173; pkg:src/__tests__/ganttFormats.test.ts:35-36).
- It validates shape only, not meaning: `type`, `dependencies`, `end` and the rest pass through untouched (source: pkg:src/composables/ganttFormats.ts:174).
- To check a loaded plan, follow with `scheduleTasks` (dependencies) or `criticalPath`.

## Lifecycle and SSR

- Pure, safe on the server (source: pkg:src/composables/ganttFormats.ts:1-4).
- Not auto-imported in Nuxt; import from `@m3ui-vue/m3ui-vue/gantt` (source: nuxt:dist/module.mjs:66-69).

## Behavior

- Accepted roots: an array, or an object with an array `tasks`; otherwise `SyntaxError('Expected an array of tasks or { tasks: [...] }')` (source: pkg:src/composables/ganttFormats.ts:167-169; pkg:src/__tests__/ganttFormats.test.ts:35).
- Each element must be an object (else `Task N isn't an object`) with a string `start` that parses to a date (else `Task N has no valid start`); `N` counts from 1 (source: pkg:src/composables/ganttFormats.ts:170-173; pkg:src/__tests__/ganttFormats.test.ts:36).
- A missing or null `id` becomes `t<N>`, a numeric id becomes a string, and a missing `name` becomes `''` (source: pkg:src/composables/ganttFormats.ts:174; pkg:src/__tests__/ganttFormats.test.ts:34).
- Unknown fields are kept on the task (the object is spread), including `data` (source: pkg:src/composables/ganttFormats.ts:174).
- The envelope's `format` and `version` are ignored (source: pkg:src/composables/ganttFormats.ts:166-168).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { parseGanttJson } from '@m3ui-vue/m3ui-vue/gantt'

const tasks = parseGanttJson('[{"name":"Przyjęcie","start":"2026-03-02"}]')
// [{ name: 'Przyjęcie', start: '2026-03-02', id: 't1' }]
</script>

<template>
  <p>{{ tasks[0]?.id }}: {{ tasks[0]?.name }}</p>
</template>
```

### Typical: load into the chart, report errors

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MGantt, parseGanttJson, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'
import { useToast } from '@m3ui-vue/m3ui-vue'

const tasks = ref<GanttTask[]>([])
const text = ref('')
const toast = useToast()

function load() {
  try {
    tasks.value = parseGanttJson(text.value)
  } catch (e) {
    toast.error(e instanceof SyntaxError ? e.message : 'Nieznany błąd odczytu')
  }
}
</script>

<template>
  <textarea v-model="text" rows="4" aria-label="Plan w JSON" />
  <button type="button" @click="load">Wczytaj</button>
  <MGantt v-model:tasks="tasks" class="h-96" />
</template>
```

### Advanced: a typed plan from a server, with a tolerant fallback

`parseGanttJson` is not a schema. Narrow your own `data` after reading, and drop what the app cannot place.

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MGantt, parseGanttJson, scheduleTasks, type GanttTask } from '@m3ui-vue/m3ui-vue/gantt'

interface ZoneData { zone: string }
const props = defineProps<{ raw: string }>()

const tasks = computed<GanttTask<ZoneData>[]>(() => {
  try {
    return scheduleTasks(parseGanttJson(props.raw) as GanttTask<ZoneData>[], { calendar: {} })
      .filter((t) => typeof t.data?.zone === 'string')
  } catch {
    return []
  }
})
</script>

<template>
  <MGantt :tasks="tasks" readonly class="h-80" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { parseGanttJson } from '@m3ui-vue/m3ui-vue/gantt'

const { data: raw } = await useFetch<string>('/api/plan', { responseType: 'text', default: () => '[]' })
const tasks = computed(() => parseGanttJson(raw.value))
</script>

<template>
  <MGantt :tasks="tasks" readonly class="h-80" />
</template>
```

## Pitfalls

- The `start` check is `Date.parse`-level, and the string is kept as written: `'03/04/2026'` passes (JavaScript reads it month-first) and reaches the chart un-normalised, while `'nope'` throws. Write `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm`; unlike the CSV reader there is no day-first handling (checked by running; source: pkg:src/composables/ganttFormats.ts:173-174; pkg:src/composables/_ganttTime.ts:30).
- `end` is not validated: a bad end passes here, and `taskSpan` then returns `end: NaN` for that task (not a milestone and not a zero-length span), which a chart cannot place (checked by running; source: pkg:src/composables/ganttFormats.ts:174; pkg:src/composables/ganttSchedule.ts:92-94).
- An id that duplicates another is not detected; duplicate ids confuse dependencies and selection (inferred from source: pkg:src/composables/ganttFormats.ts:174).
- `JSON.parse` errors (broken text) are also `SyntaxError`, so the message may not mention tasks (source: pkg:src/composables/ganttFormats.ts:167).
- Do not build a plan by `JSON.parse` of untrusted text into a chart without this function: a missing `start` would reach `MGantt` unchecked (inferred from source: pkg:src/composables/ganttFormats.ts:173).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/gantt/MGantt.vue ; site: https://m3ui.dev/components/gantt/mgantt (Import and Export demo).
- Example apps that use it: `roadmap` (https://m3ui.dev/examples/roadmap).
