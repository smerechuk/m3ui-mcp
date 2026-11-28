# PLAN: serwer MCP i baza wiedzy M3UI (faza 0, lider)

> **Aktualizacja 2026-11-27:** Nuxt UI jest odrzucony, a `app/` zostanie usunięte i zbudowane od nowa na M3UI. Migracja z Nuxt UI nie jest celem: usunięto `content/migration/`, narzędzie `map_from_nuxt_ui`, plik `migration.json` i pole `nuxtUi` z kart (sekcje 6.8, 8.8 poniżej są nieaktualne). `content/gaps.md` opisuje luki M3UI przy przebudowie.


Stan na 2026-11-26. Specyfikacja całości: `docs/prompts/m3ui-mcp-biblioteka.md` (reguły P1–P4, prawa, jakość).
Ten plik **zamraża** schematy. Zmiana schematu tylko przez lidera, z wpisem w sekcji „Dziennik zmian planu” na końcu.

## 1. Inwentaryzacja

| Co | Wartość | Źródło |
|---|---|---|
| `@m3ui-vue/m3ui-vue` | 1.6.0 (MIT) | `node_modules/@m3ui-vue/m3ui-vue/package.json` |
| `@m3ui-vue/nuxt` | 0.5.0 (MIT, peer `@m3ui-vue/m3ui-vue ^1.1.3`) | `node_modules/@m3ui-vue/nuxt/package.json` |
| repo `SrWither/m3ui-vue` | tag `v1.6.0` = `9a057369e74402f758145f953dd203827ff29a20` | `SOURCES.lock.json` |
| repo `SrWither/m3ui-vue-nuxt` | tag `v0.5.0` = `df2bc63d1b78fd5f9cf9d353265301eceaf3f1a5` | `SOURCES.lock.json` |
| repo `SrWither/m3ui-vue-docs` | `HEAD` = `51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc` (2026-11-23), bez licencji, zależy od `@m3ui-vue/m3ui-vue ^1.6.0` | `SOURCES.lock.json` |
| `api.json` `entries` | 14 (`@m3ui-vue/m3ui-vue` + 13 podścieżek: chart, code-editor, markdown, rich-text-editor, terminal, qrcode, barcode, map, media, pdf, flow, gantt, draw) | `dist/api.json` |
| `api.json` `components` | 213 (178 w głównym punkcie wejścia, 35 w podścieżkach); razem 1734 propy (173 `model: true`), 341 zdarzeń, 276 slotów, 202 exposed | `dist/api.json` |
| `api.json` `values` | 132 = **121 composables/funkcji/stałych + 11 dyrektyw** (`v*`); brak nazw `_*` | `dist/api.json` |
| `api.json` `types` | 155 | `dist/api.json` |
| `api.json` `theme` | colors 52, text 30, radius 8, shadow 5, ease 9, duration 16, utilities 1, palettes 40 | `dist/api.json` |
| `api.json` `locale` | 545 kluczy `M3Locale`, 7 presetów (es, fr, pt, de, ja, zh, ko; en wbudowany) | `dist/api.json` |
| `dist/API.md` | 9 674 wierszy | |
| `src/components/*.vue` | 230 = 213 publicznych + 17 wewnętrznych: `MNotificationHost` i 16 `_M*` (`_MColorPanel`, `_MDrawerItemList`, `_MFlowEdge`, `_MFlowEdgeLabel`, `_MFlowNodeShell`, `_MMapAttribution`, `_MMapLayerItem`, `_MMonthYearButton`, `_MPdfPage`, `_MTimeBackground`, `_MTimeHeader`, `_MTimeSplitter`, `_MToolbarFab`, `_MTransferPane`, `_MTreeNode`, `_MYearGrid`) | |
| `src/composables/` | 73 pliki, w tym 31 wewnętrznych `_*.ts` | |
| `src/directives/` | 11 | |
| `src/__tests__/` | 166 plików testów | |
| Strony dem komponentów | **206** w 18 kategoriach (`src/pages/components/<kategoria>/<MNazwa>.vue`); 7 komponentów bez własnej strony (opisane na stronie-gospodarzu) | `.cache/m3ui-vue-docs` |
| Strony composables / dyrektyw | 27 (`src/pages/composables/`) / 11 (`src/pages/directives/`) | |
| Strony ogólne `src/pages/*Page.vue` | 33 | |
| Aplikacje przykładowe | 22 (`src/examples/<id>/` + `registry.ts`), każda z `README.md` | |
| `llms.txt` / `llms-full.txt` | 53 073 B (261 odnośników) / 694 722 B | `.cache/downloads/` |
| Metadane Material Symbols | 5 834 527 B (JSON po zdjęciu prefiksu `)]}'`) | `.cache/downloads/material-symbols-metadata.json` |
| Issues | `SrWither/m3ui-vue`: 1, `SrWither/m3ui-vue-nuxt`: 0 | `.cache/issues/*.json` |
| CHANGELOG | `m3ui-vue`: 90 sekcji `##`, `m3ui-vue-nuxt`: 10 | `.cache/m3ui-vue*/CHANGELOG.md` |

Moduł Nuxt (`dist/module.mjs`): rejestruje **każdy** komponent z `api.json` pod tą samą nazwą (pomija punkty wejścia,
których opcjonalna zależność nie jest zainstalowana), a z `values` tylko nazwy `/^use[A-Z]/` jako
`use${prefix}${name.slice(3)}` (domyślnie prefiks `M3`: `useTheme` → `useM3Theme`). Funkcje, stałe i dyrektywy nie są
auto-importowane. Opcje: `ModuleOptions` w `dist/module.d.mts` (locale, storagePrefix, components, composables, css,
cookies, viewportHints, themeScript, mapWorker + opcje `M3UIOptions` bez `locale`).

### Rozbieżności ze specyfikacją (do `content/conflicts.md`, wpisuje A5/lider)

1. Specyfikacja: „224 strony dem”. Stan przy `docs@51b7fdc`: 206 stron komponentów + 27 composables + 11 dyrektyw.
2. Specyfikacja: „values 132 [composables i funkcje]”. W rzeczywistości 11 z nich to dyrektywy; karty dyrektyw idą do
   `content/directives/`, pozostałe 121 do `content/composables/`.
3. `MRadio` nie ma własnej strony ani tabeli na stronie `MRadioGroup`; upstream przypisuje go do `MRadioGroup`
   (`docs@51b7fdc:scripts/generate-llms.mjs:246`, `extraHosts`). Kategoria: `inputs`.
