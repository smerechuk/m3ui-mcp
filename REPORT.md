# Raport końcowy: serwer MCP i baza wiedzy M3UI (`tools/m3ui-mcp`)

## 1. Co powstało i wyniki weryfikacji

Zbudowano i zweryfikowano lokalny serwer MCP stdio (`tools/m3ui-mcp/src/server.ts`, uruchamiany bezpośrednio przez Node 24 bez kroku kompilacji) oraz kompletną bazę wiedzy dla `@m3ui-vue/m3ui-vue@1.6.0`, `@m3ui-vue/nuxt@0.5.0` i Material Design 3 / M3 Expressive.

> **Zmiana decyzji w trakcie prac (2026-11-27):** Nuxt UI został całkowicie odrzucony — aplikacja `app/` zostanie w osobnym zadaniu usunięta i zbudowana od zera na M3UI. Z bazy i serwera usunięto więc mapowanie migracji (`content/migration/`, `migration.json`, narzędzie `map_from_nuxt_ui` oraz pole `nuxtUi` w kartach), a `content/gaps.md` przepisano pod budowę Packio od zera.

### Liczby zbiorcze
- **Karty komponentów (`content/components/`):** **213 / 213** (14 punktów wejścia)
- **Karty values (`content/composables/`):** **121 / 121** (composables, funkcje, stałe)
- **Karty dyrektyw (`content/directives/`):** **11 / 11**
- **Zasady M3 i Expressive:** **12** `content/foundations/` + **6** `content/expressive/`
- **Specyfikacja Material Web (`content/material-web/`):** **36** kart `spec` + `mapping.json` + `a11y-patterns.md`
- **Dokumentacja Nuxt (`content/nuxt/`):** **6 / 6**
- **Przepisy ekranów (`content/recipes/`):** **18 / 18**
- **Streszczenia przykładów upstream (`content/examples/`):** **22 / 22**
- **Ikony Material Symbols (`data/icons.json`):** **3 944** ikony z polskimi synonimami (`content/icons-pl.json`)
- **Wygenerowane dane (`data/`):** **14** plików JSON; `build-index.mjs` jest w pełni deterministyczny (dwa przebiegi dają identyczne sumy SHA-256).

### Wyniki weryfikacji (`VERIFICATION.md`)
- **C1 Pokrycie (`node scripts/check-coverage.mjs`):** **0 błędów** przy pełnym skanie (wyeliminowano również ostrzeżenia `[sources]`, `[unknown-url]` i `[unknown-composable]`).
- **C2 Fakty (28/28 partii):** wszystkie partie zweryfikowane względem kodu P1; 25 partii poniżej progu 3% od razu (0,2%–2,76%), a 3 partie po poprawkach (`c02`, `c12`, `v01`) przeszły drugi niezależny audyt C2 z wynikami końcowymi **0,33%**, **2,17%** i **0,37%** (wszystkie drobiazgi poprawione na miejscu).
- **C3 Przykłady (`scripts/check-examples.mjs`, `tests/examples/`):** **1 418** bloków (`1 352` vue, `66` ts) — **0 błędów** `checkTemplate` (bez żadnych obejść po naprawie `GLOBAL_ATTRS` w `src/tools/check-template.ts`) i typechecka (`vue-tsc` / `tsc`), **46 / 46** przykładów wyrenderowanych po stronie serwera (`vue/server-renderer` + `createM3UI`) bez błędów i ostrzeżeń Vue.
- **C4 Ewaluacja wyszukiwania (`tests/eval.json`):** **72** pytania (48 PL, 24 EN) — **top-1 = 84,7%** (61/72, próg ≥ 70%), **top-3 = 100,0%** (72/72, próg ≥ 90%). Usunięto z `content/synonyms.json` pozostałe aliasy komponentów `U*` z Nuxt UI (399 → 378 grup).
- **Testy narzędzia (`npm --prefix tools/m3ui-mcp test`):** **7 plików, 94 / 94 testów** zielonych; `npm --prefix tools/m3ui-mcp run typecheck` czysty.
- **Test na żywo przez stdio (`node src/server.ts`):** 5 wywołań + `initialize` w jednym uruchomieniu zajęło łącznie **827 ms** (< 1 s):
  - `search("okno dialogowe")` → `MDialog` na 1. pozycji (użyte synonimy `modal`, `okienko`, `popup`)
  - `get_component("MButton", ["summary"])` → zwraca opis i metadane (`@m3ui-vue/m3ui-vue · buttons`)
  - `get_component("MFlow")` (największy komponent) → mieści się w limicie 6 000 znaków (5 304 znaki) z czytelną paginacją `Next: get_component({"name":"MFlow","sections":["props"],"maxChars":8472})`
  - `get_guideline("color", ["summary"])` → zwraca zasadę ról kolorów M3
  - `check_template('<template><MButton variant="filled">Zapisz</MButton></template>', "nuxt")` → `Template check: ok (0 errors, 0 warnings)`
  - `search_icons("skaner kod")` → `qr_code_scanner`, `barcode_scanner` z polskimi synonimami.
