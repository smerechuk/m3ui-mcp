---
name: nextFrame
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [next, frame, testing, waits, animation, vue, tick]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Waits for the next animation frame, then Vue's next tick. With fake timers, advance the clock instead.

## Examples

### Import

```ts
import { nextFrame } from '@m3ui-vue/m3ui-vue/testing'

export const fn = nextFrame
```