4. `MSnackbar` nie ma strony komponentu; upstream przypisuje go do strony `useToast` (ta sama linia `extraHosts`),
   `llms.txt` publikuje go jako `https://m3ui.dev/composables/msnackbar.md`. Strona-gospodarz nie leży w
   `pages/components/`, więc kategorii nie da się wziąć ze ścieżki: **decyzja lidera: `feedback`** (snackbar w M3 to
   komponent komunikatów), `categorySource: "leader"`.
5. `llms.txt` (i README) podaje „8 languages”: 7 presetów + wbudowany angielski. Zgodne, tylko inaczej liczone.

## 2. Decyzje

1. **TypeScript: Node 24 z usuwaniem typów (type stripping), bez kroku budowania.** Node 24.22 wykonuje `.ts` bez flag
   i bez ostrzeżeń; zimny start z importem SDK MCP, zod i MiniSearch zmierzono na 0,4 s. Konsekwencje (obowiązkowe dla
   A2): tylko składnia wymazywalna (bez `enum`, `namespace`, właściwości w parametrach konstruktora, dekoratorów),
   importy względne z rozszerzeniem `.ts`, typy przez `import type`. `tsconfig.json` (pisze A2): `"noEmit": true`,
   `"module": "nodenext"`, `"target": "es2024"`, `"strict": true`, `"erasableSyntaxOnly": true`,
   `"allowImportingTsExtensions": true`, `"verbatimModuleSyntax": true`, `"types": ["node"]`. Kontrola typów:
   `npm run typecheck` (`tsc --noEmit`). Skrypty w `scripts/` to czyste `.mjs`.
2. **Zależności** (`package.json`, wersje dokładne): runtime `@modelcontextprotocol/sdk` 1.32.2, `zod` 4.6.7,
   `yaml` 2.9.1 (frontmatter: własne rozcięcie `---` + `YAML.parse`, bez gray-matter), `minisearch` 7.2.0,
   `@vue/compiler-sfc` 3.5.46 (= wersja `vue` w Packio); dev `vitest` 5.1.2, `typescript` 6.0.3 (= Packio),
   `vue-tsc` 3.3.14, `@types/node` 24.19.4. `vue`, `vue/server-renderer` i `@m3ui-vue/m3ui-vue` **nie są** w tym
   `package.json`: testy C3 importują je z `node_modules` projektu (rozwiązywanie modułów idzie w górę katalogów), żeby
   nie było dwóch instancji Vue. Instalacja: `npm install` w `tools/m3ui-mcp` (własny `node_modules`, `package-lock.json`).
3. **Język treści**: proza w `content/**/*.md` (karty, zasady, przepisy, przykłady, nuxt, migracja) po **angielsku**
   (jak opisy z `api.json`; lepsze trafienia wyszukiwania po angielsku), polskie synonimy w `keywords`, polskie tytuły
   w `titlePl` tam, gdzie schemat je przewiduje. Teksty interfejsu w przykładach Packio po polsku. Raporty dla
   użytkownika (`conflicts.md`, `gaps.md`, `VERIFICATION.md`, `REPORT.md`, `README.md`) po **polsku**.
4. **Kategoria** = katalog strony dema. Komponent bez własnej strony dostaje kategorię strony-gospodarza (nagłówek
   `<h3>MNazwa Props</h3>` na stronie innego komponentu, jak w `generate-llms.mjs:111`, plus `extraHosts`).
   Brak gospodarza → `undocumented`. Wyjątek `MSnackbar` (patrz 1.4). Obecnie `undocumented` jest puste.
5. **Wyszukiwanie**: MiniSearch, indeks zbudowany przez A1 do `data/search-index.json` (dokumenty + `MiniSearch.toJSON()`);
   dokładna nazwa zawsze pierwsza (logika w `src/search.ts`, A2).
6. **Determinizm** `build-index.mjs`: sortowanie każdej listy po kluczu podanym w schemacie, `JSON.stringify(x, null, 1)`
   + `\n`, końce wierszy `\n`, brak dat i ścieżek bezwzględnych w `data/` (daty tylko z frontmatteru i locka).

## 3. Właściciele plików

| Agent | Pisze wyłącznie |
|---|---|
| Lider | `PLAN.md`, `package.json`, `package-lock.json`, `.gitignore`, `SOURCES.lock.json`, `THIRD_PARTY_NOTICES.md`, `scripts/fetch-sources.mjs`, później `README.md`, `REPORT.md` |
| A1 Generator | `scripts/build-index.mjs`, `scripts/check-coverage.mjs`, `scripts/diff-api.mjs`, `scripts/lib/**`, `data/**`, `tests/generator/**` |
| A2 Serwer | `src/**`, `tsconfig.json`, `vitest.config.ts`, `tests/server/**`, `tests/fixtures/**` |
| A3 Zasady | `content/foundations/**`, `content/expressive/**` |
| A4 Luki | `content/gaps.md` (migracja usunięta) |
| A5 Przykłady i Nuxt | `content/examples/**`, `content/nuxt/**`, `content/synonyms.json`, `content/icons-pl.json`, `content/conflicts.md` |
| B1–B6 | `content/components/<MNazwa>.md` tylko dla komponentów z przydzielonych partii (sekcja 10) |
| B7 | `content/composables/<nazwa>.md` (partie wartości) i `content/directives/<nazwa>.md` |
| B8 | `content/recipes/<id>.md` |
| C1–C4 | `VERIFICATION.md` (sekcje własne), `tests/eval.json`, `tests/eval.test.ts`, `tests/examples/**`; poprawki treści tylko przez właściciela partii |

Konflikt odkryty przez agenta spoza A5: dopisz go do sekcji „Zgłoszenia” w swoim raporcie końcowym; A5 lub lider
przenosi do `content/conflicts.md`.

## 4. Konwencja odnośników do źródeł

Jedna składnia w `sources:` (frontmatter) i w treści. W treści twierdzenie kończy się `(source: <ref>)`, kilka źródeł
rozdziela `; `. Wniosek z kodu bez potwierdzenia testem lub demem: `(inferred from source: <ref>)`.