- **Główne sprawdzenia Packio:** wykluczono `tools/m3ui-mcp/**` z `eslint.config.mjs` (z komentarzem po polsku) oraz `knip.json`, ponieważ `tools/m3ui-mcp` jest osobnym podprojektem Node 24 z własnym `package.json`, `.cache/` i skryptem workflow JS. Po tym wykluczeniu główne `npm run lint`, `npm run typecheck` oraz `npm test` (141 plików, 1 126/1 126 testów) przechodzą bez błędów.

## 2. Najważniejsze sprzeczności źródeł i luki M3UI dla Packio

### Najważniejsze luki (`content/gaps.md`)
1. **`MTextField` / `MNumberField` nie przekazują atrybutów do `<input>`:** `inputmode`, `enterkeyhint`, `maxlength`, `pattern` i `aria-label` trafiają na zewnętrzny `<div>` zamiast na `<input>` (`MTextField.vue:165-205`). Do ekranów skanera trzeba użyć własnego wrappera ustawiającego te atrybuty przez eksponowany `inputEl`.
2. **Brak roli koloru `warning`:** motyw ma tylko `primary`, `secondary`, `tertiary`, `error`, `success`. `MAlert` ostrzegawczy używa `tertiary`, a `MSnackbar` ma twarde HEX-y w kodzie. Wymaga własnych tokenów `--color-warning*` w `main.css`.
3. **Brak walidacji formularzy i `errorLabel` bez `aria-invalid`/`role="alert"`:** brak odpowiednika `UForm`/`UFormField`; wymaga własnego composable pod schematy Zod oraz komunikatu `role="alert"`.
4. **`MDataTable` bez sterowanego stanu z zewnątrz:** brak `v-model:sorting`, `v-model:column-visibility` (menu kolumn jest prywatne, bez zapisu w ciasteczku) i `v-model:expanded`; dla tabeli kierownika trzeba oprzeć `AdminDataTable` o tryb `serverSide` + `fetch`.
5. **Brak focus trapu i powrotu fokusu w `MDialog`:** nie blokuje Tabulacji pod spodem ani nie przywraca fokusu po zamknięciu (`MDialog.vue:156-157`).
6. **Czcionka Material Symbols a CSP:** wymaga samodzielnie hostowanego pakietu `material-symbols` (bez `fonts.gstatic.com`), a biblioteka nie ma wbudowanego presetu `pl` (trzeba podać własne `Partial<M3Locale>` przez `m3ui.locale`).

