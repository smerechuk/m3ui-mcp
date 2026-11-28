# Weryfikacja bazy wiedzy M3UI MCP

Podsumowanie kontroli jakości z fazy 3 (`C1` pokrycie i spójność, `C2` adwersarialna weryfikacja faktów względem kodu P1, `C3` walidacja i render SSR przykładów, `C4` ewaluacja wyszukiwania). Szczegółowe raporty poszczególnych partii znajdują się w `verification/<id-partii>.md`.

## C1. Pokrycie i spójność (`scripts/check-coverage.mjs`)

- **Komponenty:** 213 / 213 (100%)
- **Values (composables, funkcje, stałe):** 121 / 121 (100%)
- **Dyrektywy:** 11 / 11 (100%)
- **Punkty wejścia (`entries`):** 14 / 14 (100%)
- **Zasady M3 (`foundations`):** 12 / 12 (100%)
- **Zasady M3 Expressive (`expressive`):** 6 / 6 (100%)
- **Dokumentacja Nuxt (`nuxt`):** 6 / 6 (100%)
- **Przepisy ekranów (`recipes`):** 18 / 18 (100%)
- **Przykładowe aplikacje (`examples`):** 22 / 22 (100%)
- **Specyfikacja Material Web (`specs`):** 36 / 36 (100%)
- **Ikony Material Symbols (`data/icons.json`):** 3 944 (z `.cache/downloads/material-symbols-metadata.json` + polskie synonimy w `content/icons-pl.json`)
- **Wynik `node scripts/check-coverage.mjs`:** **0 błędów** (kod wyjścia 0).
- **Typy nieużywane w treści (ostrzeżenia ogólne, 3/155):** `ActiveSeed`, `FlowHandleBounds`, `TimelineControls` — nie są referencjonowane przez żaden prop, zdarzenie ani wartość w `api.json`.

## C2. Adwersarialna weryfikacja faktów (28/28 partii)

Każda z 28 partii (`c01`–`c20`, `v01`–`v07`, `d01`) przeszła przegląd niezależnego weryfikatora względem kodu źródłowego `@m3ui-vue/m3ui-vue@1.6.0` i `@m3ui-vue/nuxt@0.5.0` (≥ 20% twierdzeń na kartę). Przy odsetku błędów > 3% partia trafiała do poprawy (`reworked`).

| Partia | Pozycje | Sprawdzone twierdzenia | Błędy | Odsetek | Działanie | Raport szczegółowy |
|---|---:|---:|---:|---:|---|---|
| `c01-inputs-fields` | 12 | 498 | 8 | 1,6% | poprawione na miejscu | `verification/c01-inputs-fields.md` |
| `c02-inputs-controls` | 11 | 476 → 609 | 15 → 2 | 3,15% → 0,33% | poprawa + 2. audyt C2 | `verification/c02-inputs-controls.md` |
| `c03-inputs-pickers` | 11 | 378 | 2 | 0,5% | poprawione na miejscu | `verification/c03-inputs-pickers.md` |
| `c04-data-lists-cards` | 12 | 381 | 10 | 2,6% | poprawione na miejscu | `verification/c04-data-lists-cards.md` |
| `c05-data-media-states` | 12 | 428 | 1 | 0,2% | poprawione na miejscu | `verification/c05-data-media-states.md` |
| `c06-data-numbers-docs` | 11 | 360 | 9 | 2,5% | poprawione na miejscu | `verification/c06-data-numbers-docs.md` |
| `c07-layout-position` | 10 | 282 | 6 | 2,1% | poprawione na miejscu | `verification/c07-layout-position.md` |
| `c08-layout-flow-text` | 10 | 322 | 2 | 0,6% | poprawione na miejscu | `verification/c08-layout-flow-text.md` |
| `c09-layout-scaffold` | 10 | 412 | 11 | 2,7% | poprawione na miejscu | `verification/c09-layout-scaffold.md` |
| `c10-buttons` | 10 | 358 | 8 | 2,2% | poprawione na miejscu | `verification/c10-buttons.md` |
| `c11-nav-bars` | 9 | 330 | 5 | 1,5% | poprawione na miejscu | `verification/c11-nav-bars.md` |
| `c12-nav-menus-steps` | 9 | 350 → 368 | 16 → 8 | 4,6% → 2,17% | poprawa + 2. audyt C2 | `verification/c12-nav-menus-steps.md` |
| `c13-feedback` | 12 | 416 | 10 | 2,4% | poprawione na miejscu | `verification/c13-feedback.md` |
| `c14-overlays-tables` | 10 | ~630 | 12 | 1,9% | poprawione na miejscu | `verification/c14-overlays-tables.md` |
| `c15-utility` | 11 | 366 | 3 | 0,8% | poprawione na miejscu | `verification/c15-utility.md` |
| `c16-advanced-charts` | 8 | 347 | 3 | 0,86% | poprawione na miejscu | `verification/c16-advanced-charts.md` |
| `c17-advanced-apps` | 9 | 266 | 4 | 1,5% | poprawione na miejscu | `verification/c17-advanced-apps.md` |
| `c18-editors-media-pdf` | 9 | 345 | 3 | 0,9% | poprawione na miejscu | `verification/c18-editors-media-pdf.md` |
| `c19-map` | 13 | 411 (987 z auto) | 8 | 1,9% (0,8%) | poprawione na miejscu | `verification/c19-map.md` |
| `c20-flow-gantt-draw-floor` | 14 | ~474 | 11 | 2,3% | poprawione na miejscu | `verification/c20-flow-gantt-draw-floor.md` |
| `v01-theme-color-adaptive` | 21 | 612 → 819 | 23 → 3 | 3,76% → 0,37% | poprawa + 2. audyt C2 | `verification/v01-theme-color-adaptive.md` |
| `v02-motion-feedback-effects` | 19 | 448 | 8 | 1,8% | poprawione na miejscu | `verification/v02-motion-feedback-effects.md` |
| `v03-domain-helpers` | 19 | 508 | 5 | 1,0% | poprawione na miejscu | `verification/v03-domain-helpers.md` |
| `v04-map-media-pdf` | 13 | 486 | 5 | 1,0% | poprawione na miejscu | `verification/v04-map-media-pdf.md` |
| `v05-flow` | 17 | ~531 | 7 | 1,3% | poprawione na miejscu | `verification/v05-flow.md` |
| `v06-gantt` | 14 | 362 | 10 | 2,76% | poprawione na miejscu | `verification/v06-gantt.md` |
| `v07-draw` | 18 | ~560 | 9 | 1,6% | poprawione na miejscu | `verification/v07-draw.md` |
| `d01-directives` | 11 | 408 | 9 | 2,2% | poprawione na miejscu | `verification/d01-directives.md` |

