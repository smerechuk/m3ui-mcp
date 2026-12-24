# m3ui-mcp

[![M8ven Score](https://m8ven.ai/badge/mcp/smerechuk-m3ui-mcp-ua2pzg?v=48b836a0855fe38035965ecdfcea49db)](https://m8ven.ai/mcp/smerechuk-m3ui-mcp-ua2pzg?s=readme)
[![npm](https://img.shields.io/npm/v/m3ui-mcp)](https://www.npmjs.com/package/m3ui-mcp)
[![npm downloads](https://img.shields.io/npm/dm/m3ui-mcp)](https://www.npmjs.com/package/m3ui-mcp)
[![license](https://img.shields.io/npm/l/m3ui-mcp)](LICENSE)
[![node](https://img.shields.io/node/v/m3ui-mcp)](https://nodejs.org)
[![@m3ui-vue/m3ui-vue](https://img.shields.io/badge/%40m3ui--vue%2Fm3ui--vue-2.4.0-6750A4)](https://www.npmjs.com/package/@m3ui-vue/m3ui-vue)
[![@m3ui-vue/nuxt](https://img.shields.io/badge/%40m3ui--vue%2Fnuxt-0.11.0-00DC82)](https://www.npmjs.com/package/@m3ui-vue/nuxt)
[![MCP](https://img.shields.io/badge/MCP-stdio-000000)](https://modelcontextprotocol.io)

> **Review status for 2.4.0**: the API tables come from 2.4.0. The cards written for 1.13.1 were not all read again: the tools mark each line citing code that changed since with `[1.13.1?]` and list what the changelog says of that component. Cards for what is new were drafted from the library's own descriptions and docs demos (`node scripts/draft-cards.ts`, `verified.by: draft-cards`) and have not been reviewed by hand.

A local MCP server (stdio) with a complete, verified knowledge base for **`@m3ui-vue/m3ui-vue` (2.4.0)**, the optional **`@m3ui-vue/nuxt` (0.11.0)** module, and **Material Design 3** / **M3 Expressive** guidelines — designed for any **Vue 3** project (Vite, SPA, SSR, Astro) or **Nuxt 3/4**.

Search works on English names and descriptions, with synonyms, typo tolerance and prefixes.

All API tables (`props`, `events`, `slots`, `exposed`, `types`, `tokens`, `locale`) are generated automatically from the package's `dist/api.json` and `.d.ts` files (P1). Curated descriptions, M3 principles, screen recipes, and verified per-component SFC examples live in `content/`.

## Quick start

Claude Code, for every project on this machine (needs Node.js 24.11+):

```bash
claude mcp add --scope user m3ui -- npx -y m3ui-mcp
```

Other clients: see [Connecting the MCP server](#connecting-the-mcp-server-to-any-project). Then ask the agent for a screen,
for example "a settings page with a dark mode switch, built with M3UI". It searches the components, reads their API and the
M3 guidelines, writes the code and checks it with `check_template`.

## What's inside

| | |
|---|---|
| Components | 363 cards: API from `dist/api.json`, curated usage, pitfalls, SSR and accessibility notes, verified examples |
| Composables, functions, directives | 401 composables and functions, 15 directives |
| Types and tokens | 345 exported types, 187 theme tokens with Tailwind classes, 1581 `M3Locale` keys |
| Guidelines | 18 Material 3 / M3 Expressive cards and 36 Material Web spec cards |
| Recipes | 37 screen patterns with code (phone and wide window), including Electron and Tauri desktop apps |
| Examples | 27 summaries of the library's example apps |
| Icons | 3949 Material Symbols names, searchable |
| Nuxt | `@m3ui-vue/nuxt` options, auto-imports and `useM3*` composables |

### Why an MCP server, when the library has `llms.txt`?

The library publishes its own files for AI agents ([m3ui.dev/getting-started/ai](https://m3ui.dev/getting-started/ai)):
`llms.txt`, `llms-full.txt` (~1 MB) and `dist/API.md`. They describe the API. This server adds what they do not hold and
works without putting a megabyte of text into the agent's context:

- answers sized to the question (one component card, one recipe), not the whole documentation;
- curated pitfalls, SSR and accessibility notes, each with a `(source: …)` reference to the library code, checked again on
  every library release;
- `check_template`, which validates the agent's code (components, props, events, slots, union values, imports);
- screen recipes, M3 guidelines, token suggestions by purpose, and Material Symbols search;
- works offline: everything comes from the package's `data/`.

## Connecting the MCP server to any project

The package ships the compiled server and its data (`data/*.json`), so it works offline with no clone and no build
(Node 24.11+). Only the `demo-source` section of `get_api` needs a local copy of the docs (`.cache/m3ui-vue-docs`,
see [Development](#development)); without it, it returns the online links.

- **Claude Code** (`--scope user`: every project on this machine; without it only the folder you run it in):
  ```bash
  claude mcp add --scope user m3ui -- npx -y m3ui-mcp
  ```
- **`.mcp.json` in your project, Cursor, Kiro and other clients with an `mcp.json`:**
  ```json
  {
    "mcpServers": {
      "m3ui": {
        "command": "npx",
        "args": ["-y", "m3ui-mcp"]
      }
    }
  }
  ```
  On Windows, a client that does not start commands through a shell needs `"command": "cmd"` and
  `"args": ["/c", "npx", "-y", "m3ui-mcp"]`.
- **Claude Desktop:** the same `mcpServers` entry in `claude_desktop_config.json` (Settings → Developer → Edit Config),
  then restart the app.
- **VS Code (GitHub Copilot agent mode):** `.vscode/mcp.json` uses the key `servers`:
  ```json
  {
    "servers": {
      "m3ui": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "m3ui-mcp"]
      }
    }
  }
  ```
- **From a clone** (development, or the `demo-source` section with `npm run fetch-sources`): run
  `npm ci --ignore-scripts` in the clone, then point the client at `node /absolute/path/to/m3ui-mcp/src/server.ts`
  (Node runs the TypeScript sources directly; no build step). A client that starts it from a checkout without
  `node_modules` fails with a missing-module error.

Check the setup in the client's tool list (8 tools), or by hand: `npx -y m3ui-mcp` waits on stdin (stop it with Ctrl+C).

## MCP tools

Stdio server (`npx -y m3ui-mcp`, or `node src/server.ts` in a clone; Node 24.11+). Works offline on `data/*.json` (generated by
`npm run build-index`); the `demo-source` section of `get_api` additionally reads `.cache/m3ui-vue-docs`. Both directories can be
overridden with `M3UI_MCP_DATA` and `M3UI_MCP_CACHE` env vars. Cold start is ~0.4 s: data files and the search
index are loaded on first use, the `@vue/compiler-sfc` parser on first `check_template` call.

Every tool answers in Markdown and accepts `page`. An answer longer than 8000 characters is split into pages (before a
heading where possible, code blocks closed and reopened) and ends with `Page n of m. Next: …`, the same call with the
next page. Answers are text only, with no `structuredContent` or `outputSchema`: a client that receives structured
data shows the model that instead of the text (Claude Code does), and the data held only the API, not the card's
usage, pitfalls and examples. Errors
return `isError` with a "Did you mean" suggestion and the code (`not_found`, `invalid_input`, `cache_missing`,
`internal_error`) in `_meta.errorCode`.

| Tool | Input | Returns |
|---|---|---|
| `search` | `query?`, `kind?` (component, composable, directive, type, token, guideline, recipe, example, icon, nuxt, spec), `category?`, `entry?`, `m3Only?`, `ssr?`, `limit?`, `page?` | With `query`: ranked results with a one-sentence description and the next call (exact name first; synonyms, typos, prefixes; kind `icon` ranks Material Symbols names). Without `query`: lists components by category, or composables, directives, guidelines, recipes, examples, tokens for that `kind` |
| `get_api` | `name`, `sections?`, `page?` | The card of a component, composable, function, directive or exported type (kind detected from the name): API from `api.json` + curated description; section `demo-source` returns the upstream demo page from `.cache` (read-only, no license) |
| `get_guideline` | `topic?`, `group?`, `sections?`, `page?` | M3 and Expressive guidelines plus Material Web cards (kind `spec`, group `material-web`: M3 facts, not M3UI API); without `topic` the list |
| `get_recipe` | `id?`, `device?`, `sections?`, `page?` | Screen patterns with code; without `id` the list |
| `get_example` | `id?`, `relevance?`, `sections?`, `page?` | Summaries of the upstream example apps; without `id` the list |
| `tokens` | `intent?`, `group?`, `limit?`, `page?` | Token suggestions for a purpose ("card background on surface"), a whole group with Tailwind classes, or an overview |
| `get_setup` | `target?` (vue, nuxt), `topic?`, `prefix?`, `component?`, `query?`, `page?` | Vue 3 setup (Vite/SPA/SSR: `css`, `plugin`, `fonts`, `ssr`) and Nuxt setup (docs, `m3ui.*` options), locale presets and entry points; topic `locale-keys` lists `M3Locale` keys with English text and usage |
| `check_template` | `code`, `target?` (auto, vue, nuxt), `page?` | Unknown components, props, events, slots, out-of-union values, missing required prop, wrong `v-model`, missing/wrong import (`@m3ui-vue/m3ui-vue/chart`, …), `use*` vs `useM3*` names; line numbers |

Resources: `m3ui://component/{name}` (full card) and `m3ui://guideline/{topic}` (guideline or `spec` card), with
listing and auto-complete. Prompt `m3ui_build_screen` (arguments `description`, `device?`, `framework?`) guides the
agent: guidelines → components → recipe → code → `check_template`.

### Manual invocation via stdio

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"cli","version":"0"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search","arguments":{"query":"dialog"}}}' \
  | npx -y m3ui-mcp
```

## Related projects

- [m3ui.dev](https://m3ui.dev): documentation of the library, and its [page for AI agents](https://m3ui.dev/getting-started/ai)
- [`@m3ui-vue/m3ui-vue`](https://www.npmjs.com/package/@m3ui-vue/m3ui-vue) ([m3ui-vue/m3ui-vue](https://github.com/m3ui-vue/m3ui-vue)): the Vue 3 component library
- [`@m3ui-vue/nuxt`](https://www.npmjs.com/package/@m3ui-vue/nuxt) ([m3ui-vue/m3ui-vue-nuxt](https://github.com/m3ui-vue/m3ui-vue-nuxt)): the Nuxt module
- [`@m3ui-vue/electron`](https://www.npmjs.com/package/@m3ui-vue/electron) ([m3ui-vue/m3ui-vue-electron](https://github.com/m3ui-vue/m3ui-vue-electron)) and [`@m3ui-vue/tauri`](https://www.npmjs.com/package/@m3ui-vue/tauri) ([m3ui-vue/m3ui-vue-tauri](https://github.com/m3ui-vue/m3ui-vue-tauri)): desktop title bars and menus; see the `electron-desktop-app` and `tauri-desktop-app` recipes
- [m3ui-vue/m3ui-vue-docs](https://github.com/m3ui-vue/m3ui-vue-docs): source of the documentation site and the example apps
- [m3.material.io](https://m3.material.io): Material Design 3 guidelines


## Development

For working on this repository; using the server needs none of it.

### Requirements & installation

- **Node.js >= 24.11** (runs TypeScript without a build step via type stripping — server start ~0.4–0.8 s).
- Install in the repository directory (no dependency needs an install script, so they can stay off):

```bash
npm ci --ignore-scripts
```

Optionally, to populate `.cache/` for the `demo-source` section of `get_api` and `check-coverage.ts` (`.cache/` is not tracked in git):

```bash
node scripts/fetch-sources.ts --skip-issues
```

#### Working on the project on a new computer

```bash
git clone https://github.com/smerechuk/m3ui-mcp.git
cd m3ui-mcp
npm ci --ignore-scripts
npm run setup
```

`npm run setup` restores `.cache/` exactly as `SOURCES.lock.json` describes it and runs `npm run verify`; when it passes,
the clone is ready for work. It never changes the lock. The libraries' repositories come at the locked commits; the
three downloaded files (`llms.txt`, `llms-full.txt`, the Material Symbols metadata) come from the web, and when the web
version has moved on since the lock, from the copy attached to a GitHub release of this repository (`npm run
release-assets`). Issues need a logged-in `gh`; without it they are skipped.

If `data/` is empty or stale:

```bash
npm run build-index
```

### Update procedure after a new M3UI release

The mechanical part is one command; what is left is reading the short lists it prints.

1. Install the new versions and run the update:
   ```bash
   npm install -D @m3ui-vue/m3ui-vue@<new> @m3ui-vue/nuxt@<new>
   npm run update
   ```
   `scripts/update.ts` runs, in order:
   - `fetch-sources --update`: new tags, the docs of the installed release (see below) and new downloads in `.cache/`, new `SOURCES.lock.json`;
   - `rebase-refs`: every line reference (`pkg:src/x.vue:74-82`, `lib@<sha>:CHANGELOG.md:1198`, …) in `content/` and `src/` is moved to the same code in the new version, with the new commit hash. The old version comes from `npm pack` and `git fetch` of the old commit;
   - `diff-api`: API changes against `data/`;
   - `build-index`, `check-coverage` and `check-demos` for both targets.
2. Read what it lists:
   - the CHANGELOG entries since the last release: behaviour api.json cannot show (render strategy, SSR, layout classes, defaults). A change in `theme.css` changes components whose own code did not change.
   - `.cache/rebase-refs.md`: claims whose cited lines changed, and changed library files that no card cites;
   - `diff-api`: new, removed and renamed API (new cards, `covers:` entries, references to update);
   - `check-coverage` errors. `ref-drift` means the code under a claim changed. Fix the claim if needed, then accept the current code with `npm run check-coverage -- --pin-refs` (rewrites `refs.lock.json`);
   - new `check-demos` findings. Each is either a false positive of `check_template` (fix `src/tools/check-template.ts`; runtime slot names go to `DYNAMIC_SLOTS` with a `source:` line) or a real library change. Accept them with `node scripts/check-demos.ts --target <vue|nuxt> --update-baseline`;
   - `content/gaps.md` and the recipes: limitations the new version may have removed.
3. Raise the package version: `npm version minor --no-git-tag-version` (a new library release is a new minor version; content-only fixes between releases take a patch version, `npm version patch --no-git-tag-version`).
4. `npm run verify`. Version numbers in this README (intro and badges), the counts in "What's inside" and the `content/gaps.md` heading are checked by the tests, and `scripts/check-version.ts` fails when the library versions changed since the last `v*` tag but the package version did not.
5. Commit, then tag the release: `git tag v<version>` (pushed with `git push origin main v<version>`).
6. Create the GitHub release (`gh release create v<version>`) and attach the locked downloads with `npm run release-assets`, so a clone on another computer can restore them after the live files change.
7. Publish to npm: `npm publish` (needs two-factor authentication on the npm account; the build runs in `prepack`).

`fetch-sources --update` pins the docs (`m3ui-vue-docs`) to the last commit before the next library release after the installed one, or to HEAD when the installed version is the newest, so pages of later releases do not enter the knowledge base early. Override it with `--docs-sha=<sha>`.

Rules written from the library source, in cards or in the server code, carry a `(source: …)` reference. That keeps them inside steps 1–2: they are moved, fingerprinted and flagged like every other claim.

### Tests & verification

- Full verification (`build-index --check`, `check-coverage --quiet`, `typecheck`, `npm test`): `npm run verify`
- All tests (`generator`, `server`, `examples`, `eval`): `npm test`
- TypeScript type check (Node 24 type stripping): `npm run typecheck`
- Content coverage check: `npm run check-coverage`

## License & credits

MIT, see [LICENSE](LICENSE). Third-party data shipped in the package is listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Release notes: [GitHub Releases](https://github.com/smerechuk/m3ui-mcp/releases).

m3ui-mcp is an independent project, not part of `@m3ui-vue/m3ui-vue`. The library and its documentation are the work of
their authors in the [m3ui-vue](https://github.com/m3ui-vue) organization; this server only describes them.
