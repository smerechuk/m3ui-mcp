---
name: parseCron
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: null }
ssr: ok
since: "1.6.1"
covers: [isValidCron, describeCron, nextCronRuns]
related: [MCronField]
keywords: [cron, parseCron, isValidCron, describeCron, nextCronRuns, cron expression, schedule, harmonogram, wyrażenie cron, następne uruchomienia]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "api.json"
---

## Summary

Cron expression utilities exported from `MCronField`.

- `parseCron(expression)` — parses a cron string into `{ minute, hour, dayOfMonth, month, dayOfWeek }` with expanded values; throws on invalid input.
- `isValidCron(expression)` — returns `true` when the expression is valid (ranges, steps, lists, macros supported).
- `describeCron(expression, locale?)` — human-readable description of the schedule in the given locale: `'At 9:00 AM, Monday to Friday'`. Understands macros (`@daily`, `@weekly`).
- `nextCronRuns(expression, count?, from?)` — array of the next `count` `Date` objects when the expression would fire, starting from `from` (defaults to now).

## Examples

```ts
import { parseCron, isValidCron, describeCron, nextCronRuns } from '@m3ui-vue/m3ui-vue'

isValidCron('0 9 * * 1-5')  // true
describeCron('0 9 * * 1-5') // 'At 9:00 AM, Monday to Friday'

const next = nextCronRuns('0 9 * * 1-5', 3)
// [Date(Mon 9:00), Date(Tue 9:00), Date(Wed 9:00)]
```
