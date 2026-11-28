# Weryfikacja partii c16-advanced-charts (adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (8 z 8 obecnych): MChart, MCandlestickChart, MVitalsChart, MOrderBook, MBarcode, MQRCode, MShader, MBodyMap.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MChart | 44 | 0 | 0,0% |
| MCandlestickChart | 48 | 0 | 0,0% |
| MVitalsChart | 41 | 0 | 0,0% |
| MOrderBook | 44 | 0 | 0,0% |
| MBarcode | 41 | 0 | 0,0% |
| MQRCode | 43 | 2 | 4,7% |
| MShader | 43 | 1 | 2,3% |
| MBodyMap | 43 | 0 | 0,0% |
| **Razem** | **347** | **3** | **0,86%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (w praktyce 100% propów, zdarzeń, slotów, exposed, wartości unii, wartości
domyślnych, wpisów `entry` i auto-importu Nuxt, zachowania klawiatury/ARIA/SSR, przykładów oraz odnośników `plik:wiersz`). Wynik partii
wynosi `0,86%` (`<= 3%`), wszystkie 3 błędy są drobne i zostały poprawione bezpośrednio w plikach kart (`fixedInPlace = true`,
`needsRework = false`).

Liczby są zliczeniem ręcznym (jedno twierdzenie = element frontmatteru, zdanie/punkt z odnośnikiem, przykład lub wpis demo).

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne i unie z `dist/api.json` oraz z `defineProps` / `defineEmits` / `defineExpose`
  w plikach `src/components/*.vue` dla wszystkich 8 komponentów: zgodne (uwaga o `MShader.exposed.renderer` w sekcji niżej).
- Ścieżki `entry` i auto-import Nuxt z `@m3ui-vue/nuxt/dist/module.mjs` (`OPTIONAL_ENTRIES` w wierszach 7–17 i rejestracja w 52–57):
  `MChart` (`@m3ui-vue/m3ui-vue/chart`, `peerDependencies: ["chart.js", "vue-chartjs"]`, Nuxt sprawdza `chart.js`),
  `MBarcode` (`@m3ui-vue/m3ui-vue/barcode`, `peerDependencies: ["jsbarcode"]`, Nuxt sprawdza `jsbarcode`),
  `MQRCode` (`@m3ui-vue/m3ui-vue/qrcode`, `peerDependencies: ["qrcode-generator"]`, Nuxt sprawdza `qrcode-generator`),
  pozostałe 5 w głównym `@m3ui-vue/m3ui-vue`: zgodne.
- Wszystkie odnośniki `pkg:src/...:wiersz`, `nuxt:...`, `lib@9a05736:CHANGELOG.md:<wiersz>` (98, 99, 104, 106, 476, 608, 722, 759, 953, 955, 959, 974–976)
  oraz `docs@51b7fdc:...` (strony dem w `src/pages/components/advanced/` i `src/examples/registry.ts`, `flick/README.md`): sprawdzone pod kątem istnienia i zakresów wierszy.
- Zachowanie klawiatury, ARIA i SSR zweryfikowane z kodem `.vue`, testami `src/__tests__/M*.test.ts` oraz `src/__tests__/ssr.test.ts`.
- Brak kopiowania kodu z `.cache/m3ui-vue-docs`: wszystkie przykłady w kartach są własne (w tym warianty Packio z polskim UI).
- `node scripts/check-coverage.mjs --batch c16-advanced-charts --no-data`: 0 błędów, 0 ostrzeżeń (przed i po poprawkach).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MQRCode | W `## Styling`: „Because `MQRCode` uses a multi-root `v-if`/`v-else` template without `inheritAttrs: false`, attributes like `class` or `style` are **not** applied automatically” (`CHANGELOG.md:759`) | `MQRCode.vue:115-143` używa `v-if`/`v-else`, co kompilator Vue (`@vue/compiler-sfc`) kompiluje jako pojedynczy warunkowy węzeł główny (`div` albo `svg`), nie Fragment (`v-if`/`v-show`). Atrybuty `class`, `style`, `id` przechodzą automatycznie na aktywny korzeń; zapis w `CHANGELOG.md:759` był błędny | Przepisano punkt w `## Styling`, wskazując na rzeczywiste zachowanie `v-if`/`v-else` i rozbieżność z `CHANGELOG.md:759` |
| 2 | MQRCode | W `## Pitfalls`: „`MQRCode` has two root nodes (`div` and `svg`) without `inheritAttrs: false`, so `class`, `style`, and `id` passed directly to `<MQRCode>` are dropped” | Jak wyżej — przy `v-if`/`v-else` Vue przekazuje atrybuty na aktywny korzeń | Zastąpiono punkt pułapką o tym, że `rounded` ustawia `rx`/`ry` wyłącznie na wewnętrznym `<rect>` tła (`size * 0.06`), a nie CSS `border-radius` na `<svg>` |
| 3 | MShader | W `## Behavior`: „`[4..7]` mouse (`x, y, clickX, clickY`, negated when released)” | W `MShader.vue:333-336` negowane po puszczeniu przycisku są wyłącznie `clickX, clickY` (`[6..7]`), a `x, y` (`[4..5]`) pozostają dodatnie | Doprecyzowano zapis: `x, y` always positive, `clickX, clickY` negated when released |

## Uwagi nieliczone jako błędy (zgłoszenia do `conflicts.md`)

- `MShader` `exposed`: `MShader.vue:555` eksponuje `renderer: activeRenderer` (`'webgpu' | 'webgl' | null`), natomiast `dist/api.json` pomija `renderer` w tablicy `exposed` (zawiera tylko `canvas`, `status`, `context`, `pause`, `play`, `restart`). Karta słusznie opisuje kod P1 (`MShader.vue:552-573`).
- `MQRCode` i `CHANGELOG.md:759`: wpis w CHANGELOG (`0.8.1`) wymienia `MQRCode` wśród komponentów z rzekomym problemem wielu korzeni gubiących atrybuty, podczas gdy `MQRCode.vue:115-143` używa `v-if`/`v-else` i przekazuje atrybuty w obu trybach (klient i SSR).
- `MChart` i `CHANGELOG.md:722`: wpis w CHANGELOG (`0.8.3`) twierdzi, że `MChart` ponownie odczytuje `--font-sans` przy zmianie `style` na `<html>`, natomiast `MChart.vue:54-57, 99-102` odczytuje `--font-sans` przy setupie, na `onMounted` i po `document.fonts?.ready` (bez obserwatora `style` dla czcionki). Karta `MChart.md` poprawnie trzyma się kodu P1.

## Wniosek

`claimsChecked = 347`, `errors = 3`, `errorRate = 0.0086` (`0,86% <= 3%`), wszystkie 8 kart obecne, błędy poprawione na miejscu (`fixedInPlace = true`, `needsRework = false`).