Wszystkie trzy partie, które pierwotnie przekroczyły próg 3% (`c02`, `c12`, `v01`), przeszły drugą rundę poprawek oraz niezależną powtórną weryfikację C2 po poprawkach (odsetki końcowe: `c02` 0,33%, `c12` 2,17%, `v01` 0,37% — wszystkie drobne błędy poprawione na miejscu).

## C3. Walidacja i render SSR przykładów (`scripts/check-examples.mjs`, `tests/examples/examples.test.ts`)

- **Sprawdzone bloki kodu w `content/**/*.md`:** **1 418** bloków (**1 352** ```` ```vue ```` + **66** ```` ```ts ````).
- **Parsowanie `@vue/compiler-sfc` i `checkTemplate`:** **0 błędów** we wszystkich 1 352 blokach Vue (po naprawieniu kolejności sprawdzania `GLOBAL_ATTRS` w `src/tools/check-template.ts` — zadeklarowane propy komponentu jak `title`/`name` są teraz oznaczane jako podane przed pominięciem atrybutów globalnych; 18 ostrzeżeń).
- **Typecheck TypeScript (`vue-tsc` / `tsc` w `.cache/examples-tmp/`):** **0 błędów** na wszystkich 1 418 blokach (z deklaracjami stubów auto-importów Nuxt i opcjonalnych peerów).
- **Render po stronie serwera (`renderToString` z `vue/server-renderer` + `createM3UI`):** **46 / 46** przykładów (komponenty i przepisy) wyrenderowanych bez błędów i bez ostrzeżeń Vue (`app.config.warnHandler`).
- Poprawiono 10 plików treści z realnymi błędami typów lub slotów (`MCalendar.md`, `MKanban.md`, `MList.md`, `MListGroup.md`, `MListItem.md`, `MScheduler.md`, `MTable.md`, `useFloorPlan.md`, `layout-adaptive.md`, `filter-chips.md`).

## C4. Ewaluacja wyszukiwania (`tests/eval.json`, `tests/eval.test.ts`)

- **Liczba pytań:** **72** (48 po polsku, 24 po angielsku; opisowe zapytania o komponenty, tokeny, zasady M3, przepisy i funkcje Packio, bez zapytań o migrację z Nuxt UI).
- **Wynik `top-1`:** **61 / 72 = 84,7%** (próg ≥ 70% — spełniony).
- **Wynik `top-3`:** **72 / 72 = 100,0%** (próg ≥ 90% — spełniony).
- Dostrojenia zastosowane w C4: uzupełnienie synonimów w `content/synonyms.json` oraz zmiana wagi rodzaju `spec` w `src/search.ts` (`0.9` → `0.65`), aby dokumenty Material Web nie wyprzedzały kart komponentów M3UI przy zapytaniach ogólnych.
