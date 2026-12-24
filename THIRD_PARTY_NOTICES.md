# Third-party notices

This directory (`tools/m3ui-mcp/`) includes in `data/` and `content/` excerpts of API descriptions,
signatures, types and token names from the packages below, as well as icon names from Google Fonts
metadata. Versions and checksums: `SOURCES.lock.json`.

## @m3ui-vue/m3ui-vue and @m3ui-vue/nuxt

- Packages: `@m3ui-vue/m3ui-vue` (https://github.com/m3ui-vue/m3ui-vue), `@m3ui-vue/nuxt`
  (https://github.com/m3ui-vue/m3ui-vue-nuxt). Both licensed MIT; copyright holder per `LICENSE` files: Fadel
  (GitHub account SrWither).
- Used: descriptions and signatures from `dist/api.json`, `dist/API.md`, `.d.ts` files, token and class names
  from `src/styles/`, locale keys from `src/locales/`, module options from `dist/module.d.mts`; short source-code
  excerpts in inline citations.
- `@m3ui-vue/m3ui-vue` itself bundles third-party code described in its `dist/THIRD_PARTY_LICENSES.md`;
  this directory does not copy that code.

```
MIT License

Copyright (c) 2026 Fadel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Material Symbols (icon names)

- Source: Google Fonts metadata, `https://fonts.google.com/metadata/icons?key=material_symbols`
  (cached at `.cache/downloads/material-symbols-metadata.json`, sha256 in `SOURCES.lock.json`).
- License: Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0), Google LLC.
- Used in `data/icons.json`: icon names, categories and search tags (font files and graphics are not included); synonyms are original.

## Unlicensed content (links and original summaries only)

- `m3ui-vue/m3ui-vue-docs` (demo pages, example apps, `llms.txt`, `llms-full.txt` from https://m3ui.dev):
  the repository carries no license. Except for the demos named below, nothing from it is copied into `data/` or
  `content/`: we store the path, SHA, URL, an original summary, and the list of components used. A working copy lives in `.cache/` (outside
  git) and is read only by the `get_demo_source` tool on the user's machine.
  Exception: the cards marked `verified.by: draft-cards` include demo code from its pages, contributed to this
  repository by the author of those docs (GitHub: SrWither).
- m3.material.io and design.google (Google): original summaries only, at most short quoted phrases, each with
  a link to the specific page.

## Tool dependencies (not distributed in the repository)

Installed by `npm install` into `tools/m3ui-mcp/node_modules/` (outside git): `@modelcontextprotocol/sdk` (MIT),
`zod` (MIT), `yaml` (ISC), `minisearch` (MIT), `@vue/compiler-sfc` (MIT), dev dependencies `vitest` (MIT),
`typescript` (Apache-2.0), `vue-tsc` (MIT), `@types/node` (MIT).
