# Weryfikacja partii c07-layout-position (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (10 z 10 obecnych): MAbsolute, MRelative, MFixed, MSticky, MOverlay, MCenter, MBox, MContainer, MSpacer, MAspectRatio.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MAbsolute | 32 | 1 | 3,1% |
| MRelative | 24 | 0 | 0% |
| MFixed | 30 | 0 | 0% |
| MSticky | 25 | 0 | 0% |
| MOverlay | 38 | 1 | 2,6% |
| MCenter | 25 | 0 | 0% |
| MBox | 30 | 1 | 3,3% |
| MContainer | 28 | 3 | 10,7% |
| MSpacer | 24 | 0 | 0% |
| MAspectRatio | 26 | 0 | 0% |
| **Razem** | **282** | **6** | **2,1%** |

Każda karta miała sprawdzone znacznie ponad wymagane 20% twierdzeń (wszystkie propy, zdarzenia, sloty, wartości unii, wartości
domyślne, odnośniki `plik:wiersz`, nazwy auto-importu Nuxt, ścieżki `entry`, zachowanie klawiatury/ARIA/SSR, przykłady SFC oraz wpisy
CHANGELOG cytowane w treści). Wynik jest ogólny dla partii: poniżej progu 3%, wszystkie błędy są drobnymi brakami numerów wierszy
przy wartościach domyślnych w cytowaniach `pkg:...:wiersz` i zostały poprawione na miejscu. Odsetki pojedynczych kart (`MBox`,
`MContainer`, `MAbsolute`) powyżej 3% wynikają z małej liczby twierdzeń oraz drobnych pominięć wiersza `withDefaults` i nie wymagają
przepisania kart; poprawione fragmenty sprawdzono ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, punkt lub pozycja metadanych/przykładu), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, domyślne, unia `Placement`, ścieżki `entry` (`@m3ui-vue/m3ui-vue`) oraz brak pola `nuxtUi`
  i brak odniesień do Nuxt UI z `dist/api.json` i plików `src/components/*.vue` we wszystkich 10 kartach: zgodne.
- Przykłady SFC (30 bloków `vue` — po 3 w każdej karcie) sparsowane przez `@vue/compiler-sfc` (AST): wszystkie importy,
  auto-importy `<!-- nuxt -->`, nazwy użytych komponentów (w tym pomocniczych jak `MText`, `MIconButton`, `MFab`, `MAlert`, `MDialog`,
  `MScrollable`, `MFlex`, `MGrid`, `MSpinner`, `MIcon`, `MCard`, `MButton`), propów, `v-model`, zdarzeń, slotów i wartości unii zgodne
  z `dist/api.json`.
- Odnośniki `pkg:src/...:wiersz` do 10 plików `.vue`, `_useEscapeStack.ts`, `_useScrollLock.ts`, `theme.css`, `MOverlay.test.ts`
  oraz `ssr.test.ts`: trafne poza 6 brakującymi numerami wierszy dla `withDefaults` poprawionymi niżej.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 312, 354, 552, 841, 1060 oraz wersje `since` (`0.1.9` dla `MRelative`, `MSticky`,
  `MCenter`, `MBox` z wiersza 1293; `null` dla pozostałych 6): zgodne.
- Nazwy auto-importu Nuxt (`<MAbsolute>`, `<MRelative>`, `<MFixed>`, `<MSticky>`, `<MOverlay>`, `<MCenter>`, `<MBox>`, `<MContainer>`,
  `<MSpacer>`, `<MAspectRatio>`) z `@m3ui-vue/nuxt/dist/module.mjs` (rejestracja wszystkich komponentów z `api.json` pod tą samą
  nazwą): zgodne.
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/layout/*.vue` (zakresy wierszy `docs@51b7fdc:...`, adresy URL z
  `.cache/downloads/llms.txt`) oraz lista aplikacji przykładowych (`MOverlay`: `feed`, `music`, `recipes`, `travel`;
  `MAspectRatio`: `flick`; pozostałe 8: brak): zgodne.
- Brak kopiowania kodu z `.cache/m3ui-vue-docs`: wszystkie przykłady własne (kontekst Packio WMS), odnośniki do docs wyłącznie jako
  linki i streszczenia.
- `check-coverage.mjs --batch c07-layout-position --no-data`: 10/10 komponentów, 0 błędów, 0 ostrzeżeń (przed i po poprawkach).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MAbsolute | „`offset` (default `0`) ... (`pkg:src/components/MAbsolute.vue:20-24; pkg:src/components/MAbsolute.vue:54-55`)" | Wartość domyślna `offset: 0` jest zdefiniowana w `withDefaults` w wierszu 40, poza zakresem `20-24` | Dodano `pkg:src/components/MAbsolute.vue:40` |
| 2 | MOverlay | „layered with `zIndex` (default `50`) (`pkg:src/components/MOverlay.vue:62-64`)" | Wartość domyślna `zIndex: 50` znajduje się w `withDefaults` w wierszu 35, nie w `62-64` | Dodano `pkg:src/components/MOverlay.vue:35` |
| 3 | MBox | „`border`: boolean (default `false`); when `true`, adds `border border-outline-variant` (`pkg:src/components/MBox.vue:72`)" | Deklaracja propa `border` i jego wartość domyślna `false` znajdują się w wierszach `21-25`, nie w wierszu `72` | Dodano `pkg:src/components/MBox.vue:21-25` |
| 4 | MContainer | „`fluid`: boolean (default `false`) ... (`pkg:src/components/MContainer.vue:14; pkg:src/components/MContainer.vue:35`)" | Wartość domyślna `fluid: false` znajduje się w `withDefaults` w wierszu 20 | Dodano `pkg:src/components/MContainer.vue:20` |
| 5 | MContainer | „`centered`: boolean (default `true`) ... (`pkg:src/components/MContainer.vue:16; pkg:src/components/MContainer.vue:36`)" | Wartość domyślna `centered: true` znajduje się w `withDefaults` w wierszu 20 | Dodano `pkg:src/components/MContainer.vue:20` |
| 6 | MContainer | „`padding`: boolean (default `true`) ... (`pkg:src/components/MContainer.vue:18; pkg:src/components/MContainer.vue:37`)" | Wartość domyślna `padding: true` znajduje się w `withDefaults` w wierszu 20 | Dodano `pkg:src/components/MContainer.vue:20` |

Brak błędów merytorycznych (żaden nieistniejący prop, zdarzenie, slot, wartość unii, wartość domyślna, nazwa Nuxt ani błędny przykład SFC).

## Uwagi nieliczone jako błędy

- `MFixed`: w przykładzie na stronie dokumentacji (`docs@51b7fdc:src/pages/components/layout/MFixed.vue:38`) autor dokumentacji użył
  nieistniejącego propa `<MAlert variant="filled">`. Autor karty `MFixed.md` nie skopiował tego błędu i w swoim przykładzie poprawnie
  użył `<MAlert type="warning" title="Tryb offline">`.
- `MAbsolute` / `MFixed`: przy `placement` używającym osi `center` inline `style` wpisuje `zIndex` jako string (`String(props.zIndex)`
  lub `undefined`), a w trybach `inset` i ręcznych offsetach jako `number | undefined`; w wyrenderowanym DOM wynik jest identyczny.

## Wniosek

`errorRate` 2,1% (< 3%), wszystkie 6 drobnych błędów (pominięte wiersze `withDefaults` w cytowaniach) naprawione w plikach kart, brak
brakujących kart, ponowny `check-coverage.mjs --batch c07-layout-position --no-data` zakończony z 0 błędów i 0 ostrzeżeń:
`fixedInPlace = true`, `needsRework = false`.
