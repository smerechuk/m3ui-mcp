---
name: parseLogic
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [parse, logic, math, parses, boolean, expression, throws, logicexprerror, position]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/logicExpr.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Parses a boolean expression; throws a `LogicExprError` with the position when it can't.

## Examples

### Import

```ts
import { parseLogic } from '@m3ui-vue/m3ui-vue/math'

export const fn = parseLogic
```
