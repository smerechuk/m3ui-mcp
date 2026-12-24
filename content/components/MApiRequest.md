---
name: MApiRequest
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MApiRequest }
related: [MApiResponse]
keywords: [api, request, devtools, half, client, postman, insomnia, pairs, mapiresponse, colored, method, menu]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MApiRequest.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MApiRequest.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The request half of an API client, like Postman or Insomnia (pairs with MApiResponse): a colored method menu, the URL, and tabs for query params (kept in sync with the URL both ways, unchecked rows kept aside) and path variables (`/users/:id` or `{id}`), authorization (bearer, basic, API key in a header or the query), headers and the body (JSON with validation and formatting, text, URL-encoded or form fields). `{{name}}` placeholders are filled from `variables` when sent. Send (or Ctrl/⌘ + Enter) emits the resolved request (method, final URL, headers, body: ready for `fetch`); it doesn't fetch anything itself unless you give it a `send` function, then it shows the progress and emits the result. The body editor is a plain textarea: put MJsonEditor (from the `/code-editor` entry) in the `#body` slot for a code editor. Not an M3 component.

## Examples

### An API client

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApiRequest, MApiResponse } from '@m3ui-vue/m3ui-vue'
const request = ref({ method: 'GET', url: '{{baseUrl}}/users?limit=3', auth: { type: 'bearer', token: '{{token}}' } })
const variables = { baseUrl: 'https://api.example.dev/v1', token: userToken }
const response = ref(null)
const loading = ref(false)

async function send(r) {
  loading.value = true
  const started = performance.now()
  try {
    const res = await fetch(r.url, { method: r.method, headers: r.headers, body: r.body })
    response.value = {
      status: res.status,
      time: performance.now() - started,
      headers: [...res.headers],
      body: await res.text(),
    }
  } catch (e) {
    response.value = { status: 0, error: String(e) }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <MApiRequest v-model="request" :variables="variables" :send="send" />
  <MApiResponse
    :loading="loading"
    :status="response?.status"
    :time="response?.time"
    :headers="response?.headers"
    :body="response?.body"
    :error="response?.error"
  />
</template>
```

### Without a send function

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MApiRequest } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MApiRequest v-model="request" @send="(r) => (sent = r)" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MApiRequest.vue and https://m3ui.dev/components/devtools/mapirequest