| Prefiks | Znaczenie | Przykład | Rozwija się do (A1) |
|---|---|---|---|
| `pkg:` | plik zainstalowanego `@m3ui-vue/m3ui-vue` (P1) | `pkg:src/components/MButton.vue:120-134` | `https://github.com/SrWither/m3ui-vue/blob/<sha lib>/<ścieżka>#L120-L134` (dla `dist/` bez linku GitHub) |
| `nuxt:` | plik zainstalowanego `@m3ui-vue/nuxt` (P1) | `nuxt:dist/runtime/plugin.js:12` | ścieżka lokalna |
| `lib@<sha7>:` | repo `m3ui-vue` przy SHA z locka (pliki spoza npm: `CHANGELOG.md`, `CLAUDE.md`, `scripts/`) | `lib@9a05736:CHANGELOG.md:210` | `https://github.com/SrWither/m3ui-vue/blob/<sha>/…` |
| `nuxtrepo@<sha7>:` | repo `m3ui-vue-nuxt` (`CHANGELOG.md`, `test/`, `playground/`) | `nuxtrepo@df2bc63:test/basic.test.ts:40` | `https://github.com/SrWither/m3ui-vue-nuxt/blob/<sha>/…` |
| `docs@<sha7>:` | repo `m3ui-vue-docs` (P2) | `docs@51b7fdc:src/pages/components/buttons/MButton.vue:88` | `https://github.com/SrWither/m3ui-vue-docs/blob/<sha>/…` |
| `issue:` | issue lub PR upstream | `issue:SrWither/m3ui-vue#1` | `https://github.com/SrWither/m3ui-vue/issues/1` |
| `packio:` | plik Packio w drzewie roboczym | `packio:nuxt.config.ts:40` | ścieżka lokalna |
| `packio@<sha7>:` | plik Packio z historii gita | `packio@f05b3c5:app/app.config.ts:12` | `git show f05b3c5:<ścieżka>` |
| `https://…` | strona WWW (m3.material.io, design.google, m3ui.dev) | `https://m3.material.io/components/buttons/guidelines` | bez zmian |

Zasady: `<sha7>` to pierwsze 7 znaków SHA z `SOURCES.lock.json` (inny SHA = błąd w `check-coverage`). Numery wierszy
odnoszą się do wersji przypiętej w locku; zakres `a-b`, `a ≤ b`, w granicach pliku. Ścieżki zawsze z `/`.
Plików z `.cache/m3ui-vue-docs` nie cytujemy dosłownie: tylko odnośnik i własne streszczenie.

## 5. Słownik kategorii

Kolejność jak w menu dokumentacji (`docs@51b7fdc:scripts/generate-llms.mjs`, `sectionLabels`).

| id | label | labelPl | komponentów |
|---|---|---|---|
| `buttons` | Buttons | Przyciski | 10 |
| `inputs` | Inputs | Pola i kontrolki | 34 |
| `feedback` | Feedback | Komunikaty i postęp | 12 |
| `data-display` | Data display | Prezentacja danych | 35 |
| `navigation` | Navigation | Nawigacja | 18 |
| `layout` | Layout | Układ | 30 |
| `overlays` | Overlays | Nakładki | 6 |
| `tables` | Tables | Tabele | 4 |
| `utility` | Utility | Narzędziowe | 11 |
| `editors` | Editors | Edytory | 6 |
| `advanced` | Advanced | Zaawansowane | 17 |
| `map` | Map | Mapa | 13 |
| `media` | Media | Multimedia | 2 |
| `pdf` | PDF | PDF | 1 |
| `flow` | Flow | Diagramy przepływu | 5 |
| `gantt` | Gantt | Gantt i harmonogram | 3 |
| `draw` | Drawing | Rysowanie | 3 |
| `floorplan` | Floor plan | Plan pomieszczeń | 3 |
| `undocumented` | Undocumented | Bez strony dema | 0 |

Suma: 213.

## 6. Schematy frontmatteru (YAML)

Wspólne pola wszystkich plików `content/**/*.md`:

```yaml
sources: [<ref>, ...]           # wymagane, ≥ 1; każdy ref z sekcji 4
verified:                       # wymagane
  by: "B1"                      # id agenta
  at: "2026-11-26"              # ISO data
  method: source-read           # source-read | test-read | demo-read | m3-docs | git-history | inferred (najmocniejsza użyta)
```

Pola nieznane schematowi = błąd `check-coverage`. Wartości wyliczane z P1 (`entry`, `nuxt`) w kartach muszą
zgadzać się z `api.json`; generator i tak bierze je z `api.json`, a niezgodność zgłasza.

### 6.1 Komponent: `content/components/<MNazwa>.md`

```yaml
name: MButton                    # = nazwa w api.json; nazwa pliku = name
category: buttons                # sekcja 5 i mapa w sekcji 9
entry: "@m3ui-vue/m3ui-vue"      # = api.json components[].import
m3:                              # albo null (komponent spoza M3)
  component: "Buttons"           # nazwa strony komponentu na m3.material.io
  url: "https://m3.material.io/components/buttons/overview"
  expressive: true               # czy dotyczą go zmiany M3 Expressive
since: "1.0.0"                   # z CHANGELOG (lib@…:CHANGELOG.md) albo null
ssr: ok                          # ok | client-only | caveats
peerDependencies: []             # pakiety npm z peerDependencies m3ui-vue potrzebne komponentowi
nuxt: { autoImport: true, name: MButton }
related: [MIconButton, MFab]     # tylko nazwy z api.json (komponenty lub values)
nuxtUi: [UButton]                # nazwy komponentów Nuxt UI; [] gdy brak
keywords: [button, action, przycisk, akcja]   # EN + PL, małe litery, 4–20 pozycji
sources: [...]
verified: {...}
```

### 6.2 Composable, funkcja lub stała: `content/composables/<nazwa>.md`

```yaml
name: useTheme                   # = api.json values[].name; nazwa pliku = name
kind: composable                 # composable | function | constant (reguła w sekcji 8.2)
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Theme }   # autoImport tylko dla /^use[A-Z]/; inaczej { autoImport: false, name: null }
ssr: ok                          # ok | client-only | caveats
since: null
related: [useColorPalette, MScheme]
keywords: [...]
sources: [...]
verified: {...}
```

Grupowanie: kilka powiązanych funkcji można opisać w jednym pliku composable przez pole `covers: [fireConfetti]`
(plik `useConfetti.md` opisuje też `fireConfetti`). Każda wartość z `api.json` ma być `name` albo w `covers`
dokładnie jednego pliku.

### 6.3 Dyrektywa: `content/directives/<nazwa>.md`

```yaml
name: vRipple                    # = api.json values[].name
directive: v-ripple              # zapis w szablonie
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true         # rejestruje ją createM3UI() (pkg:src/plugin.ts); inaczej trzeba ją zaimportować
ssr: ok
related: [vStateLayer]
keywords: [...]
sources: [...]
verified: {...}
```

### 6.4 Zasada: `content/foundations/<id>.md`, `content/expressive/<id>.md`

