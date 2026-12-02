# m3ui-mcp audit prompt

Use this prompt to fully audit the m3ui-mcp knowledge base against the current state
of `@m3ui-vue/m3ui-vue` and `@m3ui-vue/nuxt`. Run it whenever a new library version is
released or before a significant commit.

---

## Prompt

You are auditing the **m3ui-mcp** project — a stdio MCP server whose knowledge base must
accurately reflect `@m3ui-vue/m3ui-vue` and `@m3ui-vue/nuxt` (Nuxt-only project).
The working directory is the root of `m3ui-mcp`. Work through every check below in order,
fix every issue you find, rebuild data after all fixes, and report a summary at the end.

---

### 1. Library version check

- Read `package.json` and note the pinned versions of `@m3ui-vue/m3ui-vue` and `@m3ui-vue/nuxt`.
- Read the installed package's `node_modules/@m3ui-vue/m3ui-vue/package.json` to confirm the
  actual installed version matches.
- Fetch the latest release from https://github.com/SrWither/m3ui-vue-nuxt/releases and
  https://www.npmjs.com/package/@m3ui-vue/m3ui-vue to check whether a newer version exists.
- If a newer version exists, update `package.json` and run `npm install`, then continue
  the audit with the updated package.

---

### 2. API diff — what changed

Run:
```
node --experimental-strip-types scripts/diff-api.ts
```
Note every added, removed, or changed component/value/entry. These drive the remaining checks.

---

### 3. Coverage check

Run:
```
node --experimental-strip-types scripts/check-coverage.ts
```
Target: **100 %** for components, values, and entries. For every missing item:
- New **component** → create `content/components/<Name>.md` with sections:
  `## Summary`, `## Examples` (≥ 3 code examples), `## Demo`.
  Valid section headings: Summary · Usage · Anatomy and variants · Behavior · Styling ·
  Accessibility · SSR / Nuxt · Examples · Pitfalls · Demo.
- New **standalone function / composable** → create `content/composables/<name>.md` with
  `## Summary` and `## Examples`.
  If the function is a satellite of an existing composable, add it to that card's `covers:`
  frontmatter field instead (the `covers` field only works in composable cards, not component cards).
- New **entry point** → ensure at least one composable card has `entry: "@m3ui-vue/m3ui-vue/<entry>"`.

Allowed `verified.method` values: `source-read | test-read | demo-read | m3-docs | git-history | inferred`.

---

### 4. Removed or renamed API

For every item the diff reports as removed or renamed:
- Find all content cards that reference it (component cards, composable cards, `covers:` lists,
  `related:` lists, recipe `components:` / `composables:` frontmatter).
- Update or remove the references.
- If a component was removed, delete or archive its card.

---

### 5. gaps.md accuracy

Read `content/gaps.md`. For each gap section, verify that the limitation it describes still
exists in the installed package source. If a gap has been resolved (e.g. a new component or
prop was added that covers it):
- Remove the gap section from `gaps.md`.
- Update the "Most important practical limitations" numbered list at the top.
- Search all content files for references to the removed section anchor and update them.

Command to find references:
```
grep -rn '<removed-anchor>\|"<Section title>"' content/
```

---

### 6. Recipe accuracy

For each file in `content/recipes/`:
- Check that every component and composable listed in the frontmatter `components:` /
  `composables:` fields still exists in the installed package.
- Check that no prose makes false claims about what the library can or cannot do
  (e.g. "M3UI has no X" when X was added in a later version).
- Check that all `gaps.md` section references use the current English section title
  (not an old Polish name or a removed section).

Command to find all gaps.md references in recipes:
```
grep -rn 'gaps\.md' content/recipes/
```

---

### 7. Language consistency — no Polish in documentation

Code examples may contain Polish UI strings (labels, placeholders, toast messages) — these
are intentional for the Polish-speaking target audience.

The following must be in English:
- All `//` code comments inside fenced code blocks.
- All markdown section headings (`##`, `###`).
- All prose paragraphs outside of frontmatter.
- `gaps.md` section titles referenced from other files.

Commands:
```
grep -rn '^\s*//.*[ąęóśźżćńłĄĘÓŚŹŻĆŃŁ]' content/ --include='*.md'
grep -rn '^##\+.*[ąęóśźżćńłĄĘÓŚŹŻĆŃŁ]' content/ --include='*.md'
```

Exception: `content/recipes/polish-locale.md` — section-label comments inside the locale
object (`// Common`, `// Table`, etc.) are documentation for Polish translators and must be
in English; the Polish string *values* in that file are intentional.

---

### 8. Version references

Update all hardcoded version strings in:
- `content/gaps.md` heading (`@m3ui-vue/m3ui-vue X.Y.Z`)
- `README.md` (version badge / mention)
- Any `since:` frontmatter field in new cards (use the version the item first appeared in,
  from the package changelog or `diff-api.ts` output).

---

### 9. Rebuild and final check

```
node --experimental-strip-types scripts/build-index.ts
node --experimental-strip-types scripts/check-coverage.ts
npm run verify
```

The build must complete with 0 errors (warnings about `demo path "undocumented"` are acceptable).
Coverage must be 100 % for components, values, and entries.
`npm run verify` must pass with 0 errors — it runs `build-index --check`, `check-coverage`,
TypeScript compilation of the project, TypeScript compilation of scripts, and the full test
suite (including `examples.test.ts` which typechecks every code block in content files via
`vue-tsc`). Fix any TypeScript errors in examples before closing the audit.

---

### 9b. Tool sweeps (does the MCP still agree with the real library?)

```
node --experimental-strip-types scripts/check-demos.ts
node --experimental-strip-types scripts/check-demos.ts --target nuxt
```

This runs `check_template` over all 500+ upstream demo pages and example apps. Compare the findings with the previous run:
- A new finding on a valid construct (a slot, prop or event that exists) is a **false positive of the tool**: fix `src/tools/check-template.ts`
  (for runtime slot names such as `cell-<key>` or `item-<n>` add the component to `DYNAMIC_SLOTS`; `tests/server/dynamic-slots.test.ts` fails
  when the new library version adds such a component).
- A finding on code that the docs print as text (inside a string or `<pre>`), or on a typo in the upstream demo, is noise.
- A new finding on something the library really changed means `data/` is stale: run `npm run build-index`.

Then read the library `CHANGELOG.md` entries since the last audit and look for **behaviour changes that api.json cannot show** (render
strategy, SSR/hydration, layout classes, default sizes, `shrink-0`/`w-max`-style CSS, removed fallbacks). Every such change belongs in
the `SSR / Nuxt`, `Styling`, `Behavior` or `Pitfalls` section of the card, with a `(source: pkg:...)` line range.

### 10. Report

After all fixes, produce a concise summary:
- Library versions before → after.
- Number of new component cards created.
- Number of new composable cards created / `covers:` entries added.
- Gaps removed from `gaps.md`.
- Recipes updated.
- Code comments translated.
- Any remaining warnings or known issues that could not be automated.
