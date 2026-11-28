# Weryfikacja partii d01-directives (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (11 z 11 obecnych): vRipple, vReveal, vStateLayer, vTooltip, vFocusRing, vScrollElevation, vLongPress, vSwipe, vClickOutside,
vSkeleton, vSparkle.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| vRipple | 38 | 1 | 2,6% |
| vReveal | 36 | 1 | 2,8% |
| vStateLayer | 36 | 1 | 2,8% |
| vTooltip | 42 | 1 | 2,4% |
| vFocusRing | 34 | 1 | 2,9% |
| vScrollElevation | 38 | 0 | 0% |
| vLongPress | 36 | 1 | 2,8% |
| vSwipe | 40 | 1 | 2,5% |
| vClickOutside | 34 | 0 | 0% |
| vSkeleton | 36 | 0 | 0% |
| vSparkle | 38 | 2 | 5,3% |
| **Razem** | **408** | **9** | **2,2%** |

Każda karta miała sprawdzone znacznie ponad 20% twierdzeń: praktycznie wszystkie propy, wartości unii i domyślne, zdarzenia (`onMove`, `onEnd`,
`onChange`, `handler`), nazwy auto-importu, odnośniki `plik:wiersz` do `src/directives/*.ts`, `_tooltipTrigger.ts`, `useScrollReveal.ts`,
`theme.css` i `plugin.ts:127-137`, testy (`vRipple`, `vStateLayer`, `useScrollReveal`, `vTooltip`, `vLongPress`, `vSwipe`, `vClickOutside`,
`vSkeleton`, `vSparkle`), wpisy CHANGELOG (288, 320, 324-331, 338, 521-522, 534 wraz z nagłówkami wersji) oraz pokrycie propów w przykładach
(w tym użyte komponenty `MIconButton`, `MButton`, `MTextField`, `MChip`: istnieją i mają te propy). Wynik ogólny 2,2% jest poniżej progu 3%,
`needsRework = false`. Odsetek `vSparkle` (5,3%) wynika z małej próby (2 błędy na 38 twierdzeń); oba błędy drobne i poprawione, karty nie trzeba
przepisywać.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem do źródła), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Wszystkie 11 dyrektyw jest w `api.json` `values` (11/11) i eksportowanych z `dist/index.d.ts` razem z typami (`RippleOptions`, `StateLayerOptions`,
  `ScrollRevealOptions`, `SwipeInfo`, `SparkleOptions` itd.: importy w przykładach poprawne). Rejestracja w `createM3UI()` (`plugin.ts:127-137`) i
  wywołanie z wtyczki Nuxt (`runtime/plugin.js:40`) zgodne.
- Wartości domyślne i unie: ripple (`color`, `disabled`), reveal (efekty, `distance` 24, `stagger` 60, `threshold` 0.15, `scheme`, `speed`),
  state-layer (8/10/16%), tooltip (`top`, 600 ms, 500 ms long press, 10 px, 1,5 s, 4/6 px, 150/100 ms, 200 px, `z-400`), focus-ring (3 px,
  `-3px` dla `inset`), scroll-elevation (`threshold` 0, `surface-container`, `color: false`), long-press (500/10/true/true), swipe (50 px,
  0,5 px/ms, `SLOP` 10, 0,8/0,2, 100 ms, 400 ms, `touch-action`), click-outside (`pointerdown`/`click`, `button === 0`, `composedPath`),
  skeleton (`pulse`/`wave`/`none`, 2 s, 1,8 s), sparkle (14 px, 3/s, minimum 0,1, 60-140%, 700-1000 ms): zgodne.
- Wersje `since`: 0.9.3 (ripple), 1.2.0 (reveal, state-layer, tooltip, focus-ring, scroll-elevation, long-press, swipe, click-outside, skeleton),
  1.2.2 (sparkle): zgodne z nagłówkami CHANGELOG.
- SSR: `getSSRProps` w vReveal (puste), vStateLayer (marker), vFocusRing (marker), vSkeleton (marker + `aria-busy`), vSparkle (puste); pozostałe
  tylko w `mounted`: zgodne z kartami.
