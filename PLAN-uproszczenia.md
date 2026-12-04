# Plan uproszczenia m3ui-mcp

## Cel

Mniejsza powierzchnia, na której mogą powstawać błędy. Dane, karty, `build-index`, `check-coverage`, `rebase-refs`
i `refs.lock.json` zostają. Zmienia się warstwa narzędzi, format odpowiedzi, wyszukiwanie i sposób instalacji.

| | Teraz | Po zmianie |
|---|---|---|
| Narzędzia | 20 | 8 |
| Definicje narzędzi w kontekście agenta | ~24 tys. znaków (~6 tys. tokenów) | cel: poniżej 8 tys. znaków |
| Formaty odpowiedzi | markdown i JSON w każdym narzędziu, `format` + `maxChars` | tekst dla modelu + `structuredContent` z `outputSchema` |
| Mieszczenie się w limicie | własna logika w każdym narzędziu (`fitParts`, `fitMarkdown`, `jsonPartsResult`, `jsonList`) | jedna funkcja stronicowania |
| Języki wyszukiwania | angielski + polski (279 z 375 grup synonimów, pola `*Pl` w 82 kartach) | angielski |
| Instalacja | tylko z klonu repozytorium (pliki `.ts`, `private: true`) | `npx` z paczki zbudowanej do JS |

Packio nie korzysta z tego MCP, więc zmiana nazw narzędzi nie psuje nic poza tym repozytorium.

## Etap 0. Punkt wyjścia

- Commit obecnych zmian (wyszukiwanie, `rebase-refs`, `refs.lock.json`, baseline `check-demos`, `npm run update`).
- Pomiar przed zmianą: test na 30 prawdziwych zadaniach (etap 6) w obecnej wersji. Bez niego nie wiadomo, czy
  uproszczenie poprawiło, czy pogorszyło wyniki.

## Etap 1. Usunięcie polskiej warstwy

Usuwane:
- polskie frazy z `content/synonyms.json` (grupy czysto polskie znikają, w mieszanych zostają frazy angielskie);
- pola `titlePl`, `summaryPl`, `statementPl`, `usePl` z kart, ze schematu w `scripts/build-index.ts`
  i z kontroli w `scripts/coverage/frontmatter.ts`;
- `content/icons-pl.json`;
- parametr `lang` w `get_guideline` i linie `PL:` w odpowiedziach;
- polskie rdzeniowanie w `src/search.ts`, jeśli po usunięciu fraz nic go nie używa;
- polskie zapytania w `tests/eval.json`, zamienione na angielskie, takie jakie zadaje agent;
- „Understands Polish and English” w opisie `search` i w README.

Zostaje, bo to treść, nie tłumaczenie: przepis `polish-locale`, polskie `M3Locale`, polskie teksty interfejsu
w przykładach kodu, reguły specyficzne dla Polski.

Kontrola: `npm run verify`, wynik testu z etapu 0 nie gorszy.

## Etap 2. 8 narzędzi zamiast 20

| Nowe narzędzie | Zastępuje | Uwagi |
|---|---|---|
| `search(query?, kind?, category?, limit?)` | `search`, `search_icons`, `list_components`, `list_composables` | bez `query` wypisuje według filtrów (np. `kind: "component", category: "inputs"`) |
| `get_api(name, sections?)` | `get_component`, `get_composable`, `get_directive`, `get_type`, `get_demo_source` | rodzaj rozpoznawany z nazwy; kod demo jako sekcja `demo-source` |
| `get_guideline(topic?, sections?)` | `get_guideline`, `list_guidelines` | bez `topic` lista |
| `get_recipe(id?, sections?)` | `get_recipe`, `list_recipes` | bez `id` lista; dopasowanie wyszukiwaniem oznaczone (jak teraz) |
| `get_example(id?, sections?)` | `get_example`, `list_examples` | bez `id` lista |
| `tokens(group?, intent?)` | `get_tokens`, `find_token` | `intent` = „do czego”, `group` = cała tabela |
| `get_setup(target, topic?)` | `get_setup`, `get_locale_keys` | klucze M3Locale jako temat `locale` |
| `check_template(code, target?)` | `check_template` | bez zmian w regułach |

