---
name: useEscapeStack
kind: composable
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: true, name: useM3EscapeStack }
ssr: ok
since: "1.14.0"
related: []
keywords: [escape, stack, kit, calls, onescape, active, unless, something, opened, later, top]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useEscapeStack.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Calls `onEscape` on Escape while `active`, unless something opened later is on top of it.

## Examples

### Import

```ts
import { useEscapeStack } from '@m3ui-vue/m3ui-vue/kit'

export const fn = useEscapeStack
```
