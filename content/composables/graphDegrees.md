---
name: graphDegrees
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [graph, degrees, math, node, number, edges, self, loop, counts, twice]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/graph.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Each node's number of edges (a self loop counts twice)

## Examples

### Import

```ts
import { graphDegrees } from '@m3ui-vue/m3ui-vue/math'

export const fn = graphDegrees
```
