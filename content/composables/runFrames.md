---
name: runFrames
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [run, frames, testing, lets, library, spring, loops, raf, time]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Lets the library's spring loops (rAF) run for `ms` of their time. With fake timers pass `advance` (they drive `requestAnimationFrame` too); without, it waits for frames in real time.

## Examples

### Import

```ts
import { runFrames } from '@m3ui-vue/m3ui-vue/testing'

export const fn = runFrames
```
