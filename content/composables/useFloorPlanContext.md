---
name: useFloorPlanContext
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3FloorPlanContext }
ssr: ok
since: "2.2.0"
related: []
keywords: [floor, plan, context, controls, wherever, they, given, template, ref, else, enclosing, inside]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useFloorPlan.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The context of a plan, for controls of your own wherever they are: the plan given (its template ref, or its `context`), else the enclosing one (inside its slots), else null until there is one. What MFloorPlanToolbar, MFloorPlanInspector and MFloorPlanLegend use for their `plan` prop. Call it in `setup`.

## Examples

### Import

```ts
import { useFloorPlanContext } from '@m3ui-vue/m3ui-vue'

export const fn = useFloorPlanContext
```
