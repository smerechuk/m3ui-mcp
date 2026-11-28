# Licencje stron trzecich

Ten katalog (`tools/m3ui-mcp/`) zawiera w `data/` i `content/` fragmenty opisów API, sygnatury, typy i nazwy tokenów
z poniższych pakietów oraz nazwy ikon z metadanych Google Fonts. Wersje i sumy kontrolne: `SOURCES.lock.json`.

## @m3ui-vue/m3ui-vue i @m3ui-vue/nuxt

- Pakiety: `@m3ui-vue/m3ui-vue` (https://github.com/SrWither/m3ui-vue), `@m3ui-vue/nuxt`
  (https://github.com/SrWither/m3ui-vue-nuxt). Licencja obu: MIT, właściciel praw według plików `LICENSE`: Fadel
  (repozytoria na koncie GitHub SrWither).
- Użyte: opisy i sygnatury z `dist/api.json`, `dist/API.md`, plików `.d.ts`, nazwy tokenów i klas z `src/styles/`,
  klucze lokalizacji z `src/locales/`, opcje modułu z `dist/module.d.mts`; krótkie fragmenty kodu źródłowego w cytatach.
- Pakiet `@m3ui-vue/m3ui-vue` sam zawiera kod stron trzecich opisany w jego `dist/THIRD_PARTY_LICENSES.md`;
  ten katalog go nie kopiuje.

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

## Material Symbols (nazwy ikon)

- Źródło: metadane Google Fonts, `https://fonts.google.com/metadata/icons?key=material_symbols`
  (kopia w `.cache/downloads/material-symbols-metadata.json`, sha256 w `SOURCES.lock.json`).
- Licencja: Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0), Google LLC.
- Użyte w `data/icons.json`: nazwy ikon, kategorie i tagi wyszukiwania (bez plików fontów i grafik). Polskie synonimy
  są własne.

## Treści bez licencji (tylko odnośniki i własne streszczenia)

- `SrWither/m3ui-vue-docs` (strony dem, aplikacje przykładowe, `llms.txt`, `llms-full.txt` z https://m3ui.dev):
  repozytorium nie ma licencji. Nic z niego nie jest kopiowane do `data/` ani `content/`: zapisujemy ścieżkę, SHA,
  adres URL, własne streszczenie i listę użytych komponentów. Kopia robocza leży w `.cache/` (poza gitem) i czyta ją
  tylko narzędzie `get_demo_source` na komputerze użytkownika.
- m3.material.io i design.google (Google): wyłącznie własne streszczenia, najwyżej krótkie frazy w cudzysłowie,
  z odnośnikiem do konkretnej strony przy każdej zasadzie.

## Zależności narzędzia (nie są dystrybuowane w repozytorium)

Instalowane przez `npm install` do `tools/m3ui-mcp/node_modules/` (poza gitem): `@modelcontextprotocol/sdk` (MIT),
`zod` (MIT), `yaml` (ISC), `minisearch` (MIT), `@vue/compiler-sfc` (MIT), deweloperskie `vitest` (MIT),
`typescript` (Apache-2.0), `vue-tsc` (MIT), `@types/node` (MIT).
