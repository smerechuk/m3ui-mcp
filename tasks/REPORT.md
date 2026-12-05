# Stage 6: measurement on 30 tasks (run1, 2026-12-04)

**Result: 27/30, threshold 27: passed.**

Each task was done by a separate agent that knew M3UI only from this server (`scripts/mcp-call.ts`, template
`tasks/AGENT_PROMPT.md`). Automatic grading: `node scripts/grade-tasks.ts .cache/tasks/run1`. It checks SFC parsing,
`check_template` without errors, `vue-tsc` with the real library types and the expected components (`expect` in `tasks.json`).

Call statistics:
- 410 MCP calls, 14 per task on average;
- 223 `get_api`, 70 `search`, 41 `get_recipe`, 36 `tokens`, 33 `check_template`, 5 `get_setup`;
- tool errors: 4 (3× missing recipe, 1× unknown symbol `M3_LOCALE_KEY`).

## Failures and their causes

| Task | What failed | Cause |
|---|---|---|
| map-stores | vue-tsc: `Property 'value' does not exist on type 'Store[]'` in a `v-for` inside an `MMap` slot | **Library types / vue-tsc.** The error appears only with `v-model:center` / `v-model:zoom` on `MMap`; the same file without v-model passes. The agent's code is correct. Not the MCP's fault. |
| chat-screen | no `MTextField` / `MMentionField` (a plain `<textarea>` + `useAutoGrow`) | **Agent's choice, reinforced by the card.** `search "message composer text field"` returns `MTextField` first, but the `useAutoGrow` card says "any `<textarea>`", which encourages a plain field. Not a search problem. |
| pin-verify | no `MCountdown` (countdown via `setInterval`) | **Missing knowledge in the answer.** The agent did not look for a timer. There is no OTP recipe, and `MPinInput` does not list `MCountdown` under "Related". `search "countdown timer resend code"` finds `MCountdown` first, so search works. |

Per the plan, search changes only when it is the cause. There was no such case in this run, so search was not
changed.

## Passed but incomplete

- **nuxt-i18n-locale:** the language switch changes `MDatePicker`, but not `MPagination`.
  - The MCP does not show how to change the M3UI language at runtime in Nuxt. The `m3ui.locale` module option is static, and `createM3UI({ locale: ref })` is for plain Vue only.
  - `M3_LOCALE_KEY` is mentioned in the `useLocale` description, but `get_api` does not know it.
  - Automatic grading does not catch this.

## Expectation fixes during the run (measurement errors, not agent errors)

- **file-upload:** `MFileUpload` has built-in per-file progress bars (`status` / `progress`), so it counts as a
  progress bar.
- **nuxt-signup-validation, tasks-swipe-list:** the snackbar may be shown via `useToast` / `useM3Toast`.
- **orders-table:** `MTable` and `MVirtualTable` are allowed alongside `MDataTable`.
- **settings-page:** `MSwitch` and `MListItem` are required (no hard `MList` requirement).

## Bug in the measurement tool (fixed)

`scripts/check-examples.ts` split `vue-tsc` output on `\n`. On Windows lines end with CRLF, so all diagnostics
merged into a single "TSC". It now splits on `\r?\n`. This also affects `npm run check:examples`.

## Recurring MCP gaps (from the agents' notes, `*.notes.md`)

1. **`click` on `MButton` / `MIconButton`** (22/30 notes). `get_api` does not show a `click` event. Only the
   INFO note from `check_template` explains that it works as a native listener. The most common noise in the whole run.
2. **Recipes** (29/30 notes mention recipes). Many screens have no matching recipe, and `get_recipe` returns an
   unrelated one (e.g. FAB for an editor toolbar, scanner for OTP, wizard for onboarding). Missing among others: chat, kanban,
   OTP, onboarding, details with tabs, chart report, editor toolbar. Some recipes are Nuxt-only.
3. **Tokens:** `tokens` answers for intents are sometimes thin or empty. Agents guess `text-title-large`,
   `bg-surface-container`, `text-on-surface-variant` from naming conventions, without confirmation.
4. **Slots and types:**
   - the `#cell-<key>` slots of `MTable` / `MDataTable` are missing from the slots table;
   - unclear whether types (`TableColumn`, `UploadFile`, `StepItem` …) are exported;
   - `MChip.tone` typed as `string` without a list of values.