- Nic nie skopiowano z `m3ui-vue-docs`: przykłady są własne, treści z docs tylko jako parafraza z odnośnikiem; strony dem istnieją dla wszystkich 11
  (`src/pages/directives/v-*.vue`).
- `check-coverage.mjs --batch <11 dyrektyw> --no-data`: 0 błędów, 2 ostrzeżenia (nieblokujące).
- Adresów `m3.material.io` nie sprawdzano w sieci (zakaz sieci w tej weryfikacji): zgodnie z `check-coverage` tylko składniowo.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | vStateLayer | wyłączenie przy `disabled` / `aria-disabled` opisane źródłem `vStateLayer.ts:8-9` | Opis `disabled` jest w wierszu 5 (8-9 to `color` i `dragged`) | Numer wiersza |
| 2 | vRipple | `aria-disabled` kontra `v-state-layer`: źródło `vStateLayer.ts:9` | Wiersz 5 | Numer wiersza |
| 3 | vReveal | pułapka o `threshold`: źródło `useScrollReveal.ts:77-78` (puste wiersze) | Opcja w wierszach 19-20, użycie w observerze w 103 | Numery wierszy |
| 4 | vTooltip | przykłady `MIconButton` z atrybutem `aria-label`, tekst „zachowaj `aria-label`" | `MIconButton` ma prop `label`, który staje się `aria-label` (`MIconButton.vue:17-18`, `:233`); to właściwy sposób | Przykłady (Minimal, Typical) i zdanie: prop `label` |
| 5 | vLongPress | przykład Packio z `aria-label` na `MIconButton` | Prop `label` | Przykład |
| 6 | vSparkle | „One sparkle at a time" | Jeden timer planuje kolejne iskry, ale iskra trwa 700-1000 ms, a odstęp to ok. 167-500 ms przy 3/s: kilka iskier jest widocznych jednocześnie (`vSparkle.ts:80-87`, `:106-111`) | Zdanie przepisane |
| 7 | vSparkle | pułapka o przycinaniu: tylko przodek z `overflow: hidden` | Przycina też sam host z `overflow-hidden`: `MButton` (`MButton.vue:101`) i `MChip` z `type` (`MChip.vue:193-196`), które są w przykładach Typical i Nuxt | Pułapka rozszerzona; przykłady zostają (są też na stronie dem) |
| 8 | vSwipe | `onEnd(swiped)`: „when the press ends" | Wywoływane tylko po zablokowaniu osi: dotknięcie (tap) lub przeciągnięcie po osi bez nasłuchu nie wywołuje ani `onMove`, ani `onEnd` (`vSwipe.ts:117-128`, `:144`) | Opis opcji i punkt Behavior |
| 9 | vFocusRing | pułapka `inset` ze źródłem `vFocusRing.ts:8-9` | Opis `inset` to wiersze 9-10 | Numery wierszy |

Dodatkowo (poza liczeniem błędów, styl): w przykładzie Advanced karty vSparkle zamieniono wartość HEX `#f5b400` na `var(--color-secondary)`, bo
reguły Packio zabraniają HEX w kodzie aplikacji, a przykład ma być wzorem do wklejenia.

## Uwagi bez zmian

- vSwipe: `updated` nie kończy trwającego przesunięcia po zmianie na `disabled` (tylko `touch-action`): karta tego nie obiecuje, bez poprawki.
- vTooltip i vLongPress na jednym elemencie: obie obsługi przechwytują `click` na hoście (`stopPropagation`, bez `stopImmediatePropagation`),
  więc obie zdążą się wykonać: opis w kartach jest trafny.
- vScrollElevation Typical (`target: list` z refem): przy pierwszym montażu ref jest jeszcze pusty, dyrektywa czeka i podłącza się po aktualizacji
  (`vScrollElevation.ts:101-108`, test 75-89): przykład działa, a karta to opisuje.