Jeden wspólny mechanizm rozpoznawania nazw dla wszystkich narzędzi: `cleanName`, aliasy, `M3`/`md-`/`v-`, jeden
komunikat „nie znaleziono” z podpowiedziami. Dziś ta logika jest powielona w kilku narzędziach i dlatego się rozjeżdża.

## Etap 3. Jeden format odpowiedzi i jedno stronicowanie

- Parametry `format` i `maxChars` znikają ze wszystkich narzędzi.
- Odpowiedź: tekst (markdown) dla modelu plus `structuredContent` zgodny z `outputSchema`, tam gdzie dane mają
  strukturę (`search`, `get_api`, `tokens`, `check_template`). SDK 1.32 to obsługuje.
- Stronicowanie: jedna funkcja dzieląca odpowiedź na sekcje o stałym rozmiarze (np. 8 tys. znaków). Długa odpowiedź
  kończy się jednym wywołaniem „dalej” (`sections` albo `page`) w tekście i w `structuredContent`.
- Usuwane: `fitParts`, `fitMarkdown`, `jsonPartsResult`, `jsonList`, `limitMarkdown`, `truncationFooter` w obecnej
  postaci (zostaje jedna funkcja i jej testy).

## Etap 4. Instalacja jak normalny pakiet

- Budowanie do JS (`tsc` do `dist/`), `bin` → `dist/server.js`, `private: false`, `files`: `dist`, `data`.
- Sprawdzenie, czy `data/search-index.json` (8,7 MB) trzeba wysyłać, czy taniej zbudować indeks przy pierwszym
  zapytaniu (dziś pierwsze wyszukiwanie i tak trwa 0,7 s).
- README: podłączanie przez `npx`, a nie ścieżkę do klonu.
- Publikacja na npm dopiero po Twojej decyzji.

## Etap 5. Porządki w kodzie

- Nieoczekiwany wyjątek: kod `internal_error` i wpis na stderr (dziś zgłaszany jako `invalid_input` i nie logowany).
- Minimalny ESLint (w kodzie jest `eslint-disable`, a lintera nie ma).
- `any` w skryptach (365) usuwane tylko w plikach dotykanych w etapach 1–4; podział `build-index.ts` (1440 linii)
  tylko tam, gdzie zmiana tego wymaga.

## Etap 6. Pomiar na prawdziwych zadaniach

- 30 zadań w stylu prawdziwych ekranów (formularz z walidacją w Nuxt, tabela z filtrem i paginacją, ciemny motyw
  z kolorem z logo, ekran skanowania na telefonie…).
- Każde robi osobny agent, który ma tylko ten MCP; wynik sprawdzany automatycznie: `vue-tsc`, `check_template`,
  propsy i sloty zgodne z API.
- Porażka przypisana do przyczyny: brak wiedzy, błąd w karcie, wyszukiwanie, format odpowiedzi.
- Kryterium końca: ustalony próg (np. 27/30) zamiast „szukaj dalej”. Wyszukiwanie zmieniane tylko wtedy, gdy przyczyną
  porażki jest wyszukiwanie.

## Testy

Do przepisania (wywołują narzędzia po starych nazwach albo z `format: "json"`): `tests/server/tools.test.ts`,
`tests/server/regressions.test.ts` (24 wywołania z JSON), `tests/server/nuxt.test.ts`, `tests/server/protocol.test.ts`,
`tests/eval.test.ts` + `tests/eval.json`. Testy skryptów (`tests/generator/`) i przykładów zostają.

## Kolejność i ryzyko

1. Etap 0 i 1: niezależne od reszty, najmniejsze ryzyko.
2. Etap 2 i 3 razem: dotykają tych samych plików narzędzi; to największa część pracy.
3. Etap 4 i 5: po ustabilizowaniu narzędzi.
4. Etap 6: przed etapem 1 (punkt wyjścia) i po etapie 3 (wynik).

Ryzyko: agent, który dziś zna stare nazwy narzędzi (z poprzednich rozmów), dostanie nowe. Opis serwera
(`instructions`) i opisy narzędzi trzeba napisać od nowa pod nowy zestaw.