5. **Language:** no preset for the app language and no runtime switching in Nuxt. Component texts (`MReceipt`,
   `MPagination`, the `MDataTable` counter) stay in English without app-level configuration.
6. **Minor card inconsistencies:**
   - duplicate entries in the `MChart` pitfalls;
   - `MNotificationCenter`: `createdAt` versus `time`;
   - scanner recipe: contradiction "no reader" versus `MQRScanner`, and a reference to a non-existent `camera-scan`;
   - `MTabs` does not say that you switch the panels yourself (`v-if` on v-model).

## Second measurement (run2, after fixes decd89e and new recipes ef6180d)

Result **30/30** (first measurement: 27/30). 13.5 MCP calls per task on average (first: 14). 0 warnings.

- **chat-screen:** now passes in 7 calls. The `chat-conversation` recipe was found at once, the composer is
  `MTextField multiline auto-grow`.
- **pin-verify:** passes in 8 calls, with `MCountdown` (the `otp-verification` recipe and the `related` list).
- **map-stores:** passes. The agent typed the map center as `ref<[number, number]>`, so `v-model:center`
  passed `vue-tsc`.
- **New recipes:** the kanban, onboarding, editor toolbar, details-with-tabs and report agents hit them
  at once (7–11 calls instead of 12–20).
- **`click` on `MButton`:** only 3 notes mention it instead of 22/30. Describing native events on the card
  solved the most common noise.

### Still incomplete

- **nuxt-i18n-locale:** as in the first measurement, automatic grading lets it through. There is still no documented way to
  switch the M3UI language at runtime in Nuxt, and `get_api` does not know `M3_LOCALE_KEY`.

### Gaps from the run2 notes

1. **Tokens** (13/30 notes): agents still guess typography and color classes, because `tokens` gives few
   answers for intents.
2. **Type exports** (7/30): type cards do not say where to import from (`import type { X } from '@m3ui-vue/m3ui-vue'`).
   This affects `UploadFile`, `KanbanColumn`, `SegmentedOption`, `HotkeyBinding` and others.
3. **`get_recipe` with a description** (4/30): returns candidates instead of opening a clearly matching recipe, so a second
   call is needed.
4. **Locale recipe:** no keys for the POS keypad and receipt (`MPosKeypad`, `MReceipt`), `MPagination` and
   `MNotificationCenter` in the locale recipe.
5. **Missing recipes:**
   - a combined loading, error and empty state screen;
   - a swipe-to-delete list (`MSwipeToDismiss` in `MList` produces a `<div>` inside a `<ul>`);
   - POS;
   - search with suggestions;
   - dynamic invoice rows.
6. **Minor:**
   - `useToast` does not show the shape of `ToastOptions`;
   - `MStepper` `step-<index>` works only vertically;
   - the `MPinInput` pitfall contradicts its props;
   - `error` in `MNumberField` contradicts its pitfall;
   - `MLoadingIndicator` mentions centering only in the styling section.

### Agent deviations from the rules

`settings-page`, `profile-edit` and `empty-error-states` fixed their file with `sed` instead of the edit tool.
No agent read repository files.

## Third measurement (run3, after fixes 35e33eb)

Result **29/30**. **12.2** MCP calls per task on average, versus 14 in run1 and 13.5 in run2. 0 warnings.

| Run | Result | MCP calls (average) |
|---|---|---|
| run1 | 27/30 | 14 |
| run2 | 30/30 | 13.5 |
| run3 | 29/30 | 12.2 |

### What the 35e33eb fixes achieved

- **`get_recipe` with a description** now opens the matching recipe at once instead of showing candidates (`detail-tabs`,
  `loading-error-empty`).
- **New recipes** were found at once: `loading-error-empty`, `swipe-to-delete-list`, `pos-checkout`. Number of
  calls:
  - pin-verify and onboarding-carousel: 6;
  - tabs-detail: 7;
  - kanban-board: 8;
  - tasks-swipe-list: 9;
  - pos-keypad: 10;
  - empty-error-states: 12.
- **Type import lines and the class name list in `tokens`:** only a few notes still asked about type exports.
- **nuxt-i18n-locale:** the agent found the limitation (no runtime M3UI language switching in Nuxt) quickly and
  unambiguously. The task can still only be done partly: texts passed in props switch, while
  `MPagination` stays in the build-time language. This is a library limit, not an MCP one.

### Failure

