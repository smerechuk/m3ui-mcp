---
name: sampleAt
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [sample, kit, value, samples, time, playback, animation, currenttime, linear, between, frames]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_springAnimation.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The value `samples` has `time` ms into playback (an Animation's currentTime), linear between frames.

## Examples

### Import

```ts
import { sampleAt } from '@m3ui-vue/m3ui-vue/kit'

export const fn = sampleAt
```
