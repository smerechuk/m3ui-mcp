---
name: appSprings
kind: function
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [app, springs, kit, motion, scheme, motionsprings, getmotionscheme]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/motion.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The springs of the app's motion scheme: `motionSprings[getMotionScheme()]`.

## Examples

### Import

```ts
import { appSprings } from '@m3ui-vue/m3ui-vue/kit'

export const fn = appSprings
```
