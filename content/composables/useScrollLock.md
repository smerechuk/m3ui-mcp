---
name: useScrollLock
kind: composable
entry: "@m3ui-vue/m3ui-vue/kit"
nuxt: { autoImport: true, name: useM3ScrollLock }
ssr: ok
since: "1.14.0"
related: []
keywords: [scroll, lock, kit, locks, page, active, "true", start, too, dialog, mounted, open]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/_useScrollLock.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Locks the page's scroll while `active` is true (from the start too: a dialog mounted open locks it), and releases it when it turns false or the component unmounts. Without `active`, drive it with the returned `set`.

## Examples

### Import

```ts
import { useScrollLock } from '@m3ui-vue/m3ui-vue/kit'

export const fn = useScrollLock
```