```yaml
id: color                        # = nazwa pliku; unikalne w obu katalogach
group: foundations               # foundations | expressive
title: "Color roles"
titlePl: "Role kolorów"
summary: "One sentence."
summaryPl: "Jedno zdanie."
keywords: [...]
principles:                      # ≥ 1; każda zasada osobno, krótko, własnymi słowami
  - id: surface-hierarchy        # unikalne w pliku
    statement: "Use surface container roles to express depth instead of shadows."
    statementPl: "…"
    url: "https://m3.material.io/styles/color/roles"     # wymagane: konkretna strona
    mechanisms:                  # ≥ 1 albo pole gap
      - kind: token              # token | prop | component | composable | directive | class | css-var | option
        ref: "bg-surface-container"          # token/klasa/zmienna; dla prop: "MCard.variant"; dla option: "m3ui.cookies"
        note: "…"
    gap: null                    # albo kotwica w gaps.md, np. "gaps.md#window-size-insets"
tokens:                          # tylko color, typography, shape, elevation, motion; opcjonalne
  - token: surface-container     # nazwa z api.json theme.* (bez prefiksu klasy)
    group: color                 # color | typescale | radius | elevation | easing | duration
    use: "Card or sheet background on a surface"
    usePl: "Tło karty lub arkusza na powierzchni"
sources: [...]
verified: {...}
```

`mechanisms[].ref` musi istnieć w P1 (sprawdza C1). `tokens[]` zasila `find_token`.

### 6.5 Nuxt: `content/nuxt/<id>.md`

```yaml
id: module-options
title: "Module options"
titlePl: "Opcje modułu"
summary: "…"
keywords: [...]
options: [cookies, themeScript]  # klucze ModuleOptions, których dotyczy plik (z dist/module.d.mts); [] gdy żadnych
sources: [...]
verified: {...}
```

### 6.6 Przepis: `content/recipes/<id>.md`

```yaml
id: form-validation
title: "Form with validation and field errors"
titlePl: "Formularz z walidacją i błędami pól"
devices: [phone, tablet, desktop]     # phone | tablet | desktop
components: [MTextField, MButton]     # nazwy z api.json użyte w kodzie
composables: [useToast]               # nazwy z api.json values
guidelines: [accessibility]           # id z content/foundations|expressive
packio: true                          # czy przepis ma wariant kontekstu Packio
keywords: [...]
sources: [...]
verified: {...}
```

### 6.7 Przykład (aplikacja upstream): `content/examples/<id>.md`

```yaml
id: chat                              # = id z docs registry.ts
title: "Chat"                         # = title z registry.ts
uses: [MListDetail, MChatBubble]      # = uses z registry.ts (kopiujemy listę nazw, nie kod)
components: [MListDetail, MChatBubble, MMenu]   # faktycznie użyte w src/examples/<id>/ (skan importów), nazwy z api.json
composables: [useToast]
patterns: [list-detail, adaptive-layout]        # własne krótkie tagi (kebab-case)
packioRelevance: high                 # high | medium | low
source:
  path: "src/examples/chat"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/chat"
  site: "https://m3ui.dev/examples/chat"
keywords: [...]
sources: [...]
verified: {...}
```

### 6.8 Migracja: `content/migration/mapping.json` (JSON, bez frontmatteru)

```json
{
  "schemaVersion": 1,
  "items": [
    {
      "nuxtUi": "UButton",
      "m3ui": ["MButton"],
      "confidence": "exact",
      "props": [{ "from": "color", "to": null, "note": "…" }],
      "slots": [{ "from": "leading", "to": "icon", "note": "…" }],
      "events": [{ "from": "click", "to": "click", "note": "" }],
      "variants": [{ "from": "variant=solid color=primary", "to": "variant=filled", "note": "" }],
      "differences": ["…"],
      "usedInPackio": ["packio@f05b3c5:app/components/X.vue:12"],
      "sources": ["packio@f05b3c5:app/app.config.ts:30", "pkg:src/components/MButton.vue:10"]
    }
  ]
}
```

`confidence`: `exact | partial | none` (`none` = brak odpowiednika, wpis w `gaps.md`). `items` posortowane po `nuxtUi`.
`to` = nazwa propu/slotu/zdarzenia z `api.json` albo `null`.

### 6.9 Pliki pomocnicze A5

- `content/synonyms.json`: `{ "schemaVersion": 1, "groups": [["okno dialogowe", "dialog", "modal"], …] }`; każda
  grupa to synonimy równoważne (PL i EN, małe litery); grupy posortowane po pierwszym elemencie.
- `content/icons-pl.json`: `{ "schemaVersion": 1, "icons": { "<nazwa_ikony>": ["polski synonim", …] } }`; tylko
  nazwy istniejące w metadanych Material Symbols.

## 7. Kolejność sekcji w treści

Nagłówki `##` dokładnie jak niżej (angielskie), w tej kolejności; sekcję bez treści pomijamy. Klucz w nawiasie to
nazwa w `sections` (narzędzia i `data/*.json`). Nagłówki `###` dowolne wewnątrz sekcji.

- **Komponent**: `## Summary` (summary, wymagana) · `## Usage` (usage; podsekcje `### When to use`,
  `### When not to use`) · `## Anatomy and variants` (anatomy) · `## Behavior` (behavior) · `## Styling` (styling) ·
  `## Accessibility` (a11y) · `## SSR / Nuxt` (ssr) · `## Examples` (examples, wymagana) · `## Pitfalls` (pitfalls) ·
  `## Demo` (demo, wymagana). Sekcja `api` jest wyłącznie generowana (nie piszemy jej).
- **Composable/funkcja**: `## Summary` · `## Usage` · `## Returns` (returns) · `## Lifecycle and SSR` (lifecycle) ·
  `## Behavior` · `## Examples` (wymagana) · `## Pitfalls` · `## Demo`. Sygnatura generowana (`api`).
- **Dyrektywa**: `## Summary` · `## Usage` · `## Behavior` · `## Accessibility` · `## SSR / Nuxt` · `## Examples`
  (wymagana) · `## Pitfalls` · `## Demo`.
- **Zasada**: `## Summary` · `## Principles` (principles; `### <principle id>` w kolejności z frontmatteru) ·
  `## In M3UI` (m3ui) · `## In Packio` (packio) · `## Pitfalls`.
- **Nuxt**: `## Summary` · `## Details` (details) · `## Examples` · `## Pitfalls`.
- **Przepis**: `## When` (when) · `## Components` (components) · `## M3 guideline` (guideline) · `## Code` (code,
  wymagana) · `## Phone` (phone) · `## Wide window` (wide) · `## Pitfalls` (pitfalls).
