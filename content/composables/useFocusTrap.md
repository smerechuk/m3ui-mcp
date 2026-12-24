---
name: useFocusTrap
kind: composable
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: true, name: useM3FocusTrap }
ssr: ok
since: "1.14.0"
related: []
keywords: [focus, trap, kit, traps, keyboard, container, active, "true", see, file, comment]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Traps keyboard focus in `container()` while `active()` is true; see the file comment. `container` is read after the DOM updates, so a surface rendered by the same `v-if` that `active` drives is already there.

## Examples

### Import

```ts
import { useFocusTrap } from '@m3ui-vue/m3ui-vue/kit'

export const fn = useFocusTrap
```