### Najważniejsze sprzeczności (`content/conflicts.md`)
1. **`MCarousel` i `MShader` mają `defineExpose`, ale `dist/api.json` ma `exposed: []`:** weryfikacja na kodzie `.vue` potwierdziła publiczne metody (`scrollToItem`/`next`/`prev`/`focus` i `renderer`), których nie wyłapał generator upstream.
2. **`MTimePicker.use24h` w `api.json` jest nieużywane w kodzie:** zawsze renderuje siatkę 24h `00–23`.
3. **Opcjonalne zależności modułu Nuxt:** `module.mjs` sprawdza tylko jeden pakiet na punkt wejścia (np. `chart.js`), ale biblioteka ładuje też dodatkowe peery (np. `vue-chartjs`).
4. **Ciasteczka i `localStorage` motywu M3UI a reguła `usePersistentState` w `CLAUDE.md`:** mechanizm motywu M3UI powinien trafić na listę jawnych wyjątków w `CLAUDE.md`.
5. **`MSnackbar` montuje hosta przy pierwszym `show()`**, wbrew komentarzowi w źródle mówiącemu o pierwszym wywołaniu `useToast()`.

## 3. Pięć możliwości M3UI pasujących do magazynu Packio (jeszcze nieużywanych)

1. **`MBarcode` i `MQRCode` (`@m3ui-vue/m3ui-vue/barcode`, `/qrcode`):** generowanie etykiet paczek, koszyków i lokalizacji regałowych bezpośrednio po stronie klienta/SSR jako lekkie komponenty M3 zamiast ręcznych integracji SVG/Canvas.
2. **`MFloorPlan` + `useM3FloorPlan`:** wizualny edytor i podgląd mapy stref/regałów/stanowisk w magazynie z wbudowanym undo/redo, zaznaczaniem i powiększeniem.
3. **`MListDetail` i `MNavigationSuite` (`useM3WindowSizeClass`):** adaptacyjny układ z automatycznym przełączaniem paska dolnego (`MShortNavigationBar` na telefonie/Zebrze) w szynę/szufladę i widok dwóch paneli (lista zamówień + szczegóły paczki) na tablecie/komputerze.
4. **`MSwipeToDismiss` i `MPullToRefresh`:** naturalne gesty mobilne dla magazyniera (odświeżanie kolejki zadań pociągnięciem i przesunięcie wiersza do szybkiego oznaczenia lub pominięcia).
5. **`MCommandPalette` / `MSpotlightSearch` oraz `MHotkeys`:** szybka nawigacja klawiaturą w panelu kierownika `/admin` (skok do zamówienia po numerze, otwarcie akcji bez sięgania po mysz).

## 4. Czego nie zrobiono lub nie sprawdzono

- **Nie podłączono `.mcp.json` ani nie zmieniono `CLAUDE.md`** (zgodnie z wymaganiem czekają na akceptację; propozycje w sekcji 5 poniżej).
- **`npm run check:deps` (`npm audit`)** z głównego `npm run check` nie był uruchamiany w trybie sieciowym (brak dostępu do sieci w środowisku sandbox; w pełnym `npm run check` pozostają też istniejące wcześniej nieużywane eksporty w `app/` i `shared/`, niezwiązane z `tools/m3ui-mcp`).
- **3 nieużywane typy z `api.json` (`ActiveSeed`, `FlowHandleBounds`, `TimelineControls`)** są raportowane jako ostrzeżenia ogólne pokrycia, ponieważ żaden publiczny komponent ani funkcja w `api.json` z nich nie korzysta.

## 5. Proponowane zmiany w `.mcp.json` i `CLAUDE.md` (do akceptacji)

### Proponowany plik `.mcp.json` w katalogu głównym repozytorium
```json
{
  "mcpServers": {
    "m3ui": {
      "command": "node",
      "args": ["tools/m3ui-mcp/src/server.ts"]
    }
  }
}
```

