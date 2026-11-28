---
id: material-web-source
kind: spec
group: material-web
title: "Material Web: pinned source"
titlePl: "Material Web: przypięte źródło"
summary: "Where the Material Web clone used by content/material-web comes from, at which commit, and under which licence."
keywords: [material web, source, sha, license, apache, źródło, licencja, wersja]
sources:
  - "material-web@875a8b6:package.json"
  - "material-web@875a8b6:LICENSE"
  - "https://github.com/material-components/material-web/tree/875a8b6b8827de2efdd51fc0c387c90b9954404a"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Material Web (`@material/web`) is Google's reference implementation of Material 3 as Lit web components. It is a
**P3 source** for this knowledge base: it documents the M3 specification in code (token names and values, dimensions,
states, keyboard and ARIA behaviour). It says nothing about the M3UI API; every M3UI statement in
`content/material-web/` is checked against `node_modules/@m3ui-vue/m3ui-vue` (P1).

## Pin

| Field | Value |
|---|---|
| Repository | `https://github.com/material-components/material-web.git` |
| Ref | default branch `HEAD` (shallow clone, `--depth 1`) |
| Commit SHA | `875a8b6b8827de2efdd51fc0c387c90b9954404a` (short `875a8b6`) |
| Commit date | 2026-11-25T11:01:00-08:00 |
| Commit subject | `feat(labs): expose part="icon" on md-gb-chip icon wrapper` |
| `package.json` version | `2.5.0` (last release in `CHANGELOG.md`: 2.5.0, 2026-07-14) |
| Licence | Apache-2.0 (`LICENSE`, SPDX headers `Copyright 20xx Google LLC`) |
| Fetched | 2026-11-26 |
| Local path | `tools/m3ui-mcp/.cache/material-web` (outside git, see `tools/m3ui-mcp/.gitignore`) |

The SHA is **not** in `SOURCES.lock.json` (owned by the leader). To pin it there, add an entry
`repositories["material-web"]` with the values above (`license: "Apache-2.0"`, `cachePath: ".cache/material-web"`).

Reference syntax used in this folder: `material-web@875a8b6:<path>[:<line>[-<line>]]`, expanding to
`https://github.com/material-components/material-web/blob/875a8b6b8827de2efdd51fc0c387c90b9954404a/<path>#L<line>`.
M3UI references use `pkg:` (see `tools/m3ui-mcp/PLAN.md`, section 4).

## Licence notice (Apache-2.0)

Files in this folder contain **summaries** of Material Web source files plus token names and values
(design data) extracted from `tokens/`. Short code fragments, where quoted, are marked as coming from Material Web.

> Material Web, Copyright Google LLC. Licensed under the Apache License, Version 2.0
> (http://www.apache.org/licenses/LICENSE-2.0). Unless required by applicable law or agreed to in writing, software
> distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND.
> Changes: content summarised, token values re-tabulated and compared with M3UI.

The Apache-2.0 notice should also be listed in `tools/m3ui-mcp/THIRD_PARTY_NOTICES.md` (owned by the leader).

## Refreshing

```sh
git clone --depth 1 https://github.com/material-components/material-web.git tools/m3ui-mcp/.cache/material-web
git -C tools/m3ui-mcp/.cache/material-web log -1 --format='%H %cI %s'
```

Then regenerate `tokens.json` (see `tokens.md`, section "Regenerating") and re-check every `material-web@<sha7>` reference.