- **map-stores:** `vue-tsc` L68 reports "TS2551: Property 'value' does not exist on type 'Store[]'" on
  `v-for="store in stores"` inside `MMap` / `MMapMarker`, where `stores` is a plain constant array.
  - The same loop inside `MList` passes.
  - With `stores` as `ref<Store[]>` the error disappears; renaming variables does not help.
  - `check_template` did not catch it.

  **Cause (investigated after the run):** a bug in `vue-tsc` 3.3.14, namely the "dotValue" heuristic in `@vue/language-core`. A plain
  constant with a type annotation (`const stores: Store[] = […]`) gets a false `.value` in the template when the same template
  has `{{ stores.length }}` and an attribute with an `https://…` URL on a component.
  - It reproduces without M3UI, e.g. on `MCard` with such an attribute.
  - It disappears without either of those two elements, or with `ref`.

  The agent's code, the library and the MCP are correct. Functionally the result is 30/30.

### Gaps from the run3 notes

1. **Unexported types:**
   - `TableColumn` and `DataTableColumn`; `get_api` does not know `DataTableColumn`;
   - `MChip` `tone` has no list of values.
2. **Toast:**
   - unclear whether the `useToast`/`useM3Toast` host mounts itself (Vue and Nuxt);
   - the `api` section of `get_api useToast` shows only the signature, and `ToastOptions` appears only in the returns table.
3. **Card and recipe inconsistencies:**
   - `mobile-scan-screen`: a dead reference to `camera-scan` and the contradiction "reader not in M3UI"; `MQRScanner` has no
     torch API;
   - `MNotificationCenter`: `createdAt` versus `time`, and the "mark all as read" text exists only in the locale;
   - `MPagination` refers to examples "above/below" that are missing when specific sections are selected;
   - `MCalendarHeatmap`: the hydration note appears only on page 2;
   - `MPinInput`: `"\0"` for skipped fields and the missing `focus()` are described only in the recipe.
4. **Recipes to extend:**
   - `loading-error-empty`: no Nuxt example with `useFetch`;
   - `settings-page`: does not use `MListGroup`, and the trailing switch in a row has no accessible name;
   - no brand color example outside Nuxt;
   - `MColorPicker` has no starting value when the base color is empty.
5. **Missing recipes:**
   - product grid;
   - login with a password visibility toggle;
   - booking with a field that opens a date picker;
   - profile edit;
   - search with URL sync;
   - invoice with dynamic rows;
   - map with a store list (including opening a marker popup from the list, a production map style, `setMapWorker`).
6. **Nuxt:** validation rules (`required`, `email`) are not auto-imported; the function card should say so.
7. **Library gaps:**
   - `MTextField` without a counter and `maxlength`;
   - `MAvatar` without an image prop;
   - `MFileUpload` silently rejects files;
   - `MReceipt` without a locale prop or slot;
   - `MMap` has no animated transition when `center` changes.
8. **Tokens:** answers to the intents "inline link color" and "price emphasis" are weak.
9. **Minor:**
   - the "Next:" pagination line repeats the description instead of the recipe id;
   - the `useLocale` card has no plain Vue example;
   - `MHotkeys` does not show the syntax for combinations with several modifiers (`mod+shift+l`).

### Agent deviations from the rules

- `nuxt-signup-validation` added an import line against the task text (validation functions are not
  auto-imported in Nuxt, so this was justified).
- The `invoice-form-dynamic` agent repeated some calls.
- No agent read repository files.

### Fixes after run3

- **Index:** a `string` prop compared in the source against a constant list (`NAMED_TONES.includes(props.tone)`) now shows
  named values. This applies to `MChip.tone` and `MButton.color`, and the rule will keep working in later library versions.
- **Composables:**
  - the signature has a "Types" section with library type shapes and import lines (`useToast` → `ToastOptions`, `Toast`,
    `ToastAction`, `ToastPosition`);
  - functions without auto-import say "Nuxt too: not auto-imported" in the heading (validation rules).
- **`tokens`:** "inline link" leads to `primary`, and "price" to `title-large`.
- **`get_recipe`:** a recipe opened from a description has its own id in the "Next:" line.
- **Cards:**
  - `useToast`: the host mounts itself, in Vue and in Nuxt;
  - `MNotificationCenter`: `time` instead of `createdAt`, and the `notif*` keys;
  - `MPagination`: references by example name;
  - `MCalendarHeatmap`: hydration in the pitfalls;
  - `MPinInput`: the missing `focus()` and a workaround;
  - `MHotkeys`: syntax and Shift with digits;
  - `MMap`: `flyTo` via `map`;
  - `MMapMarker`: `togglePopup()`;
  - `useLocale`: a plain Vue example heading.
