---
name: playSamples
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.14.0"
related: []
keywords: [play, samples, kit, plays, linear, web, animation, mapped, keyframe]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_springAnimation.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Plays `samples` on `el` as a linear Web Animation, each mapped to a keyframe. Null when there's nothing to play or no Web Animations API (the inline end state then simply stands).

## Examples

### Import

```ts
import { playSamples } from '@m3ui-vue/m3ui-vue/kit'

export const fn = playSamples
```
