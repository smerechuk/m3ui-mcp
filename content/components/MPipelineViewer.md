---
name: MPipelineViewer
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPipelineViewer }
related: []
keywords: [pipeline, viewer, devtools, glance, gitlab, github, actions, draw, stages, columns, jobs, joined]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPipelineViewer.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MPipelineViewer.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A CI/CD pipeline at a glance, as GitLab or GitHub Actions draw it: stages as columns of jobs joined by connectors, each job with its status (running ones spin and their connectors flow), duration (ticking live from `startedAt` while it runs), a retry button when it failed and a play button when it waits for a manual start. Jobs with `steps` expand in place to list them. Without `needs` the stages connect column to column; give jobs `needs` (job ids) and the connectors follow those instead (a DAG). It scrolls sideways when the stages don't fit, and below `breakpoint` (its own width) it turns into a compact vertical list. Arrow keys move between jobs. Not an M3 component.

## Examples

### A live pipeline

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MPipelineViewer } from '@m3ui-vue/m3ui-vue'
const stages = ref([
  { id: 'build', name: 'Build', jobs: [
    { id: 'install', name: 'install', status: 'success', duration: 2200, caption: 'pnpm 10' },
    { id: 'compile', name: 'compile', status: 'success', duration: 3200 },
  ] },
  { id: 'test', name: 'Test', jobs: [
    { id: 'unit', name: 'unit tests', status: 'running', startedAt: Date.now(), steps: [...] },
    { id: 'lint', name: 'lint', status: 'failed', allowFailure: true, duration: 1800 },
  ] },
  // … update statuses as your CI's webhooks or polling report them
])
</script>

<template>
  <MPipelineViewer
    v-model:expanded="expanded"
    v-model:selected="selected"
    :stages="stages"
    @retry="(job) => api.post(`/jobs/${job.id}/retry`)"
    @run="(job) => api.post(`/jobs/${job.id}/play`)"
  />
</template>
```

### Jobs with needs

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MPipelineViewer } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MPipelineViewer :stages="stages" />
  <!-- { id: 'web-test', name: 'web tests', status: 'running', startedAt, needs: ['web'] } -->
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MPipelineViewer.vue and https://m3ui.dev/components/devtools/mpipelineviewer
