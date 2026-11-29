# m3ui-mcp

Lokalny serwer MCP (stdio) z kompletną, zweryfikowaną bazą wiedzy o bibliotece **`@m3ui-vue/m3ui-vue` (1.6.0)**, opcjonalnym module **`@m3ui-vue/nuxt` (0.5.0)** oraz zasadach **Material Design 3** i **M3 Expressive** — przeznaczony do dowolnych projektów **Vue 3** (Vite, SPA, SSR, Astro) oraz **Nuxt 3/4**.

Wszystkie tabele API (`props`, `events`, `slots`, `exposed`, `types`, `tokens`, `locale`) są generowane automatycznie z `dist/api.json` i `.d.ts` pakietu (P1), a opisy kuratorowane, zasady M3, przepisy ekranów i zweryfikowane przykłady SFC na komponent znajdują się w `content/`.

## Wymagania i instalacja

- **Node.js >= 24.11** (uruchamia TypeScript bez kroku budowania przez usuwanie typów — start serwera ok. 0,4–0,8 s).
- Instalacja w katalogu repozytorium:

```bash
npm ci
```

Opcjonalnie (do odtworzenia `.cache/` dla `get_demo_source` i `check-coverage.ts`; katalog `.cache/` nie jest śledzony w gicie):

```bash
node scripts/fetch-sources.ts --skip-issues
```

Jeśli `data/` jest puste lub nieaktualne:

```bash
npm run build-index
```

## Podłączenie serwera MCP do dowolnego projektu

Serwer działa offline na plikach `data/*.json` (poza `get_demo_source`, które czyta z `.cache/m3ui-vue-docs`).

- **Claude Code (globalnie dla użytkownika albo z poziomu wybranego projektu):**
  ```bash
  # uruchom z katalogu repozytorium m3ui-mcp:
  claude mcp add m3ui -- node "$(pwd)/src/server.ts"
  ```
- **Ręczny wpis `.mcp.json` w katalogu projektu aplikacji:**
  ```json
  {
    "mcpServers": {
      "m3ui": {
        "command": "node",
        "args": ["/bezwzgledna/sciezka/do/m3ui-mcp/src/server.ts"]
      }
    }
  }
  ```

## Narzędzia MCP

Serwer stdio (`node src/server.ts`, Node 24 bez budowania). Działa offline na `data/*.json` (wygenerowane przez
`npm run build-index`); `get_demo_source` czyta dodatkowo `.cache/m3ui-vue-docs`. Katalogi można podmienić zmiennymi
`M3UI_MCP_DATA` i `M3UI_MCP_CACHE`. Start trwa ok. 0,4 s: pliki danych i indeks wyszukiwania wczytują się przy pierwszym
użyciu, parser `@vue/compiler-sfc` przy pierwszym `check_template`.

Każde narzędzie przyjmuje `format` (`markdown` domyślnie, `json`) i `maxChars` (domyślnie 6000, najwyżej 30000). Odpowiedź
dłuższa niż limit jest przycinana na granicy wiersza i kończy się wierszem `Next: …` z gotowym kolejnym wywołaniem
(np. `sections`, `offset`). Błędy zwracają `isError` z podpowiedzią „Did you mean”.

| Narzędzie | Wejście | Zwraca |
|---|---|---|
| `search` | `query`, `kind?` (component, composable, directive, type, token, guideline, recipe, example, icon, nuxt, spec), `category?`, `limit?` | ranking z jednozdaniowym opisem i następnym wywołaniem; nazwa dokładna zawsze pierwsza; synonimy PL↔EN, literówki, prefiksy |
| `list_components` | `category?`, `entry?`, `m3Only?` | komponenty według kategorii |
| `get_component` | `name`, `sections?` | karta: API z `api.json` + kuratorowany opis |
| `list_composables`, `get_composable`, `get_directive` | `entry?`, `kind?` / `name` | composables, funkcje, stałe, dyrektywy (nazwa `useM3*` w Nuxt) |
| `get_type` | `name` | źródło typu i miejsca użycia |
| `get_tokens`, `find_token` | `group?` / `intent` | tokeny z klasami Tailwind; propozycja tokenu do opisu („tło karty na powierzchni”) |
| `list_guidelines`, `get_guideline` | `group?` / `topic`, `lang?`, `sections?` | zasady M3 i Expressive oraz karty Material Web (rodzaj `spec`, grupa `material-web`: fakty o M3, nie API M3UI) |
| `list_recipes`, `get_recipe` | `device?` / `id`, `sections?` | wzorce ekranów z kodem |
| `list_examples`, `get_example` | `relevance?` / `id` | streszczenia 22 aplikacji przykładowych |
| `get_demo_source` | `component`, `offset?` | strona dema z `.cache` (tylko do czytania, brak licencji) |
| `search_icons` | `query` | nazwy Material Symbols (EN + PL) |
| `get_setup` | `target?` (vue, nuxt), `topic?` | konfiguracja Vue 3 (Vite/SPA/SSR: `css`, `plugin`, `fonts`, `ssr`) oraz Nuxt (`cookies`, `themeScript`, opcje `m3ui.*`), presety języków i punkty wejścia |
| `get_locale_keys` | `prefix?`, `component?`, `query?` | klucze `M3Locale` z angielskim tekstem i użyciem (do własnego tłumaczenia) |
| `check_template` | `code`, `target?` (auto, vue, nuxt) | nieznane komponenty, propy, zdarzenia, sloty, wartości spoza unii, brak wymaganego propu, zły `v-model`, brakujący/domyślny/zły import (`@m3ui-vue/m3ui-vue/chart`, …), nazwy `use*` vs `useM3*`; numery wierszy |

Zasoby: `m3ui://component/{name}` (pełna karta) i `m3ui://guideline/{topic}` (zasada lub karta `spec`), z listą i
autouzupełnianiem. Prompt `m3ui_build_screen` (argumenty `description`, `device?`, `framework?`) prowadzi agenta: zasady → komponenty
→ przepis → kod → `check_template`.

### Ręczne wywołanie przez stdio

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"cli","version":"0"}}}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search","arguments":{"query":"okno dialogowe"}}}' \
  | node src/server.ts
```

## Procedura aktualizacji po nowej wersji M3UI

1. Podbij wersję `@m3ui-vue/m3ui-vue` lub `@m3ui-vue/nuxt` w `package.json` (`npm install ...`).
2. Pobierz nowe źródła P2 i zaktualizuj `SOURCES.lock.json`:
   ```bash
   node scripts/fetch-sources.ts --update
   ```
   *(Uwaga: zmiana SHA dla `m3ui-vue-docs` wymaga aktualizacji odnośników `docs@<sha7>:` w kartach, jeśli repozytorium docs poszło do przodu.)*
3. Sprawdź różnice API między `data/` a nowym `dist/api.json`:
   ```bash
   node scripts/diff-api.ts
   ```
4. Przejrzyj i zaktualizuj wskazane karty w `content/`.
5. Przebuduj indeks, sprawdź pokrycie, przykłady i testy:
   ```bash
   npm run build-index
   npm run check-coverage
   node scripts/check-examples.ts
   npm run typecheck
   npm test
   ```

## Testy i weryfikacja

- Pełna weryfikacja (`build-index --check`, `check-coverage --quiet`, `typecheck`, `npm test`): `npm run verify`
- Wszystkie testy (`generator`, `server`, `examples`, `eval`): `npm test`
- Kontrola typów TS (Node 24 type stripping): `npm run typecheck`
- Kontrola pokrycia treści: `npm run check-coverage`