- **Przykład**: `## Summary` · `## What it shows` (shows) · `## Patterns worth reusing` (patterns) ·
  `## Relevance for Packio` (packio) · `## Links` (links).

Bloki kodu: SFC w ```` ```vue ````, TS w ```` ```ts ````, CSS w ```` ```css ````. Każdy przykład w `## Examples`
lub `## Code` ma nad sobą nagłówek `### <tytuł>` i jest kompletny: Vue = `<script setup lang="ts">` z importami
z punktu wejścia; Nuxt = bez importów (auto-import), oznaczony komentarzem pierwszego wiersza `<!-- nuxt -->`.
Minimum dla komponentu: 3 przykłady (minimalny, typowy, zaawansowany).

## 8. Format `data/*.json` (A1 generuje, A2 czyta)

Każdy plik: `{ "schemaVersion": 1, ... }`, listy `items` posortowane po kluczu podanym w nawiasie. Pola z treści
kuratorowanej mają `null`, gdy karty brak (`curated: false`).

### 8.1 `components.json` (po `name`)

```json
{
  "name": "MButton", "entry": "@m3ui-vue/m3ui-vue", "category": "buttons",
  "categorySource": "own",
  "description": "<api.json description>",
  "m3": { "component": "Buttons", "url": "https://…", "expressive": true },
  "since": "1.0.0", "ssr": "ok", "peerDependencies": [],
  "nuxt": { "autoImport": true, "name": "MButton" },
  "related": [], "nuxtUi": [], "keywords": [],
  "api": {
    "props": [{ "name": "", "type": "", "required": false, "default": null, "description": "", "model": false }],
    "events": [{ "name": "", "args": "", "description": "" }],
    "slots": [{ "name": "", "bindings": null, "description": "" }],
    "exposed": [{ "name": "", "type": "", "description": "" }],
    "types": [{ "name": "", "source": "" }],
    "models": ["modelValue"]
  },
  "sections": { "summary": "md", "usage": null, "anatomy": null, "behavior": null, "styling": null,
                "a11y": null, "ssr": null, "examples": null, "pitfalls": null, "demo": null },
  "examples": [{ "title": "", "lang": "vue", "nuxt": false, "code": "" }],
  "demo": { "page": "src/pages/components/buttons/MButton.vue", "host": null,
            "github": "https://github.com/SrWither/m3ui-vue-docs/blob/<sha>/src/pages/components/buttons/MButton.vue",
            "site": "https://m3ui.dev/components/buttons/mbutton",
            "llmsMd": "https://m3ui.dev/components/buttons/mbutton.md",
            "usedByExamples": ["dashboard"] },
  "sources": [{ "ref": "pkg:src/components/MButton.vue:10", "url": "https://…" }],
  "verified": { "by": "", "at": "", "method": "" },
  "curated": true
}
```

`categorySource`: `own | host | leader | none`. `api.*` w kolejności z `api.json` (nie sortujemy propów).
`models` = nazwy propów z `model: true`. `demo.host` = nazwa komponentu lub composable gospodarza.

### 8.2 `values.json` (po `name`)

```json
{ "name": "useTheme", "entry": "@m3ui-vue/m3ui-vue", "kind": "composable",
  "signature": "<api.json>", "description": "<api.json>",
  "nuxt": { "autoImport": true, "name": "useM3Theme" },
  "directive": null, "globallyRegistered": null,
  "coveredBy": "useTheme", "ssr": "ok", "since": null, "related": [], "keywords": [],
  "sections": { "summary": null, "usage": null, "returns": null, "lifecycle": null, "behavior": null,
                "a11y": null, "ssr": null, "examples": null, "pitfalls": null, "demo": null },
  "examples": [], "demo": { "page": "src/pages/composables/useTheme.vue", "site": "https://m3ui.dev/composables/usetheme", "llmsMd": "https://m3ui.dev/composables/usetheme.md" },
  "sources": [], "verified": null, "curated": false }
```

Reguła `kind`: `/^v[A-Z]/` i sygnatura zawiera `Directive<` → `directive`; `/^use[A-Z]/` → `composable`;
sygnatura `^\w+\s*[<(]` → `function`; inaczej `constant`. `directive` = zapis `v-kebab` dla dyrektyw.
`coveredBy` = nazwa pliku karty (sekcja 6.2, `covers`). `nuxt.name` wg reguły modułu (prefiks `M3`).

### 8.3 `types.json` (po `name`)

`{ "name", "entry", "source", "usedBy": [{ "kind": "component|value|type", "name": "MButton", "where": "prop:variant" }] }`;
`usedBy` wyliczane z typów propów/zdarzeń/sygnatur (dopasowanie słowa), posortowane po `kind, name, where`.

### 8.4 `tokens.json`

```json
{ "schemaVersion": 1,
  "groups": {
    "color":      [{ "name": "primary", "cssVar": "--color-primary", "tailwind": ["bg-primary", "text-primary", "border-primary"],
                     "value": { "light": "…", "dark": "…" }, "use": null, "usePl": null, "source": "pkg:src/styles/theme.css:12" }],
    "typescale":  [], "radius": [], "elevation": [], "easing": [], "duration": [],
    "palettes":   [{ "name": "blue", "label": null, "contrast": ["medium", "high"], "source": "" }],
    "utilities":  [{ "name": "scrollbar-none", "source": "" }]
  } }
```

Nazwy grup narzędzia `get_tokens`: `color, typescale, radius, elevation, easing, duration, palettes, utilities`
(odpowiadają `api.json theme`: colors, text, radius, shadow, ease, duration, palettes, utilities). Listy w kolejności
z `api.json`. `use/usePl` z `tokens[]` zasad (6.4). `value` wyciągane z `theme.css`; gdy nie da się ustalić: `null`.

### 8.5 `locale.json`

`{ "keys": [{ "key": "search", "en": "Search", "pl": null, "usedBy": ["MSearchField"] }], "presets": [{ "name": "esLocale", "lang": "es", "entry": "@m3ui-vue/m3ui-vue/locales" }] }`;
klucze w kolejności z `api.json`, `en` z `defaultLocale` (`pkg:src/locales/…`/`src/composables/useLocale.ts`),
`usedBy` ze skanu `useLocale`/`t('…')` w `src/components`. `pl` zostaje `null` (polskie tłumaczenie to przepis
`polish-locale`, nie dane generowane).

### 8.6 `nuxt.json`

