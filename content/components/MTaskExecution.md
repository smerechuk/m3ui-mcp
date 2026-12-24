---
name: MTaskExecution
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTaskExecution }
related: []
keywords: [task, execution, agent, plan, live, checklist, step, status, pending, spinner, running, done]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTaskExecution.vue"
  - "docs@e5c48b9:src/pages/components/ai/MTaskExecution.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An AI agent's plan as a live checklist: each step with its status (pending, a spinner while running, done, failed, skipped) on a rail that fills as the work advances, its elapsed time, substeps, an error and collapsible logs, under a header with the progress ("3 of 7 steps"), a progress bar and the total time. Not an M3 component (built from M3 pieces). `steps` is a v-model: update a step's status as the agent reports it; with `interactive` the user can retry a failed step, skip one or mark it done, which updates the model and emits the action.

## Examples

### A coding agent at work

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTaskExecution } from '@m3ui-vue/m3ui-vue'
const steps = ref([
  { id: 'read', title: 'Read the issue and the failing test' },
  { id: 'find', title: 'Find the cause', substeps: [
    { id: 'find-a', title: 'Search for :dir(rtl) in the styles' },
    { id: 'find-b', title: 'Check how the thumb position is computed' },
  ] },
  { id: 'fix', title: 'Write the fix in MSlider.vue' },
  // …
])

// As the agent reports progress:
step.status = 'running'; step.startedAt = Date.now()
step.status = 'done'; step.duration = 1800
step.status = 'error'; step.error = '1 test failed'; step.logs = [...]
</script>

<template>
  <MTaskExecution v-model:steps="steps" title="Fix #412: RTL slider" interactive @retry="(step) => agent.retry(step.id)" />
</template>
```

### Finished, with a skipped step

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTaskExecution } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTaskExecution v-model:steps="steps" title="Monthly bookkeeping" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MTaskExecution.vue and https://m3ui.dev/components/ai/mtaskexecution
