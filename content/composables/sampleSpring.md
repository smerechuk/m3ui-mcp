---
name: sampleSpring
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [sample, spring, kit, starting, velocity, units, per, frame, every, samplems, until, within]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_springAnimation.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The spring from `from` to `to`, starting at `velocity` (units/s), one sample per 60Hz frame (or every `sampleMs`) until it's within `epsilon` of `to` (and slower than `epsilon * 10` per second, unless `positionOnly`: a trajectory played backwards too, like a menu's close, mustn't start with a flat tail). The last sample is exactly `to`.

## Examples

### Import

```ts
import { sampleSpring } from '@m3ui-vue/m3ui-vue/kit'

export const fn = sampleSpring
```