`{ "module": { "name": "@m3ui-vue/nuxt", "version", "configKey": "m3ui" }, "options": [{ "name", "type", "default", "description", "source" }], "localePresets": { "es": "esLocale", … }, "autoImports": { "components": "all api.json components (same name)", "composables": [{ "name", "as", "from" }] }, "optionalEntries": { "<entry>": "<peer package>" }, "docs": [{ "id", "title", "titlePl", "summary", "options", "sections": {…}, "sources" }] }`.

### 8.7 `icons.json`

`{ "source": { "url", "sha256", "license": "Apache-2.0" }, "families": [...], "items": [{ "name", "categories": [], "tags": [], "popularity", "pl": [] }] }`
po `name`; tylko rodziny `Material Symbols *` (pomijamy ikony z `unsupported_families` obejmującym wszystkie Symbols).
`pl` z `content/icons-pl.json`.

### 8.8 `guidelines.json`, `recipes.json`, `examples.json`, `migration.json`

- `guidelines.json` (po `id`): frontmatter 6.4 + `sections` (klucze z sekcji 7) + `sources` jak w 8.1.
- `recipes.json` (po `id`): frontmatter 6.6 + `sections` + `examples` (bloki kodu jak w 8.1).
- `examples.json` (po `id`): frontmatter 6.7 + `sections`.
- `migration.json`: `mapping.json` 1:1 + `doc` (sekcje `nuxt-ui.md` jako `{ "<nagłówek-kebab>": "md" }`).

### 8.9 `search-index.json` i `manifest.json`

- `search-index.json`: `{ "schemaVersion": 1, "engine": "minisearch@7.2.0", "options": {…opcje konstrukcji…}, "documents": [{ "id": "component:MButton", "kind": "component", "name": "MButton", "title": "", "summary": "", "category": null, "entry": null, "keywords": [], "text": "" }], "index": <MiniSearch.toJSON()> }`.
  Id dokumentu: `<kind>:<name>`; `kind` ∈ `component, composable, directive, type, token, guideline, recipe, example, icon, nuxt`
  (wartości `function`/`constant` mają `kind: composable` w indeksie). Ikony mają osobny dokument na nazwę.
  Tokeny: `token:<grupa>/<nazwa>`.
- `manifest.json`: `{ "schemaVersion": 1, "packages": { "@m3ui-vue/m3ui-vue": "1.6.0", "@m3ui-vue/nuxt": "0.5.0" }, "repositories": { "<id>": "<sha>" }, "counts": { "components", "componentsCurated", "values", "valuesCurated", "directives", "types", "tokens", "localeKeys", "guidelines", "recipes", "examples", "migration", "icons" }, "files": { "components.json": "<sha256>", … } }`. Bez dat.

## 9. Mapa komponent → kategoria

Stan przy `docs@51b7fdc`. Wszystkie mają własną stronę (`categorySource: own`) poza oznaczonymi.

- **buttons** (10): MButton MButtonGroup MCopyButton MExportButton MFab MFabMenu MIconButton MSegmentedButton MSplitButton MToggleButton
- **inputs** (34): MAutocomplete MAvailabilityCalendar MCheckbox MColorPicker MColorPickerModal MCreditCardInput MDatePicker MDatePickerModal MDateRangePicker MDateRangePickerModal MMaskField MMultiAutocomplete MMultiSelect MNumberField MPasswordMeter MPhoneInput MPinInput MPosKeypad MProductConfigurator MRadio (host: MRadioGroup) MRadioGroup MRating MScrollField MSearchField MSeekBar MSelect MSignaturePad MSlider MSwitch MTagInput MTextField MTimePicker MTimePickerModal MTimeScroll
- **feedback** (12): MAlert MCircleProgressBar MConfirmDialog MDialog MExpansionPanel MLoadingIndicator MPageProgress MProgressBar MPullToRefresh MSnackbar (leader; host: useToast) MSpinner MTooltip
- **data-display** (35): MAnimatedNumber MAvatar MBadge MBeforeAfter MCalendarHeatmap MCard MCarousel MCertificate MChatBubble MChip MCountdown MDivider MEmoji MEmojiButton MEmojiSelector MEmptyState MIcon MLightbox MList MListGroup (host: MList) MListItem (host: MList) MListSubheader (host: MList) MMeterGroup MOrderTicket MReceipt MRelativeTime MResult MSimpleCarousel MSkeleton MSparkline MStatCard MTicket MTimeline MTree MTypewriter
- **navigation** (18): MAppBar MAppBarWithSearch MBottomAppBar MBreadcrumbs MContextMenu MMenu MMenuDivider (host: MMenu) MMenuItem (host: MMenu) MNavigationBar MNavigationDrawer MNavigationRail MPagination MSearchBar MShortNavigationBar MStepper MTabs MToolbar MTopAppBar
- **layout** (30): MAbsolute MAppLayout MAspectRatio MBox MCenter MContainer MDragHandle MFixed MFlex MFooter MFullscreen MGrid MKbd MListDetail MMasonry MNavigationSuite MOverlay MRelative MResponsive MScrollable MSection MShape MSpacer MSplitter MStack MSticky MSubtitle MSupportingPane MText MTitle
- **overlays** (6): MBar MBottomSheet MBottomSheetScaffold MLoadingOverlay MSideSheet MWindow
- **tables** (4): MDataTable MTable MTreeTable MVirtualTable
- **utility** (11): MContainerTransform MDragDropList MFileUpload MHotkeys MImageCropper MInfiniteScroll MScheme MSwipeToDismiss MTour MTransferList MTransition
- **editors** (6): MCodeEditor MJsonEditor (entry code-editor) MJsonViewer MMarkdown MRichTextEditor MTerminal
- **advanced** (17): MBarcode MBodyMap MCalendar MCandlestickChart MChart MCommandPalette MKanban MMortgageCalculator MOdontogram MOrderBook MQRCode MQuiz MScheduler MSeatMap MShader MSpotlightSearch MVitalsChart
- **map** (13): MMap MMapBaseLayers MMapControl MMapFeatureInfo MMapFilter MMapGeoJson MMapHover MMapIdentify MMapLayers MMapMarker MMapMeasure MMapPopup MMapSearch
- **media** (2): MAudioPlayer MVideoPlayer
- **pdf** (1): MPdfViewer
- **flow** (5): MFlow MFlowControls MFlowHandle MFlowMinimap MFlowNode
- **gantt** (3): MGantt MGanttControls MResourceTimeline
- **draw** (3): MDrawCanvas MDrawLayers MDrawToolbar
- **floorplan** (3): MFloorPlan MFloorPlanInspector MFloorPlanToolbar
- **undocumented** (0): —

