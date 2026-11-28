# Weryfikacja partii c18-editors-media-pdf (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (9 z 9 obecnych): MCodeEditor, MJsonEditor, MJsonViewer, MMarkdown, MRichTextEditor, MTerminal, MAudioPlayer, MVideoPlayer, MPdfViewer.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MCodeEditor | 44 | 1 | 2,3% |
| MJsonEditor | 36 | 0 | 0% |
| MJsonViewer | 32 | 1 | 3,1% |
| MMarkdown | 39 | 0 | 0% |
| MRichTextEditor | 37 | 0 | 0% |
| MTerminal | 39 | 0 | 0% |
| MAudioPlayer | 38 | 0 | 0% |
| MVideoPlayer | 38 | 0 | 0% |
| MPdfViewer | 42 | 1 | 2,4% |
| **Razem** | **345** | **3** | **0,9%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (wszystkie propy, zdarzenia, sloty, exposed, wartości domyślne, unie,
ścieżki `entry`, nazwy auto-importu Nuxt, odnośniki `plik:wiersz`, testy i wpisy CHANGELOG cytowane w treści). Wynik ogólny partii
wynosi 0,9% (< 3%), wszystkie znalezione błędy były drobne i zostały poprawione bezpośrednio w kartach, a poprawione fragmenty
zweryfikowano ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, punkt listy lub grupa pól frontmatteru z odnośnikiem do źródła),
nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne i unie z `dist/api.json` oraz z `defineProps`/`defineEmits`/`defineExpose` w plikach `.vue` we wszystkich 9 kartach (plus typy pomocnicze i komponenty użyte w przykładach: `MButton`, `MCard`, `MSelect`, `MTextField`, `MIconButton`, `MMenuItem`, `useMediaPlayer`, `usePdf`, `setPdfWorker`): zgodne.
- Ścieżki `entry` (`@m3ui-vue/m3ui-vue/code-editor`, `@m3ui-vue/m3ui-vue`, `@m3ui-vue/m3ui-vue/markdown`, `@m3ui-vue/m3ui-vue/rich-text-editor`, `@m3ui-vue/m3ui-vue/terminal`, `@m3ui-vue/m3ui-vue/media`, `@m3ui-vue/m3ui-vue/pdf`) oraz reguły warunkowego auto-importu Nuxt (`OPTIONAL_ENTRIES` w `dist/module.mjs:7-17`, `52-57`): zgodne.
- Odnośniki `pkg:src/...:wiersz` do plików komponentów, `_MPdfPage.vue`, `useMediaPlayer.ts`, `usePdf.ts`, `useLocale.ts`, plików wejściowych (`code-editor.ts`, `markdown.ts`, `rich-text-editor.ts`, `terminal.ts`, `media.ts`, `pdf.ts`) oraz testów (`MRichTextEditor.test.ts`, `MTerminal.test.ts`, `MAudioPlayer.test.ts`, `MVideoPlayer.test.ts`, `MPdfViewer.test.ts`, `ssr.test.ts`): zakresy trafne poza poprawką w `MPdfViewer.md`.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 239, 245, 246, 250-252, 306, 603, 606, 719-724, 758, 814-845, 903, 1033-1034, 1280-1284 oraz wersje `since` (`1.3.0` dla komponentów media i PDF; `null` dla 6 komponentów z wcześniejszych wydań): zgodne.
- Zachowanie klawiatury, ARIA i SSR: zgodne z implementacją w źródłach (w tym trafne wychwycenie w `MRichTextEditor.md`, że pasek narzędzi nie znika przy `disabled`, oraz w `MPdfViewer.md`, że domyślna szerokość pióra to `inkWidths[1]` = 2 pt mimo opisu JSDoc mówiącego o pierwszym elemencie).
- Brak kopiowania z `.cache/m3ui-vue-docs`: wszystkie przykłady są autorskie (domena Packio WMS), strony dem (`src/pages/components/...`) i aplikacje przykładowe (`forge`, `mail`, `files`) istnieją pod podanymi ścieżkami i trasami URL.
- `check-coverage.mjs --batch c18-editors-media-pdf --no-data` po poprawkach: 9/9 kart, `0 errors, 0 warnings`.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MCodeEditor | „All 15 CodeMirror/Lezer peer packages listed in the package peer dependencies are imported unconditionally inside `loadModules()`” | `package.json:143-187` wymienia 15 opcjonalnych peer dependencies (`codemirror` + 14 `@codemirror/*`), bez `@lezer/highlight`; `loadModules()` (`MCodeEditor.vue:79-95`) importuje 14 pakietów `@codemirror/*` oraz `@lezer/highlight`, a nie importuje bezpośrednio `codemirror` | Doprecyzowano zdanie w Pitfalls i dodano `pkg:package.json:143-187` do `sources` |
| 2 | MJsonViewer | „`_depth` is listed in `api.json` props for internal recursion” | `_depth` ma adnotację `@internal` w `MJsonViewer.vue:26` i nie występuje w `dist/api.json` | Poprawiono zdanie w Pitfalls (wskazano źródło komponentu i pominięcie w `dist/api.json`) |
| 3 | MPdfViewer | Frontmatter `sources`: `"pkg:src/pdf.ts:1-14"` | `src/pdf.ts` ma 15 linii kodu (linia 15 to zamykające `} from './composables/usePdf'`) | Zmieniono zakres na `pkg:src/pdf.ts:1-15` |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, wartość unii czy nazwa composable).

## Uwagi nieliczone jako błędy

- `MAudioPlayer`, `MVideoPlayer` i `MPdfViewer` nie są ujęte w testach `src/__tests__/ssr.test.ts` (w przeciwieństwie do komponentów z głównych wpisów lub wpisów z `ssr.test.ts:85-95`), jednak same karty nie powołują się na `ssr.test.ts` i poprawnie opisują zachowanie SSR na podstawie kodu źródłowego i `useMediaPlayer.ts` / `usePdf.ts`.
- `MMarkdown`: `CHANGELOG.md:606` błędnie dopisuje w nawiasie, że `MMarkdown` używa `MCodeEditor` (w rzeczywistości `MMarkdown` renderuje bloki kodu przez `markdown-it` + `highlight.js`), natomiast karta poprawnie opisuje architekturę `MMarkdown` i odwołuje się wyłącznie do części o wysokości linii / `--font-mono`.

## Wniosek

`errorRate` 0,9% (< 3%), wszystkie 3 drobne błędy naprawione w plikach, brak brakujących kart, `check-coverage.mjs` przechodzi z wynikiem `0 errors, 0 warnings`: `needsRework = false`, `fixedInPlace = true`.
