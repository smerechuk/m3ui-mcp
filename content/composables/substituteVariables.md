---
name: substituteVariables
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [substitute, variables, replaces, name, vars, unknown, names, left, they]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/apiRequest.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Replaces `{{name}}` with `vars.name` (unknown names are left as they are)

## Examples

### Import

```ts
import { substituteVariables } from '@m3ui-vue/m3ui-vue'

export const fn = substituteVariables
```