Komponenty w podścieżkach (`entry` ≠ `@m3ui-vue/m3ui-vue`, 35): chart: MChart; code-editor: MCodeEditor, MJsonEditor;
markdown: MMarkdown; rich-text-editor: MRichTextEditor; terminal: MTerminal; qrcode: MQRCode; barcode: MBarcode;
map: 13 × MMap*; media: MAudioPlayer, MVideoPlayer; pdf: MPdfViewer; flow: 5 × MFlow*; gantt: MGantt, MGanttControls,
MResourceTimeline; draw: 3 × MDraw*. Największe API (kandydaci do dzielenia odpowiedzi): MFlow, MFloorPlan, MGantt,
MVideoPlayer, MResourceTimeline, MDrawCanvas, MPdfViewer, MDataTable.

## 10. Partie kart komponentów (≤ 14, w obrębie kategorii)

| Partia | Agent | Kategoria | Komponenty |
|---|---|---|---|
| `c01-inputs-fields` | B1 | inputs | MTextField MNumberField MMaskField MSearchField MScrollField MTagInput MSelect MMultiSelect MAutocomplete MMultiAutocomplete MPhoneInput MCreditCardInput |
| `c02-inputs-controls` | B1 | inputs | MCheckbox MRadio MRadioGroup MSwitch MSlider MSeekBar MRating MPinInput MPosKeypad MPasswordMeter MSignaturePad |
| `c03-inputs-pickers` | B1 | inputs | MDatePicker MDatePickerModal MDateRangePicker MDateRangePickerModal MTimePicker MTimePickerModal MTimeScroll MAvailabilityCalendar MColorPicker MColorPickerModal MProductConfigurator |
| `c04-data-lists-cards` | B2 | data-display | MList MListItem MListGroup MListSubheader MTree MTimeline MCard MChip MAvatar MBadge MDivider MIcon |
| `c05-data-media-states` | B2 | data-display | MCarousel MSimpleCarousel MLightbox MBeforeAfter MEmoji MEmojiButton MEmojiSelector MEmptyState MResult MSkeleton MChatBubble MTypewriter |
| `c06-data-numbers-docs` | B2 | data-display | MAnimatedNumber MCountdown MRelativeTime MCalendarHeatmap MSparkline MStatCard MMeterGroup MCertificate MReceipt MTicket MOrderTicket |
| `c07-layout-position` | B3 | layout | MAbsolute MRelative MFixed MSticky MOverlay MCenter MBox MContainer MSpacer MAspectRatio |
| `c08-layout-flow-text` | B3 | layout | MFlex MGrid MStack MMasonry MScrollable MSection MText MTitle MSubtitle MKbd |
| `c09-layout-scaffold` | B3 | layout | MAppLayout MNavigationSuite MListDetail MSupportingPane MSplitter MResponsive MFooter MFullscreen MDragHandle MShape |
| `c10-buttons` | B4 | buttons | MButton MButtonGroup MCopyButton MExportButton MFab MFabMenu MIconButton MSegmentedButton MSplitButton MToggleButton |
| `c11-nav-bars` | B4 | navigation | MAppBar MAppBarWithSearch MTopAppBar MBottomAppBar MSearchBar MToolbar MNavigationBar MShortNavigationBar MNavigationRail |
| `c12-nav-menus-steps` | B4 | navigation | MNavigationDrawer MTabs MBreadcrumbs MPagination MStepper MMenu MMenuItem MMenuDivider MContextMenu |
| `c13-feedback` | B4 | feedback | MAlert MCircleProgressBar MConfirmDialog MDialog MExpansionPanel MLoadingIndicator MPageProgress MProgressBar MPullToRefresh MSnackbar MSpinner MTooltip |
| `c14-overlays-tables` | B4 | overlays + tables | MBar MBottomSheet MBottomSheetScaffold MLoadingOverlay MSideSheet MWindow MDataTable MTable MTreeTable MVirtualTable |
| `c15-utility` | B5 | utility | MContainerTransform MDragDropList MFileUpload MHotkeys MImageCropper MInfiniteScroll MScheme MSwipeToDismiss MTour MTransferList MTransition |
| `c16-advanced-charts` | B5 | advanced | MChart MCandlestickChart MVitalsChart MOrderBook MBarcode MQRCode MShader MBodyMap |
| `c17-advanced-apps` | B5 | advanced | MCalendar MScheduler MKanban MCommandPalette MSpotlightSearch MMortgageCalculator MOdontogram MQuiz MSeatMap |
| `c18-editors-media-pdf` | B5 | editors + media + pdf | MCodeEditor MJsonEditor MJsonViewer MMarkdown MRichTextEditor MTerminal MAudioPlayer MVideoPlayer MPdfViewer |
| `c19-map` | B6 | map | MMap MMapBaseLayers MMapControl MMapFeatureInfo MMapFilter MMapGeoJson MMapHover MMapIdentify MMapLayers MMapMarker MMapMeasure MMapPopup MMapSearch |
| `c20-flow-gantt-draw-floor` | B6 | flow + gantt + draw + floorplan | MFlow MFlowControls MFlowHandle MFlowMinimap MFlowNode MGantt MGanttControls MResourceTimeline MDrawCanvas MDrawLayers MDrawToolbar MFloorPlan MFloorPlanInspector MFloorPlanToolbar |

Suma: 12+11+11+12+12+11+10+10+10+10+9+9+12+10+11+8+9+9+13+14 = 213.

## 11. Partie wartości (`values` bez dyrektyw, ≤ 25) i dyrektywy

Wszystkie dla B7 (można rozdzielić między kilku wykonawców po partiach). Nazwy publiczne; wewnętrznych `_*` w `values`
nie ma (pliki `src/composables/_*.ts` opisujemy tylko w treści, gdy tłumaczą zachowanie publiczne).

