# Weryfikacja partii c04-data-lists-cards (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (12 z 12 obecnych): MList, MListItem, MListGroup, MListSubheader, MTree, MTimeline, MCard, MChip, MAvatar, MBadge, MDivider, MIcon.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MList | 38 | 1 | 2,6% |
| MListItem | 45 | 3 | 6,7% |
| MListGroup | 28 | 0 | 0% |
| MListSubheader | 20 | 1 | 5,0% |
| MTree | 36 | 0 | 0% |
| MTimeline | 42 | 1 | 2,4% |
| MCard | 36 | 1 | 2,8% |
| MChip | 40 | 0 | 0% |
| MAvatar | 20 | 0 | 0% |
| MBadge | 28 | 1 | 3,6% |
| MDivider | 22 | 1 | 4,5% |
| MIcon | 26 | 1 | 3,8% |
| **Razem** | **381** | **10** | **2,6%** |

Każda karta miała sprawdzone znacznie ponad 20% twierdzeń: wszystkie propy, zdarzenia, sloty i exposed, wszystkie wartości unii i domyślne,
wszystkie klasy i rozmiary cytowane w tabelach, ścieżki klawiatury i ARIA, nazwy auto-importu, każdy odnośnik `plik:wiersz` do `.vue`, testów,
`useLocale.ts`, `theme.css`, README i `index.ts` oraz wszystkie wpisy `lib@9a05736:CHANGELOG.md:<wiersz>` (z weryfikacją wersji w nagłówku).
Wynik ogólny jest poniżej progu 3%, więc partia nie wymaga przepisania; odsetki pojedynczych kart powyżej 3% (MListItem, MListSubheader, MBadge,
MDivider, MIcon) wynikają z małej próby (1 do 3 błędów) i wszystkie te błędy poprawiono w plikach. MListItem (3 błędy na 45) jest najsłabszą kartą:
warto, by autor przejrzał ją jeszcze raz pod kątem zdań o zachowaniu kliknięć.

Liczby to zliczenie ręczne (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem), nie automatyczne.

## Co sprawdzono ze źródłami (skrót)

- `dist/api.json` vs karty: propy, zdarzenia, sloty, exposed i domyślne wszystkich 12 komponentów zgodne (MTree, w którym `api.json` nie ma slotów,
  a kod przekazuje `#label` i `#trailing`, opisano w karcie poprawnie; `TreeNode`, `TimelineItem`, `TimelineStatus` faktycznie brak w `types`).
- Wiersze: `MList.vue`, `MListItem.vue`, `MListGroup.vue`, `MListSubheader.vue`, `_useSegmentRuns.ts`, `MTree.vue`, `_MTreeNode.vue`, `MTimeline.vue`,
  `MCard.vue`, `MChip.vue`, `MAvatar.vue`, `MBadge.vue`, `MDivider.vue`, `MIcon.vue`, testy (`MListKeyboard`, `MListItemShape`, `MListItemExpandable`,
  `MListItemNestedControl`, `MTimeline`, `MChip`, `MIcon`), `useLocale.ts:655/723/848-849`, `index.ts:325/328`, `theme.css:307-322`: zakresy trafne.
- CHANGELOG: 69-72, 319, 334-337, 342, 351, 376, 385, 393, 562-563, 800, 821, 843, 855, 856, 1221, 757 oraz wersje (1.1.3, 1.1.4, 1.2.0, 0.7.1, 0.8.0, 0.9.2, 0.9.3, 0.2.4):
  zgodne z treścią kart.
- Zmienne motywu: `--radius-sm` 8 px, `--radius-md` 12 px, `--shadow-elevation-*`: zgodne z opisami kształtów.
- Aplikacje przykładowe w sekcjach Demo (MList, MChip, MAvatar, MBadge, MDivider, MIcon, MTree, MTimeline, MCard) zgodne z `grep` w `.cache/m3ui-vue-docs/src/examples`
  (MCard, MListGroup i MListSubheader rzeczywiście nie są używane); tytuły demonstracji MList ("Dense & Sections", "Navigation List", "Settings Screen") istnieją.