### Proponowane aktualizacje w `CLAUDE.md` (wiersze z Nuxt UI do podmiany przy przebudowie `app/`)
- **Wiersz 3:** nadal wymienia `Nuxt 4 + Nuxt UI 4` — do zmiany na `Nuxt 4 + M3UI (@m3ui-vue/m3ui-vue)` po usunięciu `app/`.
- **Wiersz 18:** dopisać do wyjątków zapisu na urządzeniu ciasteczka / pamięć motywu `@m3ui-vue/nuxt` (`m3ui.cookies`).
- **Wiersz 20:** obecnie mówi o `app/app.config.ts`, `adminThemeUi` / `adminUi(...)` i MCP `nuxt-ui` — docelowo zastąpić odniesieniem do serwera MCP `m3ui` i skilla `.claude/skills/m3ui/SKILL.md` („Komponenty, tokeny i wzorce M3UI sprawdzaj przez serwer MCP `m3ui`, nie z pamięci; przed oddaniem wywołaj `check_template`”).

## 6. Definicja „gotowe”

- [x] `check-coverage.mjs` kończy się kodem 0: **213/213** komponentów, **121/121** values, **11/11** dyrektyw, **14/14** punktów wejścia, **18/18** przepisów, **22/22** przykładów, **36/36** specyfikacji; 0 nieistniejących propów/zdarzeń/slotów i martwych linków.
- [x] Każda zasada w `foundations/` (12/12) i `expressive/` (6/6) ma link źródłowy i mechanizm M3UI (lub wpis w `gaps.md`).
- [~] Mapa migracji Nuxt UI usunięta celowo po decyzji z 2026-11-27 o odrzuceniu Nuxt UI i przebudowie `app/` od zera.
- [x] `VERIFICATION.md`: wyniki C1, C2, C3 i C4 zebrane i poniżej progów błędów.
- [x] Ewaluacja wyszukiwania spełnia progi (**top-1 = 84,7% ≥ 70%**, **top-3 = 100% ≥ 90%**); testy narzędzia zielone (**94/94**); start serwera < 1 s (**827 ms** dla 5 wywołań); `get_component("MFlow")` mieści się w limicie (5 304 znaki) z paginacją na sekcje.
- [x] `build-index.mjs` deterministyczny (dwa przebiegi = identyczne sumy SHA-256 w `data/*.json`).
- [x] Serwer sprawdzony na żywo przez stdio: 5 wywołań narzędzi udokumentowanych powyżej. *(Rejestracja `.mcp.json` czeka na akceptację.)*
- [x] Główne `npm run lint`, `npm run typecheck` i `npm test` przechodzą (po wykluczeniu `tools/m3ui-mcp/**` w `eslint.config.mjs` i `knip.json`).

## 7. Pliki do dodania w gicie i propozycja commitu (bez commitowania)

Nie wykonano żadnego `git commit` ani `git push`. Po zaakceptowaniu zmian można dodać pliki po nazwie (`.cache/` i `node_modules/` są w `.gitignore`):

```bash
git add \
  eslint.config.mjs \
  knip.json \
  .claude/skills/m3ui/SKILL.md \
  tools/m3ui-mcp/PLAN.md \
  tools/m3ui-mcp/README.md \
  tools/m3ui-mcp/REPORT.md \
  tools/m3ui-mcp/SOURCES.lock.json \
  tools/m3ui-mcp/VERIFICATION.md \
  tools/m3ui-mcp/tsconfig.json \
  tools/m3ui-mcp/vitest.config.ts \
  tools/m3ui-mcp/workflow/build-kb.workflow.js \
  tools/m3ui-mcp/scripts/ \
  tools/m3ui-mcp/src/ \
  tools/m3ui-mcp/content/ \
  tools/m3ui-mcp/data/ \
  tools/m3ui-mcp/tests/ \
  tools/m3ui-mcp/verification/
git rm tools/m3ui-mcp/HANDOFF.md tools/m3ui-mcp/tests/fixtures/data/migration.json
```

**Proponowany opis commitu:**
`feat(m3ui-mcp): complete M3UI knowledge base, MCP server, verification and Packio skill`
