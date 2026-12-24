---
name: finishAnimations
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [finish, animations, testing, ends, every, running, web, animation, root, default, whole, document]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Ends every running Web Animation under `root` (default: the whole document, so teleported panels count). The library plays enter/exit motion (sheets, drawers, menus, MTransition) as Web Animations, which a test DOM never advances on its own: finishing them runs their `onfinish`, so a closed panel unmounts. Returns how many it ended.

## Examples

### Import

```ts
import { finishAnimations } from '@m3ui-vue/m3ui-vue/testing'

export const fn = finishAnimations
```
