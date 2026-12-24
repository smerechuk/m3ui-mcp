---
name: MApiResponse
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MApiResponse }
related: [MApiRequest]
keywords: [api, response, devtools, half, client, pairs, mapirequest, status, chip, colored, class, success]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MApiResponse.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MApiResponse.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The response half of an API client (pairs with MApiRequest): a status chip colored by its class (2xx success, 3xx and 1xx info, 4xx warning, 5xx and network errors error), the time and size, and tabs for the body, the headers and the cookies (parsed from Set-Cookie when not given). The body shows pretty (JSON as an MJsonViewer tree), raw, or as a preview for HTML (a sandboxed frame, no scripts) and images; copy and download buttons sit in the header. Not an M3 component.

## Examples

### Kinds of responses

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApiResponse } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MApiResponse
    :status="res.status"
    :time="res.time"
    :headers="res.headers"
    :body="res.body"
    :error="res.error"
  />
</template>
```

### With MApiRequest

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApiRequest, MApiResponse } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MApiRequest v-model="request" :send="send" />
  <MApiResponse :loading="loading" v-bind="response" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MApiResponse.vue and https://m3ui.dev/components/devtools/mapiresponse
