---
name: MApprovalRequest
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MApprovalRequest }
related: []
keywords: [approval, request, agent, asking, permission, before, runs, tool, name, why, arguments, would]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MApprovalRequest.vue"
  - "docs@e5c48b9:src/pages/components/ai/MApprovalRequest.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An AI agent asking permission before it runs a tool: the tool's name, why, the arguments it would pass (a JSON tree, editable as JSON with `editable`), how risky it is (low / medium / high, colored secondary / tertiary / error), and Approve, Deny and Always allow. Once decided, the buttons fold away and the header shows the outcome with an M3 fade-through. Not an M3 component (built from M3 pieces). `status` is a v-model, so the decision can also come from elsewhere (a policy, another device).

## Examples

### Low, medium and high risk

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApprovalRequest } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MApprovalRequest
    v-model:status="status"
    tool="deploy_production"
    risk="high"
    description="Deploys commit 4f2a9c1 to production. 12,400 users are online."
    :args="{ service: 'web', commit: '4f2a9c1', strategy: 'rolling', regions: ['eu-west', 'us-east'] }"
    :allow-always="false"
    @approve="(args) => agent.resume(args)"
    @deny="agent.cancel()"
  />
</template>
```

### Edit before approving

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApprovalRequest } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MApprovalRequest
    v-model:status="status"
    tool="create_calendar_event"
    risk="low"
    editable
    :args="{ title: 'Design review', start: '2026-12-15T10:00', minutes: 45, guests: ['ana@m3ui.dev', 'li@m3ui.dev'] }"
    @approve="(args) => (sent = args)"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MApprovalRequest.vue and https://m3ui.dev/components/ai/mapprovalrequest