- **Recipes:**
  - `mobile-scan-screen` uses `MQRScanner` (no more "reader not in M3UI" contradiction, the missing torch is described);
  - `loading-error-empty` has a Nuxt variant with `useFetch`;
  - `settings-page` mentions `MListGroup`;
  - `theme-palette-contrast` has a brand color in plain Vue and a starting value for `MColorPicker`.
- **New recipes (next commit):** `product-grid`, `login-password-toggle`, `booking-date-time`, `profile-edit`,
  `search-url-sync`, `invoice-line-items`, `store-locator-map`. Each opens from the task description used in the measurement.
- **Still open:** gaps in the library itself: the `MTextField` counter, the `MAvatar` image, a message for
  rejected `MFileUpload` files, the `MReceipt` locale.

## Fourth measurement (run4, version 0.2.0)

Result **29/30**, functionally 30/30. **10.8** MCP calls per task on average (324 for 30 tasks), versus 12.2 in run3.
0 warnings.

| Run | Result | MCP calls (average) |
|---|---|---|
| run1 | 27/30 | 14 |
| run2 | 30/30 | 13.5 |
| run3 | 29/30 | 12.2 |
| run4 | 29/30 | 10.8 |

### What the new recipes achieved

The agents opened them at once, from the first search. Number of calls for tasks with new recipes:

| Task | Recipe | run3 | run4 |
|---|---|---|---|
| login-form | `login-password-toggle` | 16 | 6 |
| map-stores | `store-locator-map` | 13 | 6 |
| date-booking | `booking-date-time` | 14 | 7 |
| invoice-form-dynamic | `invoice-line-items` | 16 | 10 |
| profile-edit | `profile-edit` | 19 | 13 |
| product-card-grid | `product-grid` | 11 | 10 |
| nuxt-search-page | `search-url-sync` | 16 | 16 |

105 calls in total in run3 and 68 in run4. `nuxt-search-page` requires suggestions (`MAutocomplete`), while the recipe
shows `MSearchField`, so the agent assembled the rest from the cards.

### Failure

- **map-stores:** the same `vue-tsc` 3.3.14 bug as in run3. The agent used a plain constant `const stores: Store[]`, although
  the recipe keeps the list in a `ref`. The file also has `{{ stores.length }}` and `map-style="https://…"`. The recipe pitfalls
  now explain why the list must be a `ref`.

### Gaps from the run4 notes

1. **Contradiction about `DataTableColumn`:** the `data-table` recipe says the type is not in `api.json`, while `get_api MDataTable`
   shows it as exported (orders-table, nuxt-users-admin).
2. **The `profile-edit` recipe:** `MImageCropper` in a dialog without a height class, while the component card warns that without it
   the area has zero height. Fixed: `class="h-80"` and a pitfall in the recipe.
3. **Missing recipe variants:**
   - `data-table` only in Nuxt, without a version with client-side sorting and pagination;
   - `multi-step-wizard` only in Nuxt (checkout-stepper);
   - no recipe with a bell, a badge and `MNotificationCenter` in `MMenu`;
   - no search with `MAutocomplete` and free text;
   - no list with `useFetch` and server-side pagination (nuxt-blog-list).
4. **Search:** "list with loading skeleton empty state pagination" does not return `MPagination`.
5. **`get_api` with sections:** the `returns` section exists only for composables, and the list of allowed sections appears
   only in the error; there is no "imports" section.
6. **Library gaps (unchanged):**
   - `MDataTable` appends "s" to counters;
   - `MQRScanner` without a torch;
   - `MTextField` without a counter;
   - `MAvatar` without an image;
   - `MFileUpload` silently rejects files;
   - `MRelativeTime` without a short form;
   - `MDatePicker` cannot disable individual days;
   - no runtime language switching in Nuxt;
   - no page indicator for `MCarousel`;
   - no "warning" color.

### Agent deviations from the rules

None. No agent read repository files. The first batch was interrupted by a usage limit and resumed; this did not
change the number of MCP calls.