- Przykłady: wszystkie propy, sloty i wartości unii użyte w przykładach SFC istnieją w `api.json` (w tym `MButton` `variant`/`loading`, `MIconButton` `icon`/`label`/`variant`,
  `MTextField` `fieldBg`, `MNavigationBar` pola `badge`/`badgeDot`).
- Nic nie skopiowano z `m3ui-vue-docs`: przykłady własne, odnośniki jako linki.
- `check-coverage.mjs --batch c04-data-lists-cards --no-data`: 0 błędów, 9 ostrzeżeń `unknown-identifier` (`dotColor` to pole `TimelineItem`, reszta to nazwy Vue, `currentColor`, `badgeDot`): fałszywe alarmy.

## Znalezione błędy (poprawione w plikach, `fixedInPlace`)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MList | `nav` razem z `segmented`: „wygrywa wygląd segmentowany" | Wiersze dostają tło segmentowe, ale `nav` wyłącza sprężynę narożników (`expressiveRadii` zwraca `[]`), więc są kwadratowe (`MListItem.vue:191`, `:230-232`) | Zdanie przepisane, odnośniki dodane |
| 2 | MListItem | `click` na wierszu rozwijanym „tuż przed przełączeniem" | Kod najpierw przełącza i emituje `update:expanded`, potem `click` (`MListItem.vue:303-308`); JSDoc mówi inaczej | Opisano kolejność z kodu i rozbieżność z JSDoc |
| 3 | MListItem | kontrolki w `#trailing` „biblioteka chroni przed wyzwoleniem wiersza" | Chroni tylko wygląd (hover, press, morf) i przełączanie wiersza rozwijanego; kliknięcie przechodzi do `@click` wiersza i zaznacza go w liście wyboru (`MListItem.vue:253-266`, `:310-322`) | Rozróżniono, dodano `@click.stop` |
| 4 | MListItem | wiersz z samym `description` pokaże tylko nagłówek | `description` podnosi wykryte `lines` do 3 (`MListItem.vue:113`), więc się pokazuje; ukrywa go dopiero `lines` 1 lub 2 | Zdanie przepisane |
| 5 | MListSubheader | podtytuł leży „na własnym tle listy" | Lista nie ma własnego tła (karta MList sama to mówi) | „na tym, co jest za listą" |
| 6 | MTimeline | kropka 12 px, a 36 px „gdy jakikolwiek wpis ma `icon`" | 36 px ma kropka wpisu z `icon`; pozostałe zostają 12 px (14 px w układzie naprzemiennym, `MTimeline.vue:382`), tylko kolumna ma 36 px | Wiersz tabeli przepisany; dodano pułapkę o braku `#opposite` w układzie poziomym (`:295`, `:402`) |
| 7 | MCard | wskazówka o doborze wariantu przypisana stronie M3 | Strona M3 nie zawiera tych zaleceń; to rada autora | Oznaczono jako wskazówkę Packio |
| 8 | MBadge | przykład „Advanced" daje `aria-label` na `MBadge` | Karta sama w Pitfalls mówi, że `span` bez roli go ignoruje | `role="img"` na `MBadge`, awatar `aria-hidden` |
| 9 | MDivider | `inset` 64 px „odpowiada ikonie 40 px z odstępami 16 px, jak w `MListItem`" | Ikona w `MListItem` ma 24 px (tekst od 56 px), awatar 40 px (od 72 px); 64 px to stała (`left-16` w linii wciętej `MList`) | Opisano jako stałą, bez uzasadnienia geometrią |
| 10 | MIcon | kontrast 3:1 przypisany stronie M3 o ikonach | To granica WCAG 1.4.11, nie treść strony M3 | Przypisanie poprawione |

Zgłoszenia dla innych właścicieli: brak.
