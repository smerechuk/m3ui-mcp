---
name: MTestRunner
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTestRunner }
related: []
keywords: [test, runner, devtools, explorer, editor, testing, panel, files, suites, tests, tree, status]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTestRunner.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MTestRunner.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A test explorer, like an editor's Testing panel: files, suites and tests as a tree with status icons (running tests morph with MLoadingIndicator), durations, a summary bar with counts and a segmented progress bar, filters by status, search, and a details pane for the selected test with its error, an expected / received diff (MDiffViewer) and the stack. It doesn't run anything itself: Run all, Rerun failed and each row's rerun button emit events, and you update `tests` as results come in. A group's status rolls up from its children when it has none. The details sit beside the tree from `breakpoint` (its own width) up, below it otherwise. Arrow keys move in the tree (right / left expand and collapse). Not an M3 component.

## Examples

### A test run

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTestRunner } from '@m3ui-vue/m3ui-vue'
const tests = ref([
  { id: 'cart', name: 'cart.test.ts', kind: 'file', children: [
    { id: 'totals', name: 'totals', children: [
      { id: 't1', name: 'sums line totals', status: 'passed', duration: 4 },
      { id: 't2', name: 'applies a percentage coupon', status: 'failed', duration: 31, error: {
        message: 'AssertionError: expected … to deeply equal …',
        expected: JSON.stringify(expected, null, 2),
        actual: JSON.stringify(actual, null, 2),
        stack: 'at src/cart.test.ts:48:31',
      } },
    ] },
  ] },
])
</script>

<template>
  <MTestRunner
    v-model:selected="selected"
    :tests="tests"
    :running="running"
    max-height="460px"
    @run="run"
    @run-failed="(nodes) => run(nodes)"
    @stop="stop"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MTestRunner.vue and https://m3ui.dev/components/devtools/mtestrunner
