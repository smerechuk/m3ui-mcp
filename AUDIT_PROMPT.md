# m3ui-mcp audit prompt

Use this prompt to audit the m3ui-mcp knowledge base against a new release of `@m3ui-vue/m3ui-vue` or
`@m3ui-vue/nuxt`, or before a significant commit. The mechanical steps (sources, line references, API diff, index,
checks) are one command described in README, "Update procedure"; this prompt covers the judgment that follows.

---

## Prompt

You are auditing **m3ui-mcp**, a stdio MCP server whose knowledge base must accurately reflect `@m3ui-vue/m3ui-vue`
(any Vue 3 project) and the optional `@m3ui-vue/nuxt` module. The working directory is the repository root. Work through
the steps in order, fix every issue you find, and report a summary at the end.

### 1. Versions and the update run

- Compare the versions in `package.json` with the latest releases on npm (`npm view @m3ui-vue/m3ui-vue version`,
  `npm view @m3ui-vue/nuxt version`). If newer ones exist, `npm install -D` them.
- Run `npm run update`. It prints the review list for the next steps; keep its output.

### 2. Behaviour changes (CHANGELOG and changed code)

- Read the CHANGELOG entries since the previous version (`.cache/m3ui-vue/CHANGELOG.md`). For every change api.json
  cannot show (render strategy, SSR/hydration, layout classes, default sizes, removed fallbacks), update the `Behavior`,
  `Styling`, `SSR / Nuxt` or `Pitfalls` section of the card, with a `(source: pkg:...)` line range.
- Go through `.cache/rebase-refs.md`: for each claim whose cited code changed, read the new code and fix the claim.
  Read the diff of each changed file that no card cites.
- When every claim is checked: `npm run check-coverage -- --pin-refs`.

### 3. API changes and coverage

From the `diff-api` output and `check-coverage` errors (target: 100% for components, values and entries):
- New **component**: `content/components/<Name>.md` with `## Summary`, `## Examples` (≥ 3 examples) and `## Demo`.
  Allowed headings: Summary · Usage · Anatomy and variants · Behavior · Styling · Accessibility · SSR / Nuxt · Examples ·
  Pitfalls · Demo.
- New **function or composable**: `content/composables/<name>.md` (`## Summary`, `## Examples`), or a `covers:` entry
  in the card of the composable it belongs to.
- New **entry point**: a composable card with `entry: "@m3ui-vue/m3ui-vue/<entry>"`.
- **Removed or renamed** API: update every card, `covers:`/`related:` list and recipe `components:`/`composables:` that
  names it; delete the card of a removed component.

Allowed `verified.method` values: `source-read | test-read | demo-read | m3-docs | git-history | inferred`.
Use the version an item first appeared in for `since:`.

### 4. gaps.md and recipes

- For each section of `content/gaps.md`, check that the limitation still exists in the installed source. Remove the
  resolved ones (and the item in the list at the top), and update the references to them:
  `grep -rn '<removed-anchor>' content/`.
- In `content/recipes/`, check that no prose claims the library lacks something it now has, and that references to
  `gaps.md` sections use current titles.
- Update the version in the `content/gaps.md` heading and in README (the tests fail until they match `package.json`).

### 5. Template checker

- New `check-demos` findings (printed by `npm run update`) are either a false positive of `check_template` (fix
  `src/tools/check-template.ts`; a runtime slot name goes to `DYNAMIC_SLOTS` with a `// source:` line) or a real change
  in the library. After review: `node scripts/check-demos.ts --target <vue|nuxt> --update-baseline`.

### 6. Final check and report

- `npm run verify` must pass with 0 errors. It runs `build-index --check`, `check-coverage` and both typechecks, then
  the tests: every code block in `content/` is typechecked with `vue-tsc`, and non-English comments or headings in cards are
  errors.
- Report: versions before → after; new component and composable cards; `covers:` entries added; gaps removed; recipes
  updated; claims fixed after `ref-drift`; anything you could not verify.