| Partia | Punkt wejścia | Wartości |
|---|---|---|
| `v01-theme-color-adaptive` (21) | główny | createM3UI useTheme useColorPalette palettes SEED_PALETTE themeInitScript generateScheme schemeToCss schemeRoles seedFromImage seedFromPixels useThemeTokens useLocale defaultLocale viewportFromHeaders VIEWPORT_HINTS useWindowSizeClass widthSizeClass heightSizeClass useDevice shapeNames |
| `v02-motion-feedback-effects` (19) | główny | useSpring motionSprings motionEasings motionDurations cubicBezier useToast useNotification usePageProgress useDebounce useAutoGrow useFieldBg useScrollReveal useContainerTransform useConfetti fireConfetti useFireworks launchFireworks useReactions fireReaction |
| `v03-domain-helpers` (19) | główny | useFloorPlan floorDecorName detectCardBrand luhnCheck formatCardNumber isValidCardNumber isValidExpiry formatPhone isValidPhone parsePhone phoneCountries flagEmoji amortize emojiCategories allEmojis randomEmoji withSkinTone toneableEmojis skinTones |
| `v04-map-media-pdf` (13) | map, media, pdf | useMap setMapWorker useMapLayers genericAdapter orvianAdapter identifyFeatures formatFieldValue fieldLabel useMapFilter nominatimProvider useMediaPlayer usePdf setPdfWorker |
| `v05-flow` (17) | flow | useFlow useFlowNode getBezierPath getSmoothStepPath getStepPath getStraightPath smoothStepPoints routePoints pointsToRoute getRoutedPath arrowPath layoutTree layoutLayered parseDot toDot parseMermaid toMermaid |
| `v06-gantt` (14) | gantt | useGantt scheduleTasks criticalPath rollupSummaries workingDays addWorkingDays taskSpan toGanttCsv parseGanttCsv toGanttJson parseGanttJson toMsProjectXml parseMsProjectXml useResourceTimeline |
| `v07-draw` (18) | draw | useDrawing strokePath shapePath smoothPoints simulatePressure constrain itemBox unionBox textBox hitItem eraseAt inLasso transformItem sortByLayer itemSvg toDrawSvg svgToPng drawId |
| `d01-directives` (11) | główny | vRipple vReveal vStateLayer vTooltip vFocusRing vScrollElevation vLongPress vSwipe vClickOutside vSkeleton vSparkle |

Suma: 21+19+19+13+17+14+18 = 121 wartości + 11 dyrektyw = 132.

## 12. Listy id plików treści

- `content/foundations/` (A3, 12): `color`, `dynamic-color-and-palettes`, `typography`, `shape`, `elevation`, `motion`,
  `icons`, `layout-adaptive`, `interaction-states`, `accessibility`, `dark-mode-and-contrast`, `i18n`.
- `content/expressive/` (A3, 6): `principles`, `emphasis-and-hierarchy`, `shape-morph`, `springs`,
  `expressive-components`, `when-not-to`.
- `content/nuxt/` (A5, 6): `module-options`, `ssr-and-hydration`, `cookies-and-theme-script`, `auto-imports`,
  `i18n-auto`, `pitfalls`.
- `content/recipes/` (B8, 18): `form-validation`, `confirm-destructive-action`, `snackbar-undo`,
  `list-search-empty-state`, `data-table`, `list-detail-adaptive`, `adaptive-navigation`, `top-app-bar-search`,
  `bottom-sheet-actions`, `fab-and-fab-menu`, `loading-states`, `settings-page`, `theme-palette-contrast`,
  `polish-locale`, `mobile-scan-screen`, `multi-step-wizard`, `filter-chips`, `dashboard-stat-card`.
- `content/examples/` (A5, 22, id = `registry.ts`): `automations`, `chat`, `circuits`, `dashboard`, `desktop`, `feed`,
  `files`, `flick`, `floor`, `forge`, `mail`, `maxflow`, `music`, `org`, `orvian`, `photo`, `recipes`, `roadmap`,
  `shifts`, `sketchbook`, `store`, `travel`.
- `content/migration/` (A4): `nuxt-ui.md`, `mapping.json`; `content/gaps.md` (A4), `content/conflicts.md` (A5).

## 13. Format odpowiedzi narzędzi MCP (A2)

Wspólne wejście każdego narzędzia: `format: "markdown" | "json"` (domyślnie `markdown`), `maxChars` (liczba
1000–30000, domyślnie 6000). Nazwy narzędzi i parametry jak w tabeli specyfikacji; `get_component.sections` przyjmuje
klucze: `api, summary, usage, anatomy, behavior, styling, a11y, ssr, examples, pitfalls, demo` (bez `sections`:
wszystkie, przycięte do limitu, `api` pierwsza).

**Markdown**:

```
# MButton
`@m3ui-vue/m3ui-vue` · buttons · M3: Buttons (expressive) · SSR: ok · Nuxt: <MButton>

<sekcje w kolejności z sekcji 7, nagłówki ##>

---
Truncated (4 812 more chars). Next: get_component({"name":"MButton","sections":["examples","pitfalls"]})
```

Tabele API w Markdown: `| Prop | Type | Default | Description |` (v-model oznaczony `(v-model)` przy nazwie),
`| Event | Payload | Description |`, `| Slot | Bindings | Description |`, `| Exposed | Type | Description |`.
Wiersz z odnośnikami źródeł na końcu karty: `Sources: <ref>, <ref>`.

**JSON**: `{ "ok": true, "kind": "component", "data": { … rekord z data/*.json, ograniczony do sekcji … }, "truncated": null | { "omitted": ["examples"], "next": { "tool": "get_component", "args": { … } } } }`.

**Błąd** (oba formaty, `isError: true` w wyniku MCP): Markdown `Not found: MButon. Did you mean: MButton, MButtonGroup?`;
JSON `{ "ok": false, "error": { "code": "not_found | invalid_input | cache_missing | too_large", "message": "", "suggestions": [] } }`.

**`search`**: lista `{ "id", "kind", "name", "title", "summary", "score", "entry", "category", "next": { "tool", "args" } }`;
Markdown: numerowana lista `1. **MButton** (component, buttons): <summary> → get_component({"name":"MButton"})`.

**`check_template`**: `{ "ok": boolean, "issues": [{ "severity": "error | warning", "code": "parse-error | unknown-component | internal-component | unknown-prop | unknown-event | unknown-slot | invalid-union-value | missing-import | wrong-entry", "message", "line", "column", "component", "name", "suggestion" }] }`.
Nazwy propów w szablonie porównujemy po normalizacji kebab-case ↔ camelCase; `v-model:x` → prop `x` z `model: true`.

## 14. Kolejność prac i bramki

1. Faza 0 (ten plik) → zamrożenie.
2. Faza 1 równolegle: A1, A2 (na `tests/fixtures/` zgodnych z sekcją 8 do czasu `data/`), A3, A4, A5.
3. Faza 2 po A1 (`build-index` czyta treść) i A3 (odnośniki do zasad): B1–B7; B8 po A3 i A4.
   Każdy B przed oddaniem: `node scripts/check-coverage.mjs --batch <id partii>` = 0 błędów.
4. Faza 3: C1–C4 (agenci spoza danej partii). Faza 4: lider (integracja, raport).

## Dziennik zmian planu

- 2026-11-26: wersja 1 (lider, faza 0).
